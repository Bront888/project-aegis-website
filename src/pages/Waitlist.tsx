import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage } from '../lib/api';
import { TownPicker } from '../shop/TownPicker';
import type { Ref } from '../shop/types';
import { Button } from '../ui/Button';
import { Field, FormError } from '../ui/Field';
import { placeName, validContact, validTownName, waitlistBody, type Place, type Role } from '../waitlist/form';
import { loadTurnstile, TURNSTILE_SITE_KEY } from '../waitlist/turnstile';

const ROLES: { value: Role; label: string }[] = [
  { value: 'patient', label: 'Patient or family' },
  { value: 'pharmacy', label: 'Pharmacy owner' },
  { value: 'rider', label: 'Rider' },
];

export function Waitlist() {
  const [town, setTown] = useState<Place | null>(null);
  const [area, setArea] = useState<{ state: Ref; lga: Ref } | null>(null);
  const [typed, setTyped] = useState('');
  const [role, setRole] = useState<Role | null>(null);
  const [contact, setContact] = useState('');
  const [consent, setConsent] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [botFailed, setBotFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErr, setFieldErr] = useState<{ typed?: string; contact?: string; consent?: string }>({});
  const [done, setDone] = useState<{ name: string; withContact: boolean } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);

  useEffect(() => {
    document.title = 'Waiting list · OSBRONT';
  }, []);

  useEffect(() => {
    if (done) return;
    let cancelled = false;
    loadTurnstile().then(
      (ts) => {
        if (cancelled || !box.current || widget.current) return;
        widget.current = ts.render(box.current, {
          sitekey: TURNSTILE_SITE_KEY,
          action: 'waitlist',
          callback: (t: string) => setToken(t),
          'expired-callback': () => setToken(null),
          'error-callback': () => setToken(null),
        });
      },
      () => !cancelled && setBotFailed(true),
    );
    return () => {
      cancelled = true;
      if (widget.current && window.turnstile) window.turnstile.remove(widget.current);
      widget.current = null;
    };
  }, [done]);

  const place: Place | null = area ? { kind: 'unlisted', ...area, name: typed } : town;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy || !place) return;
    const errs: typeof fieldErr = {};
    if (place.kind === 'unlisted' && !validTownName(typed)) errs.typed = 'Use 2 to 80 letters, digits, spaces or - . \'';
    if (!validContact(contact)) errs.contact = 'Enter a Nigerian phone number or an email address.';
    else if (contact.trim() && !consent) errs.consent = 'Tick the box so we can keep your phone number or email.';
    setFieldErr(errs);
    if (Object.keys(errs).length) return;
    if (!token) return setError('Wait for the check below to finish, then try again.');
    setError(null);
    setBusy(true);
    try {
      await api('/coverage/waitlist', { method: 'POST', auth: false, body: waitlistBody(place, role, contact, consent, token) });
      setDone({ name: placeName(place), withContact: Boolean(contact.trim()) });
      setContact('');
    } catch (err) {
      setError(errorMessage(err));
      setToken(null);
      if (widget.current) window.turnstile?.reset(widget.current);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 sm:py-16">
        <section className="label-card p-8" aria-live="polite">
          <h1 className="font-display text-3xl font-bold">You’re on the list for {done.name}</h1>
          <p className="mt-3 text-ink/72">
            {done.withContact
              ? 'We will message you once, when OSBRONT opens there. To be removed, reply STOP to that message.'
              : 'Thank you. Your town now counts towards where we open next.'}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="quiet" onClick={() => setDone(null)}>Add another town</Button>
            <Link to="/" className="inline-flex min-h-12 items-center px-2 font-semibold text-rx underline">Back to home</Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:py-14">
      <h1 className="font-display text-4xl font-bold leading-tight">Be first when OSBRONT arrives</h1>
      <p className="mt-3 text-lg text-ink/72">
        Choose your town. Leave a phone number or email if you want us to tell you when we open there.
      </p>

      <form onSubmit={submit} noValidate className="mt-8 space-y-7">
        <FormError message={error} />

        <fieldset>
          <legend className="mb-3 font-semibold">Your town</legend>
          <TownPicker
            onPick={(t) => { setTown({ kind: 'listed', town: t }); setArea(null); }}
            onUnlisted={(a) => { setArea(a); if (a) setTown(null); }}
          />
          {area ? (
            <Field className="mt-4" label={`Town name in ${area.lga.name}`} value={typed} maxLength={80}
              autoComplete="off" error={fieldErr.typed} onChange={(e) => setTyped(e.target.value)}
              hint="We use this only to count where people are waiting." />
          ) : null}
        </fieldset>

        <fieldset>
          <legend className="mb-3 font-semibold">I am a <span className="font-normal text-ink/60">(optional)</span></legend>
          <div className="flex flex-wrap gap-2">
            {ROLES.map((r) => (
              <label key={r.value}
                className={'inline-flex min-h-12 cursor-pointer items-center rounded-full border px-5 text-[0.95rem] font-medium ' +
                  (role === r.value ? 'border-rx bg-rx/8 text-rx' : 'border-ink/20 hover:border-ink/40')}>
                <input type="radio" name="role" value={r.value} className="sr-only" checked={role === r.value}
                  onChange={() => setRole(r.value)} onClick={() => role === r.value && setRole(null)} />
                {r.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <Field label="Phone number or email (optional)" inputMode="email" autoComplete="off" value={contact}
            maxLength={254} placeholder="0803 123 4567" error={fieldErr.contact}
            onChange={(e) => setContact(e.target.value)} />
          <label className="mt-4 flex cursor-pointer items-start gap-3">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)}
              aria-invalid={fieldErr.consent ? true : undefined}
              className="mt-1 size-5 shrink-0 accent-[var(--color-rx)]" />
            <span className="text-[0.95rem]">
              I agree that OSBRONT may contact me only to say when it opens in my town. I can ask to be removed at any time.
            </span>
          </label>
          {fieldErr.consent ? <p role="alert" className="mt-1.5 text-sm font-medium text-alert">{fieldErr.consent}</p> : null}
          <p className="mt-3 text-sm text-ink/65">
            We do not ask for your name, address or health details, and we never share your contact.
          </p>
        </div>

        <div>
          <div ref={box} className="min-h-[65px]" />
          {botFailed ? (
            <p role="alert" className="text-sm text-alert">The check below could not load. Check your connection and reload the page.</p>
          ) : null}
        </div>

        <Button type="submit" busy={busy} disabled={!place} className="w-full sm:w-auto">Join the waiting list</Button>
      </form>
    </div>
  );
}
