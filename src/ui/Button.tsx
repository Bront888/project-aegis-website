import { Link, type LinkProps } from 'react-router-dom';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'quiet';

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors ' +
  'disabled:cursor-not-allowed disabled:opacity-50 min-h-12 px-6 text-[0.95rem]';

const variants: Record<Variant, string> = {
  primary: 'bg-rx text-white hover:bg-[#0952cf] active:bg-[#0748b5]',
  secondary: 'bg-ink text-white hover:bg-[#0d2a5e]',
  quiet: 'bg-transparent text-ink hover:bg-ink/6 border border-ink/20',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  busy?: boolean;
  children: ReactNode;
}

/** `busy` keeps the label and blocks double submits; it never swaps in a spinner. */
export function Button({ variant = 'primary', busy = false, className = '', children, disabled, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={`${base} ${variants[variant]} ${busy ? 'animate-pulse' : ''} ${className}`}
    >
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = 'primary',
  className = '',
  ...rest
}: LinkProps & { variant?: Variant; className?: string }) {
  return <Link {...rest} className={`${base} ${variants[variant]} ${className}`} />;
}
