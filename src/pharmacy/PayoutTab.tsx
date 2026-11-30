import { useEffect, useState, type FormEvent } from 'react';
import { ApiError, api, errorMessage } from '../lib/api';
import { Button } from '../ui/Button';
import { FormError } from '../ui/Field';
import { LoadingRegion, Skeleton } from '../ui/Skeleton';
import { validAccountNumber } from './logic';
import type { Bank, PayoutAccount } from './types';

const select = 'min-h-12 w-full rounded-field border border-ink/25 bg-white px-3';

/** Pharmacies choose account type and payout timing; riders are paid by OSBRONT on the 28th. */
export type PayoutOwner = 'pharmacist' | 'courier';

function AccountForm({ banks, onSaved, isChange, owner }: { banks: Bank[]; onSaved: (a: PayoutAccount) => void; isChange: boolean; owner: PayoutOwner }) {
  const [bank, setBank] = useState('');
  const [number, setNumber] = useState('');
  const [holder, setHolder] = useState<'business' | 'personal'>('business');
  const [schedule, setSchedule] = useState<'auto' | 'weekly' | 'monthly'>('auto');
  const [name, setName] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ready = bank && validAccountNumber(number);

  async function check() {
    if (!ready) return setError('Choose your bank and enter the 10-digit account number.');
    setBusy(true);
    setError(null);
    setName(null);
    try {
      const r = await api<{ account_name: string }>(`/${owner}/payout-account/resolve`, {
        method: 'POST', body: { bank_code: bank, account_number: number.trim() },
      });
      setName(r.account_name);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!name) return check();
    setBusy(true);
    setError(null);
    try {
      onSaved(await api<PayoutAccount>(`/${owner}/payout-account`, {
        method: 'PUT',
        body: owner === 'pharmacist'
          ? { bank_code: bank, account_number: number.trim(), account_holder: holder, settlement_schedule: schedule }
          : { bank_code: bank, account_number: number.trim() },
      }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} noValidate className="label-card mt-5 space-y-4 p-5 sm:p-6">
      <h3 className="font-display text-lg font-bold">{isChange ? 'Change payout account' : 'Add your payout account'}</h3>
      <FormError message={error} />
      <label className="block text-sm font-medium">
        Bank
        <select className={`${select} mt-1`} value={bank} onChange={(e) => { setBank(e.target.value); setName(null); }}>
          <option value="">Choose your bank</option>
          {banks.map((b) => <option key={b.code} value={b.code}>{b.name}</option>)}
        </select>
      </label>
      <label className="block text-sm font-medium">
        Account number
        <input inputMode="numeric" autoComplete="off" maxLength={10} value={number}
          onChange={(e) => { setNumber(e.target.value.replace(/\D/g, '')); setName(null); }}
          className={`${select} mt-1 tracking-widest`} />
      </label>
      {name ? (
        <p className="rounded-field border border-cleared/40 bg-cleared/8 px-4 py-3" aria-live="polite">
          Account name: <strong>{name}</strong>. Check this is {owner === 'pharmacist' ? "your pharmacy's" : 'your own'} account before saving.
        </p>
      ) : null}
      {owner === 'pharmacist' ? (
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Account type
          <select className={`${select} mt-1`} value={holder} onChange={(e) => setHolder(e.target.value as 'business' | 'personal')}>
            <option value="business">Business account</option>
            <option value="personal">Personal account</option>
          </select>
        </label>
        <label className="block text-sm font-medium">
          When Paystack pays you
          <select className={`${select} mt-1`} value={schedule} onChange={(e) => setSchedule(e.target.value as 'auto' | 'weekly' | 'monthly')}>
            <option value="auto">Next business day</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </label>
      </div>
      ) : null}
      <Button type="submit" busy={busy} disabled={!ready}>{name ? 'Save account' : 'Check account name'}</Button>
      {isChange ? (
        <p className="text-sm text-ink/65">A change waits for OSBRONT's approval. Until then, payouts keep going to your current account.</p>
      ) : null}
    </form>
  );
}

export function PayoutTab({ owner = 'pharmacist' }: { owner?: PayoutOwner }) {
  const [account, setAccount] = useState<PayoutAccount | null | undefined>(undefined);
  const [banks, setBanks] = useState<Bank[] | null>(null);
  const [changing, setChanging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<PayoutAccount>(`/${owner}/payout-account`).then(setAccount, (e) => {
      if (e instanceof ApiError && e.status === 404) setAccount(null);
      else setError(errorMessage(e));
    });
    api<Bank[]>('/payouts/banks').then(setBanks, (e) => setError(errorMessage(e)));
  }, [owner]);

  if (error) return <p role="alert" className="text-alert">{error}</p>;
  if (account === undefined || !banks) {
    return <LoadingRegion label="Loading payout account"><Skeleton className="h-48 rounded-[22px]" /></LoadingRegion>;
  }

  return (
    <div>
      <p className="text-ink/72">
        {owner === 'pharmacist'
          ? 'Payment for your medicines goes straight from Paystack to this account. OSBRONT never holds it.'
          : 'OSBRONT pays your earnings into this account every month, on the 28th. Use an account in your own name.'}
      </p>
      {account ? (
        <div className="label-card mt-5 p-5 sm:p-6">
          <p className="text-sm text-ink/60">Payouts go to</p>
          <p className="mt-1 font-display text-xl font-bold">{account.account_name}</p>
          <p className="text-ink/75">{account.bank_name} · account ending {account.account_last4}</p>
          {account.pending_change ? (
            <p className="mt-4 rounded-field border border-label/60 bg-label/15 px-4 py-3 text-sm">
              Your new account ({account.pending_change.bank_name}, ending {account.pending_change.account_last4}) is waiting for
              approval. Payouts stay on the account ending {account.account_last4}.
            </p>
          ) : !changing ? (
            <Button variant="quiet" className="mt-4" onClick={() => setChanging(true)}>Change account</Button>
          ) : null}
        </div>
      ) : (
        <p className="mt-5 rounded-field border border-label/60 bg-label/15 px-4 py-3 font-medium">
          {owner === 'pharmacist' ? 'Add an account so patients can buy from you.' : 'Add your bank account so we can pay you.'}
        </p>
      )}
      {!account || (changing && !account.pending_change) ? (
        <AccountForm banks={banks} isChange={Boolean(account)} owner={owner}
          onSaved={(a) => { setAccount(a); setChanging(false); }} />
      ) : null}
    </div>
  );
}
