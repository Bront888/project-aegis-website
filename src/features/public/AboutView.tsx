import React from 'react';
import { ShieldCheck, Heart, Globe, Award, Lock, FileCheck, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const AboutView: React.FC = () => {
  const { setActivePage } = useApp();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      
      {/* Brand Identity & Mission Hero */}
      <div className="max-w-3xl space-y-4">
        <div className="inline-flex items-center gap-2 text-xs font-bold text-[#0B63F6] tracking-wider uppercase">
          <span>About OSBRONT</span>
          <span aria-hidden="true">·</span>
          <span>Pan-African Healthcare Technology</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-[#071A3D] tracking-tight">
          Every Life Within Reach.
        </h1>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          OSBRONT was founded on a singular conviction: no African should be denied life-saving healthcare because of their geography, traffic congestion, or localized supply chain bottlenecks.
        </p>
      </div>

      {/* Mission & Core Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0B63F6] flex items-center justify-center">
            <Globe className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-[#071A3D]">Connected Ecosystem</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Uniting fragmented healthcare stakeholders into an interoperable network spanning independent community pharmacies, regional hospital networks, and certified dispatch riders.
          </p>
        </div>

        <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0B63F6] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-[#071A3D]">Authenticity First</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Aggressively combating counterfeit medication in Africa. By restricting inventory intake strictly to accredited physical premises and serializing packages, patients receive genuine pharmaceuticals every time.
          </p>
        </div>

        <div className="bg-white p-7 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0B63F6] flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-[#071A3D]">Clinical Rigor</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            We never replace the clinician or automate medical prescribing. Our technology empowers registered clinical pharmacists to review prescriptions, verify dosage, and provide clinical oversight.
          </p>
        </div>
      </div>

      {/* Regulatory Compliance & Safety Section */}
      <div className="bg-white rounded-2xl p-8 sm:p-10 border border-slate-200 shadow-xs space-y-6">
        <div className="max-w-2xl">
          <span className="text-xs font-bold text-[#0B63F6] uppercase tracking-wider">Regulatory Standards</span>
          <h2 className="text-2xl font-extrabold text-[#071A3D] mt-1">Operating with National Health Authorities</h2>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            OSBRONT aligns its verification protocols with primary pharmaceutical regulatory bodies across operating territories:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <h4 className="text-xs font-bold text-[#071A3D]">Nigeria</h4>
            <p className="text-[11px] text-slate-500 mt-1">
              Pharmacists Council of Nigeria (PCN) & NAFDAC registration alignment.
            </p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <h4 className="text-xs font-bold text-[#071A3D]">Ghana</h4>
            <p className="text-[11px] text-slate-500 mt-1">
              Pharmacy Council Ghana (GPC) & Food and Drugs Authority (FDA) standards.
            </p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <h4 className="text-xs font-bold text-[#071A3D]">Kenya</h4>
            <p className="text-[11px] text-slate-500 mt-1">
              Pharmacy and Poisons Board (PPB) Good Dispensing Practice guidelines.
            </p>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <h4 className="text-xs font-bold text-[#071A3D]">Rwanda</h4>
            <p className="text-[11px] text-slate-500 mt-1">
              National Pharmacy Council (NPC) and Rwanda FDA digital dispatch bylaws.
            </p>
          </div>
        </div>
      </div>

      {/* Join the Movement CTA */}
      <div className="bg-[#071A3D] text-white rounded-2xl p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <h3 className="text-xl font-bold">Join the Connected African Healthcare Movement</h3>
          <p className="text-xs text-slate-300 max-w-lg">
            Whether you are a patient seeking dependable medication access, a licensed dispensary, or an accredited courier partner.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setActivePage('patient-medicines')}
            className="px-5 py-2.5 text-xs font-bold text-[#071A3D] bg-white hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
          >
            Find Medicines
          </button>
          <button
            onClick={() => setActivePage('pharmacy-register')}
            className="px-5 py-2.5 text-xs font-bold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-lg transition-colors whitespace-nowrap"
          >
            Partner as Pharmacy
          </button>
        </div>
      </div>

    </div>
  );
};
