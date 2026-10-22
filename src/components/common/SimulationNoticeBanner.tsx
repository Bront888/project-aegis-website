import React, { useState } from 'react';
import { Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const SimulationNoticeBanner: React.FC = () => {
  const [dismissed, setDismissed] = useState(false);
  const { currentUser, switchRole } = useApp();

  if (dismissed) return null;

  return (
    <div className="bg-[#071A3D] text-white border-b border-white/10 text-xs px-4 py-2 transition-all">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-slate-200 text-center sm:text-left">
          <Info className="w-3.5 h-3.5 text-[#22C7F2] shrink-0 hidden sm:inline" />
          <span>
            <strong className="text-white font-semibold">OSBRONT Prototype Environment:</strong> Data & transactions are simulated demonstrations. Structured for FastAPI, SQLAlchemy & JWT backend integration.
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
            <span className="hidden md:inline">Role Switcher:</span>
            <select
              value={currentUser?.role || 'guest'}
              onChange={(e) => switchRole(e.target.value as any)}
              className="bg-white/10 hover:bg-white/20 text-white rounded px-2 py-0.5 border border-white/20 focus:outline-none cursor-pointer"
            >
              <option value="guest" className="bg-[#071A3D] text-white">Guest (Public)</option>
              <option value="patient" className="bg-[#071A3D] text-white">Patient (Adaora)</option>
              <option value="pharmacy" className="bg-[#071A3D] text-white">Pharmacy (Apex Care)</option>
              <option value="courier" className="bg-[#071A3D] text-white">Courier (Ibrahim)</option>
              <option value="admin" className="bg-[#071A3D] text-white">Platform Analytics</option>
            </select>
          </div>

          <button
            onClick={() => setDismissed(true)}
            className="text-slate-400 hover:text-white p-0.5 rounded transition-colors"
            title="Dismiss notice"
            aria-label="Dismiss notice"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
