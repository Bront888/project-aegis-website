import type { ReactNode } from 'react';

export function AuthLayout({ title, intro, children, footer }: { title: string; intro?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1fr_1.1fr] md:py-20">
      <div className="hidden md:block">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight">{title}</h1>
        {intro ? <p className="mt-4 max-w-sm text-lg leading-relaxed text-ink/72">{intro}</p> : null}
      </div>
      <div className="label-card p-6 sm:p-8">
        <h1 className="font-display text-2xl font-extrabold tracking-tight md:hidden">{title}</h1>
        {intro ? <p className="mt-2 text-ink/72 md:hidden">{intro}</p> : null}
        <div className="mt-6 space-y-5 md:mt-0">{children}</div>
        {footer ? <div className="label-perf mt-8 pt-5 text-sm text-ink/72">{footer}</div> : null}
      </div>
    </div>
  );
}
