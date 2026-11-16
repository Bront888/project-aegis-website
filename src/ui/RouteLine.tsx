import { useEffect, useMemo, useRef, useState } from 'react';

export interface RouteStop {
  label: string;
  x: number;
  y: number;
  /** Where the label sits relative to the stop. */
  place: 'above' | 'below' | 'belowStart' | 'left' | 'right';
}

/** Five stops from pharmacy to door, in a 600 x 420 box. */
export const ORDER_STOPS: RouteStop[] = [
  { label: 'Pharmacist checks', x: 70, y: 340, place: 'belowStart' },
  { label: 'You pay', x: 190, y: 230, place: 'above' },
  { label: 'Packed', x: 320, y: 270, place: 'below' },
  { label: 'On the road', x: 440, y: 170, place: 'below' },
  { label: 'At your door', x: 530, y: 70, place: 'left' },
];

// One cubic segment between each pair of stops, leaving and entering level so
// the line reads as a smooth road rather than a zig-zag.
function segmentPath(a: RouteStop, b: RouteStop): string {
  const mx = (a.x + b.x) / 2;
  return `M${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`;
}

function labelPosition(stop: RouteStop) {
  switch (stop.place) {
    case 'above': return { x: stop.x, y: stop.y - 22, anchor: 'middle' as const };
    case 'below': return { x: stop.x, y: stop.y + 34, anchor: 'middle' as const };
    case 'belowStart': return { x: stop.x - 40, y: stop.y + 38, anchor: 'start' as const };
    case 'left': return { x: stop.x - 22, y: stop.y + 5, anchor: 'end' as const };
    default: return { x: stop.x + 22, y: stop.y + 5, anchor: 'start' as const };
  }
}

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

interface Props {
  /** Current stop index. Leave undefined to play the demo loop. */
  step?: number;
  stops?: RouteStop[];
  className?: string;
  onStepChange?: (step: number) => void;
}

export function RouteLine({ step, stops = ORDER_STOPS, className = '', onStepChange }: Props) {
  const reduced = useMemo(
    () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    [],
  );
  const controlled = step !== undefined;
  const [auto, setAuto] = useState(reduced ? stops.length - 2 : 0);
  const current = controlled ? Math.max(0, Math.min(step, stops.length - 1)) : auto;

  // Demo loop: advance every few seconds, rest at the door, start again.
  useEffect(() => {
    if (controlled || reduced) return;
    const id = window.setTimeout(
      () => setAuto((s) => (s >= stops.length - 1 ? 0 : s + 1)),
      current >= stops.length - 1 ? 3200 : 2600,
    );
    return () => window.clearTimeout(id);
  }, [controlled, reduced, current, stops.length]);

  useEffect(() => {
    onStepChange?.(current);
  }, [current, onStepChange]);

  const segments = useMemo(() => stops.slice(0, -1).map((s, i) => segmentPath(s, stops[i + 1])), [stops]);
  const segRefs = useRef<(SVGPathElement | null)[]>([]);
  const [rider, setRider] = useState({ x: stops[0].x, y: stops[0].y });
  const prev = useRef(current);

  // Move the rider along the road between the previous and current stop.
  useEffect(() => {
    const from = prev.current;
    prev.current = current;
    const target = stops[current];
    const path = from + 1 === current ? segRefs.current[from] : null;
    if (reduced || !path || typeof path.getPointAtLength !== 'function') {
      setRider({ x: target.x, y: target.y });
      return;
    }
    const total = path.getTotalLength();
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1600);
      const p = path.getPointAtLength(total * ease(t));
      setRider({ x: p.x, y: p.y });
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [current, stops, reduced]);

  return (
    <svg
      viewBox="0 0 600 420"
      className={className}
      role="img"
      aria-label={`Order route: ${stops.map((s) => s.label).join(', then ')}. Now at: ${stops[current].label}.`}
    >
      {/* the whole road, dotted */}
      {segments.map((d, i) => (
        <path
          key={`base-${i}`}
          ref={(el) => { segRefs.current[i] = el; }}
          d={d}
          fill="none"
          stroke="#071A3D"
          strokeOpacity="0.22"
          strokeWidth="3"
          strokeDasharray="2 9"
          strokeLinecap="round"
        />
      ))}
      {/* the part already travelled */}
      {segments.map((d, i) =>
        i < current ? (
          <path key={`done-${i}`} d={d} fill="none" stroke="#22C7F2" strokeWidth="5" strokeLinecap="round" />
        ) : null,
      )}

      {stops.map((s, i) => {
        const pos = labelPosition(s);
        const reached = i <= current;
        const isNow = i === current;
        return (
          <g key={s.label}>
            <circle cx={s.x} cy={s.y} r={isNow ? 11 : 8} fill={reached ? '#071A3D' : '#F3F6FA'} stroke="#071A3D" strokeWidth="3" />
            {reached && !isNow ? <circle cx={s.x} cy={s.y} r="3" fill="#22C7F2" /> : null}
            <text
              x={pos.x}
              y={pos.y}
              textAnchor={pos.anchor}
              fontSize="16"
              fontWeight={isNow ? 700 : 500}
              fill="#071A3D"
              fillOpacity={reached ? 1 : 0.55}
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              {s.label}
            </text>
          </g>
        );
      })}

      {/* the rider */}
      <g transform={`translate(${rider.x} ${rider.y})`}>
        <circle r="10" fill="#22C7F2" className="rider-pulse" />
        <circle r="9" fill="#0B63F6" stroke="#fff" strokeWidth="3" />
      </g>
    </svg>
  );
}
