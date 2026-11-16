import { Link } from 'react-router-dom';

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link to="/" aria-label="OSBRONT home" className={`inline-flex items-center gap-2 ${className}`}>
      <img src="/brand/osbront-mark.png" alt="" width={38} height={38} className="h-[38px] w-[38px]" />
      <span className="font-display text-[1.35rem] font-extrabold tracking-tight">OSBRONT</span>
    </Link>
  );
}
