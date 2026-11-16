import { RouteLine } from '../ui/RouteLine';
import { ButtonLink } from '../ui/Button';

export function Home() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-6 md:pt-20">
        <h1 className="max-w-3xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
          Your medicine, checked by a pharmacist and brought to your door.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/72">
          Order from verified pharmacies. A pharmacist reviews your order first, and you pay only after it is approved.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink to="/shop">Order medicine</ButtonLink>
          <ButtonLink to="/register" variant="quiet">Create an account</ButtonLink>
          <ButtonLink to="/how-it-works" variant="quiet">See how it works</ButtonLink>
        </div>
        <RouteLine className="mt-12 w-full max-w-2xl md:ml-auto" />
      </section>
    </>
  );
}
