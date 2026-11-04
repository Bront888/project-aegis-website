import type { CSSProperties } from 'react';

interface Props {
  className?: string;
  style?: CSSProperties;
}

/** Placeholder block shown while data loads. Size it with className. */
export function Skeleton({ className = 'h-4 w-full', style }: Props) {
  return <div aria-hidden="true" className={`skeleton ${className}`} style={style} />;
}

/** Wrap a group of skeletons so screen readers hear one "Loading" message. */
export function LoadingRegion({ label = 'Loading', children }: { label?: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
