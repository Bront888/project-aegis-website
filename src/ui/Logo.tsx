import { Link } from 'react-router-dom';

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link to="/" aria-label="OSBRONT home" className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg width="34" height="34" viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="16" fill="#0B63F6" />
        <path d="M14 44c10 0 8-24 18-24s8 24 18 24" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
        <circle cx="50" cy="44" r="5" fill="#22C7F2" />
      </svg>
      <span className="font-display text-[1.35rem] font-extrabold tracking-tight">OSBRONT</span>
    </Link>
  );
}
