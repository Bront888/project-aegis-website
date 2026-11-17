import { useEffect } from 'react';
import { ButtonLink } from '../ui/Button';

const STEPS = [
  { title: 'Choose your town', text: 'Pick your state, LGA and town from the list.' },
  { title: 'Pick your medicines', text: 'Choose what you need from a partner pharmacy in your town, with each price shown.' },
  { title: 'Pay on your phone', text: 'If a medicine needs a prescription, a pharmacist checks it before you pay anything.' },
  { title: 'Receive it at your door', text: 'A rider brings your order. You hand over your own delivery code, and only then is it complete.' },
];

const PROMISES = [
  { title: 'A pharmacist stays in charge', text: 'Prescriptions are checked by a pharmacist. If yours is not approved, you pay nothing.' },
  { title: 'No surprises when you pay', text: 'The medicine cost, service fee and delivery fee are shown on separate lines before you confirm.' },
  { title: 'Your health is your business', text: 'The rider is not told what is in your package, and it is handed over only with the code that you alone hold.' },
];

export function About() {
  useEffect(() => {
    document.title = 'About us · OSBRONT';
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">About OSBRONT</h1>
      <p className="mt-5 text-lg leading-relaxed text-ink/75">
        OSBRONT is a Nigerian health-care start-up. We are building a simple way to get your
        medicines: choose what you need from a pharmacy in your town, pay on your phone, and a rider brings it
        to your door.
      </p>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">Why we are building it</h2>
        <p className="mt-3 leading-relaxed text-ink/75">
          Getting medicine should not mean a long trip across town or a day lost away from work and family. We want
          every person to reach the medicine and the pharmacist they need, wherever they live. That is what our
          promise means: every life within reach.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">How it will work</h2>
        <ol className="mt-5 space-y-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-4">
              <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-rx font-display font-bold text-white">
                {i + 1}
              </span>
              <div>
                <h3 className="font-semibold">{s.title}</h3>
                <p className="mt-0.5 text-ink/72">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">What we promise</h2>
        <dl className="mt-5 grid gap-5 sm:grid-cols-3">
          {PROMISES.map((p) => (
            <div key={p.title} className="border-t-2 border-rx pt-3">
              <dt className="font-semibold">{p.title}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-ink/72">{p.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">Is OSBRONT a pharmacy?</h2>
        <p className="mt-3 leading-relaxed text-ink/75">
          No. Your medicines come from pharmacies in your town. OSBRONT connects you to them and arranges the delivery.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">Where we are today</h2>
        <p className="mt-3 leading-relaxed text-ink/75">
          OSBRONT has not opened yet. We are signing our first partner pharmacies now. From our first town, we plan
          to grow town by town across Nigeria, and in time across Africa.
        </p>
        <p className="mt-3 leading-relaxed text-ink/75">
          Pharmacy owners and riders: join the waiting list and choose “Pharmacy owner” or “Rider”, and we
          will tell you when we are ready for you.
        </p>
        <ButtonLink to="/waitlist" className="mt-6">Join the waiting list</ButtonLink>
      </section>

      <p className="mt-14 rounded-field border border-alert/30 bg-alert/6 px-5 py-4 font-semibold text-ink">
        OSBRONT is not an emergency service. In a medical emergency, call 112.
      </p>
    </div>
  );
}
