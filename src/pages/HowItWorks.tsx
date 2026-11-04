import { ORDER_STOPS, RouteLine } from '../ui/RouteLine';
import { ButtonLink } from '../ui/Button';

const DETAIL: Record<string, string> = {
  'Pharmacist checks': 'A licensed pharmacist reviews your order and any prescription, and confirms the medicine is in stock.',
  'You pay': 'Once approved, you see the full total and pay securely. Nothing is charged before approval.',
  Packed: 'The pharmacy packs and seals your order.',
  'On the road': 'A rider collects it and brings it to you.',
  'At your door': 'You receive your medicine and confirm delivery.',
};

export function HowItWorks() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-4xl font-extrabold tracking-tight">How an order works</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink/72">
        A pharmacist reviews your order before you pay, so you never pay for medicine that cannot be supplied.
      </p>
      <RouteLine className="mx-auto mt-10 w-full max-w-2xl" />
      <ol className="mt-10 space-y-6">
        {ORDER_STOPS.map((s) => (
          <li key={s.label} className="label-card p-5">
            <h2 className="font-display text-lg font-bold">{s.label}</h2>
            <p className="mt-1 text-ink/72">{DETAIL[s.label]}</p>
          </li>
        ))}
      </ol>
      <ButtonLink to="/register" className="mt-10">Create an account</ButtonLink>
    </div>
  );
}
