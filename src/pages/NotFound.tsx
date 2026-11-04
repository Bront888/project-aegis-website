import { ButtonLink } from '../ui/Button';

export function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6">
      <h1 className="font-display text-4xl font-extrabold tracking-tight">This page is not on our route</h1>
      <p className="mt-4 text-ink/72">The link may be old or mistyped.</p>
      <ButtonLink to="/" className="mt-8">Go to the home page</ButtonLink>
    </div>
  );
}
