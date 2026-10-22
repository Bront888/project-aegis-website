import React from 'react';
import {
  ShieldCheck,
  Thermometer,
  Clock,
  ArrowRight,
  Database,
  Lock,
  Layers,
  FileCheck,
  CheckCircle2,
  Bike,
  Building2,
  UserCheck
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const HowItWorksView: React.FC = () => {
  const { setActivePage } = useApp();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      
      {/* Intro */}
      <div className="max-w-3xl space-y-4">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0B63F6] uppercase tracking-wider">
          <span>Clinical Operations & Protocol</span>
          <span aria-hidden="true">·</span>
          <span>End-to-End Traceability</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#071A3D] tracking-tight">
          How OSBRONT Connects African Healthcare
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          Behind every delivery is a synchronized multi-stage pipeline ensuring medications remain verified, climate-controlled, and strictly dispensed according to national medical regulations.
        </p>
      </div>

      {/* The 4 Operational Stages */}
      <div className="space-y-8">
        <h2 className="text-xl font-bold text-[#071A3D]">Operational Journey</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Stage 1 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0B63F6] flex items-center justify-center font-bold text-sm">
              01
            </div>
            <h3 className="text-base font-bold text-[#071A3D]">Patient Intake & Prescription Validation</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Patients search for required medications or upload an authorized medical prescription. Our intake engine matches the prescription with licensed dispensaries holding verified stock, calculating optimal proximity to minimize delivery transit time.
            </p>
            <div className="pt-2 text-[11px] text-slate-500 flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-[#0B63F6]" />
              <span>Prescription-only items require valid physician license number.</span>
            </div>
          </div>

          {/* Stage 2 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0B63F6] flex items-center justify-center font-bold text-sm">
              02
            </div>
            <h3 className="text-base font-bold text-[#071A3D]">Dispensary Audit & Clinical Packaging</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              The registered superintendent pharmacist reviews the prescription, dosage formulation, and patient allergy flags. Once approved, the medication is picked from climate-controlled inventory, assigned a tamper-evident serial barcode, and packaged.
            </p>
            <div className="pt-2 text-[11px] text-slate-500 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#0B63F6]" />
              <span>Full compliance with PCN, PPB, and GPC dispensing bylaws.</span>
            </div>
          </div>

          {/* Stage 3 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0B63F6] flex items-center justify-center font-bold text-sm">
              03
            </div>
            <h3 className="text-base font-bold text-[#071A3D]">Cold-Chain Logistics & Active Monitoring</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              For temperature-sensitive pharmaceuticals (such as insulins, vaccines, and biologics), the order is sealed in an active insulated box. The rider's onboard sensor broadcasts live temperature logs to the OSBRONT cloud to guarantee 2°C–8°C stability.
            </p>
            <div className="pt-2 text-[11px] text-slate-500 flex items-center gap-2">
              <Thermometer className="w-4 h-4 text-[#22C7F2]" />
              <span>Zero thermal excursion threshold enforced.</span>
            </div>
          </div>

          {/* Stage 4 */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0B63F6] flex items-center justify-center font-bold text-sm">
              04
            </div>
            <h3 className="text-base font-bold text-[#071A3D]">Secure Handover & Proof of Delivery</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Upon arrival, the courier verifies recipient identity via a one-time authorization code (OTP). The tamper seal is inspected jointly by the recipient before handover, completing the digital chain-of-custody.
            </p>
            <div className="pt-2 text-[11px] text-slate-500 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-emerald-600" />
              <span>Digital audit trail archived for clinical pharmacovigilance.</span>
            </div>
          </div>

        </div>
      </div>

      {/* Technical Architecture Bridge */}
      <div className="bg-slate-900 text-white rounded-2xl p-8 sm:p-10 space-y-6">
        <div className="flex items-center gap-2 text-xs text-[#22C7F2] font-semibold">
          <Database className="w-4 h-4" />
          <span>Technical Architecture & Backend Integration</span>
        </div>

        <h2 className="text-2xl font-bold">Engineered for FastAPI & SQLAlchemy</h2>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
          The OSBRONT frontend is designed to integrate cleanly with your existing backend architecture. All domain models, API adapter contracts, and role-based access controllers are organized in isolation:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-1.5">
            <h4 className="text-xs font-bold text-white">FastAPI REST & WebSockets</h4>
            <p className="text-[11px] text-slate-400">
              Clean async endpoints for catalog search, order lifecycle updates, and real-time courier telemetry.
            </p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-1.5">
            <h4 className="text-xs font-bold text-white">JWT Bearer RBAC</h4>
            <p className="text-[11px] text-slate-400">
              Secure role token verification for patients, licensed pharmacists, and courier dispatch accounts.
            </p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-1.5">
            <h4 className="text-xs font-bold text-white">SQLAlchemy Data Models</h4>
            <p className="text-[11px] text-slate-400">
              Preserved schema alignment for orders, prescription files, temperature logs, and regulatory audit entries.
            </p>
          </div>
        </div>

        <div className="pt-2">
          <button
            onClick={() => setActivePage('patient-medicines')}
            className="px-5 py-2.5 text-xs font-bold text-[#071A3D] bg-[#22C7F2] hover:bg-white rounded-lg transition-colors inline-flex items-center gap-2"
          >
            <span>Experience The Patient Flow</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

    </div>
  );
};
