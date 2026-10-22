import React from 'react';
import { CheckCircle2, Clock, Truck, ShieldAlert, Package, Check, Thermometer } from 'lucide-react';
import { OrderTimelineEvent, OrderStatus } from '../../types';

interface OrderTimelineProps {
  timeline: OrderTimelineEvent[];
  currentStatus: OrderStatus;
  courierTemperature?: number;
}

export const OrderTimeline: React.FC<OrderTimelineProps> = ({
  timeline,
  currentStatus,
  courierTemperature,
}) => {
  return (
    <div className="py-2">
      <div className="relative">
        {timeline.map((event, index) => {
          const isCurrent = event.status === currentStatus;
          const isDone = event.completed;
          const isLast = index === timeline.length - 1;

          return (
            <div key={event.status} className="flex gap-4 pb-7 relative group">
              {/* Vertical connector line */}
              {!isLast && (
                <div
                  className={`absolute left-3.5 top-7 bottom-0 w-0.5 transition-colors ${
                    isDone ? 'bg-[#0B63F6]' : 'bg-slate-200'
                  }`}
                />
              )}

              {/* Status Icon Indicator */}
              <div
                className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs transition-all ${
                  isDone
                    ? 'bg-[#0B63F6] text-white shadow-xs'
                    : isCurrent
                    ? 'bg-[#22C7F2] text-[#071A3D] ring-4 ring-[#22C7F2]/20'
                    : 'bg-slate-100 text-slate-400 border border-slate-200'
                }`}
              >
                {isDone ? (
                  <Check className="w-4 h-4 stroke-[2.5]" />
                ) : isCurrent ? (
                  <Clock className="w-3.5 h-3.5 animate-spin-slow" />
                ) : (
                  <span className="text-[10px] font-bold">{index + 1}</span>
                )}
              </div>

              {/* Content Description */}
              <div className="flex-1 pt-0.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <h4
                    className={`text-xs font-bold ${
                      isDone || isCurrent ? 'text-[#071A3D]' : 'text-slate-400'
                    }`}
                  >
                    {event.title}
                  </h4>
                  <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                    {event.timestamp}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  {event.description}
                </p>

                {/* Cold Chain Sensor Reading on Transit */}
                {event.status === 'in_transit' && isCurrent && courierTemperature !== undefined && (
                  <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-blue-50 border border-blue-200 text-xs text-[#0B63F6] font-medium">
                    <Thermometer className="w-3.5 h-3.5 text-[#0B63F6]" />
                    <span>Cold-Chain Telemetry:</span>
                    <strong className="font-mono tabular-nums">{courierTemperature}°C</strong>
                    <span className="text-emerald-600 font-semibold">(Optimal 2°C - 8°C)</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
