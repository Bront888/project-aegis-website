import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { ApiError, api, errorMessage } from '../../lib/api';
import { formatNaira } from '../../lib/money';
import { PayoutTab } from '../../pharmacy/PayoutTab';
import { payoutDate } from '../../rider/logic';
import type { Balance, Job } from '../../rider/types';
import { Button } from '../../ui/Button';
import { LoadingRegion, Skeleton } from '../../ui/Skeleton';

const TABS = [
  { id: 'jobs', label: 'Open jobs' },
  { id: 'mine', label: 'My deliveries' },
  { id: 'payout', label: 'Payout account' },
] as const;
type Tab = (typeof TABS)[number]['id'];

function BalanceCard() {
  const [b, setB] = useState<Balance | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api<Balance>('/courier/balance').then(setB, (e) => setError(errorMessage(e)));
  }, []);
  if (error) return <p role="alert" className="text-alert">{error}</p>;
  if (!b) return <Skeleton className="h-28 rounded-[22px]" />;
  return (
    <section aria-label="Your earnings" className="grid grid-cols-2 gap-4 rounded-[22px] bg-ink p-5 text-white sm:p-6">
      <div>
        <p className="text-sm text-white/70">Earned this month</p>
        <p className="font-display text-2xl font-bold sm:text-3xl">{formatNaira(b.earned_this_month_kobo)}</p>
      </div>
      <div>
        <p className="text-sm text-white/70">To be paid</p>
        <p className="font-display text-2xl font-bold sm:text-3xl">{formatNaira(b.balance_kobo)}</p>
      </div>
      <p className="col-span-2 text-sm text-white/75">Next payout: {payoutDate(b.next_payout_date)}, by bank transfer.</p>
    </section>
  );
}

function JobCard({ job, action }: { job: Job; action: React.ReactNode }) {
  return (
    <li className="label-card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-ink/60">Collect from</p>
          <p className="font-semibold">{job.pickup.name}</p>
          <p className="text-sm text-ink/70">
            {[job.pickup.street_address, job.pickup.town].filter(Boolean).join(', ') || 'Address from OSBRONT'}
          </p>
          <p className="mt-2 text-sm text-ink/60">Deliver to</p>
          <p className="font-semibold">{job.delivery_town ?? 'Town not given'}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-ink/60">You earn</p>
          <p className="font-display text-xl font-bold">{formatNaira(job.earning_kobo)}</p>
        </div>
      </div>
      <div className="mt-4">{action}</div>
    </li>
  );
}

function OpenJobs() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<number | null>(null);

  // keepMessage: refresh the list without hiding a message the rider must read.
  const load = useCallback((keepMessage = false) => {
    api<Job[]>('/courier/jobs').then((j) => { setJobs(j); if (!keepMessage) setError(null); }, (e) => setError(errorMessage(e)));
  }, []);
  useEffect(() => {
    load();
    const t = window.setInterval(() => load(true), 15000);
    return () => window.clearInterval(t);
  }, [load]);

  async function accept(id: number) {
    setBusy(id);
    setError(null);
    try {
      await api(`/orders/${id}/accept`, { method: 'POST' });
      navigate(`/rider/deliveries/${id}`);
    } catch (e) {
      setError(e instanceof ApiError && e.status === 409 ? 'Another rider took that job first. Pick another one.' : errorMessage(e));
      setBusy(null);
      load(true);
    }
  }

  if (!jobs) {
    return error ? <p role="alert" className="text-alert">{error}</p> : (
      <LoadingRegion label="Loading jobs"><div className="space-y-3">{[0, 1].map((i) => <Skeleton key={i} className="h-40 rounded-[22px]" />)}</div></LoadingRegion>
    );
  }
  return (
    <div>
      {error ? <p role="alert" className="mb-4 rounded-field border border-alert/40 bg-alert/6 px-4 py-3 text-alert">{error}</p> : null}
      {jobs.length === 0 ? <p className="font-medium">No jobs waiting right now. New ones appear here by themselves.</p> : null}
      <ul className="space-y-3">
        {jobs.map((j) => (
          <JobCard key={j.order_id} job={j} action={
            <Button busy={busy === j.order_id} disabled={busy !== null} onClick={() => accept(j.order_id)} className="w-full sm:w-auto">
              Accept this job
            </Button>
          } />
        ))}
      </ul>
      <p className="mt-4 text-sm text-ink/65">You see the patient's street address and phone number only after you accept.</p>
    </div>
  );
}

function MyDeliveries() {
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api<Job[]>('/courier/deliveries').then(setJobs, (e) => setError(errorMessage(e)));
  }, []);
  if (!jobs) {
    return error ? <p role="alert" className="text-alert">{error}</p> : (
      <LoadingRegion label="Loading deliveries"><Skeleton className="h-40 rounded-[22px]" /></LoadingRegion>
    );
  }
  if (jobs.length === 0) return <p className="font-medium">No deliveries in progress. Accept one from Open jobs.</p>;
  return (
    <ul className="space-y-3">
      {jobs.map((j) => (
        <JobCard key={j.order_id} job={j} action={
          <Link to={`/rider/deliveries/${j.order_id}`} className="inline-flex min-h-12 items-center rounded-full bg-rx px-6 font-semibold text-white">
            {j.status === 'out_for_delivery' ? 'Continue delivery' : 'Open: collect the package'}
          </Link>
        } />
      ))}
    </ul>
  );
}

export function RiderDashboard() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const tab: Tab = TABS.find((t) => t.id === params.get('tab'))?.id ?? 'jobs';

  useEffect(() => {
    document.title = 'Rider · OSBRONT';
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">Your deliveries</h1>
      <p className="mt-1 text-ink/65">Signed in as {user?.full_name}</p>
      <div className="mt-6"><BalanceCard /></div>

      <div role="tablist" aria-label="Rider" className="mt-8 flex gap-1 overflow-x-auto border-b border-ink/15">
        {TABS.map((t) => (
          <button key={t.id} role="tab" type="button" aria-selected={tab === t.id} id={`tab-${t.id}`} aria-controls={`panel-${t.id}`}
            onClick={() => setParams(t.id === 'jobs' ? {} : { tab: t.id }, { replace: true })}
            className={`-mb-px whitespace-nowrap border-b-2 px-4 py-3 font-semibold ${tab === t.id ? 'border-rx text-rx' : 'border-transparent text-ink/70 hover:text-ink'}`}>
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="pt-6">
        {tab === 'jobs' ? <OpenJobs /> : tab === 'mine' ? <MyDeliveries /> : <PayoutTab owner="courier" />}
      </div>
    </div>
  );
}
