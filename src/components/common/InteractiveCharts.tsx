import React, { useState } from 'react';
import { DEMO_WEEKLY_ORDER_STATS, DEMO_MONTHLY_GROWTH, DEMO_STATUS_DISTRIBUTION } from '../../data/mockData';

interface AreaChartProps {
  title: string;
  subtitle?: string;
}

export const OrderTrendAreaChart: React.FC<AreaChartProps> = ({ title, subtitle }) => {
  const [range, setRange] = useState<'7d' | '30d'>('7d');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const data = range === '7d' 
    ? DEMO_WEEKLY_ORDER_STATS.map(d => ({ label: d.day, value: d.orders, sub: d.coldChain }))
    : DEMO_MONTHLY_GROWTH.map(d => ({ label: d.month, value: d.orders, sub: Math.round(d.orders * 0.3) }));

  const maxValue = Math.max(...data.map(d => d.value)) * 1.15;
  const height = 180;
  const width = 500;

  // Generate SVG path points
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * (width - 40) + 20;
    const y = height - (d.value / maxValue) * (height - 30) - 10;
    return { x, y, ...d };
  });

  const pathD = points.reduce((acc, p, i) => {
    return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;

  return (
    <div className="bg-white rounded-xl p-5 border border-slate-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h4 className="text-sm font-bold text-[#071A3D]">{title}</h4>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs self-start">
          <button
            onClick={() => setRange('7d')}
            className={`px-2.5 py-1 rounded font-medium transition-colors ${
              range === '7d' ? 'bg-white text-[#0B63F6] shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Past 7 Days
          </button>
          <button
            onClick={() => setRange('30d')}
            className={`px-2.5 py-1 rounded font-medium transition-colors ${
              range === '30d' ? 'bg-white text-[#0B63F6] shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            6-Month Growth
          </button>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="relative w-full h-48">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0B63F6" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#0B63F6" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line x1="20" y1={height - 10} x2={width - 20} y2={height - 10} stroke="#E2E8F0" strokeWidth="1" />
          <line x1="20" y1={(height - 10) / 2} x2={width - 20} y2={(height - 10) / 2} stroke="#F1F5F9" strokeWidth="1" strokeDasharray="4 4" />

          {/* Filled Area */}
          <path d={areaD} fill="url(#blueGradient)" />

          {/* Stroke Line */}
          <path d={pathD} fill="none" stroke="#0B63F6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Data Points */}
          {points.map((p, i) => (
            <g key={i} className="cursor-pointer" onMouseEnter={() => setHoveredIdx(i)} onMouseLeave={() => setHoveredIdx(null)}>
              <circle
                cx={p.x}
                cy={p.y}
                r={hoveredIdx === i ? 6 : 4}
                fill="#FFFFFF"
                stroke="#0B63F6"
                strokeWidth={hoveredIdx === i ? 3 : 2}
                className="transition-all"
              />
              <text
                x={p.x}
                y={height + 15}
                textAnchor="middle"
                className="text-[10px] fill-slate-400 font-medium"
              >
                {p.label}
              </text>
            </g>
          ))}
        </svg>

        {/* Hover Tooltip */}
        {hoveredIdx !== null && (
          <div
            className="absolute -top-3 bg-[#071A3D] text-white text-[11px] py-1 px-2.5 rounded shadow-lg pointer-events-none transform -translate-x-1/2 whitespace-nowrap z-10"
            style={{
              left: `${(points[hoveredIdx].x / width) * 100}%`,
            }}
          >
            <div className="font-semibold">{points[hoveredIdx].label}: {points[hoveredIdx].value.toLocaleString()} orders</div>
            <div className="text-[#22C7F2] text-[10px]">{points[hoveredIdx].sub.toLocaleString()} cold-chain verified</div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-5 border-t border-slate-100">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#0B63F6]"></span>
          <span>Verified Medication Orders</span>
        </div>
        <span className="font-mono tabular-nums text-slate-700 font-semibold">
          {range === '7d' ? '1,276 total this week' : '68,790 total this period'}
        </span>
      </div>
    </div>
  );
};

export const FulfillmentBarChart: React.FC<{ title: string; subtitle?: string }> = ({ title, subtitle }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const data = DEMO_WEEKLY_ORDER_STATS;
  const maxMinutes = 45;

  return (
    <div className="bg-white rounded-xl p-5 border border-slate-200">
      <div className="mb-4">
        <h4 className="text-sm font-bold text-[#071A3D]">{title}</h4>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>

      <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4 pb-2">
        {data.map((d, i) => {
          const heightPercent = Math.min(100, (d.avgMinutes / maxMinutes) * 100);
          return (
            <div
              key={d.day}
              className="flex flex-col items-center gap-1.5 h-full justify-end cursor-pointer group"
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <div className="relative w-full flex justify-center items-end h-full">
                <div
                  style={{ height: `${heightPercent}%` }}
                  className={`w-7 rounded-t transition-all ${
                    hoveredIdx === i ? 'bg-[#22C7F2]' : 'bg-[#0B63F6]'
                  }`}
                />
              </div>
              <span className="text-[11px] font-medium text-slate-500">{d.day}</span>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-3 border-t border-slate-100">
        <span>Average delivery time across zones</span>
        <span className="font-mono tabular-nums text-[#0B63F6] font-bold">31.4 min average</span>
      </div>
    </div>
  );
};

export const ComplianceDonutChart: React.FC<{ title: string }> = ({ title }) => {
  const data = DEMO_STATUS_DISTRIBUTION;
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="bg-white rounded-xl p-5 border border-slate-200">
      <h4 className="text-sm font-bold text-[#071A3D] mb-4">{title}</h4>

      <div className="flex items-center gap-6">
        <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="4"
            />
            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="#0B63F6"
              strokeWidth="4"
              strokeDasharray="89, 100"
            />
            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="#22C7F2"
              strokeWidth="4"
              strokeDasharray="7, 100"
              strokeDashoffset="-89"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-sm font-extrabold text-[#071A3D] tabular-nums">99.4%</span>
            <span className="text-[9px] text-slate-400 uppercase font-semibold">Cold Safe</span>
          </div>
        </div>

        <div className="space-y-2 text-xs flex-1">
          {data.map((item) => (
            <div key={item.name} className="flex items-center justify-between text-slate-600">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="truncate max-w-[130px]">{item.name}</span>
              </div>
              <span className="font-mono tabular-nums font-semibold text-slate-900">{item.value}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
