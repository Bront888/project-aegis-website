import React from 'react';
import { ShieldCheck, Heart, Mail, Phone, MapPin, ExternalLink } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const Footer: React.FC = () => {
  const { setActivePage } = useApp();

  return (
    <footer className="bg-[#071A3D] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          
          {/* Brand & Mission */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold tracking-tight text-white">OSBRONT</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#22C7F2]"></span>
            </div>
            <p className="text-sm text-[#22C7F2] font-medium">
              Every Life Within Reach.
            </p>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Making Africa the world's most connected healthcare ecosystem. Uniting licensed dispensaries, certified cold-chain medical couriers, and patients through a clinically rigorous digital distribution network.
            </p>
            <div className="pt-2 text-xs text-slate-400 flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#22C7F2] shrink-0" />
                <span>Regional Hubs: Lagos · Accra · Nairobi · Kigali</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#22C7F2] shrink-0" />
                <span>support@osbront.africa</span>
              </div>
            </div>
          </div>

          {/* Patient Access */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Patients</h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => setActivePage('patient-medicines')} className="hover:text-white transition-colors">
                  Find Medicines
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('patient-pharmacies')} className="hover:text-white transition-colors">
                  Verified Pharmacies
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('track-order')} className="hover:text-white transition-colors">
                  Track Prescription
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('how-it-works')} className="hover:text-white transition-colors">
                  How Delivery Works
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('about')} className="hover:text-white transition-colors">
                  Safety & Cold-Chain
                </button>
              </li>
            </ul>
          </div>

          {/* Pharmacy Partners */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Pharmacies</h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => setActivePage('pharmacy-portal')} className="hover:text-white transition-colors">
                  Dispensary Portal
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('pharmacy-register')} className="hover:text-white transition-colors">
                  Register Pharmacy
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('track-application')} className="hover:text-white transition-colors">
                  Check Verification Status
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('about')} className="hover:text-white transition-colors">
                  Clinical Guidelines
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('admin-analytics')} className="hover:text-white transition-colors">
                  Platform Growth
                </button>
              </li>
            </ul>
          </div>

          {/* Couriers & Trust */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Medical Couriers</h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => setActivePage('courier-portal')} className="hover:text-white transition-colors">
                  Courier Console
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('courier-register')} className="hover:text-white transition-colors">
                  Apply as Courier
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('track-application')} className="hover:text-white transition-colors">
                  Application Tracking
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('about')} className="hover:text-white transition-colors">
                  Cold-Chain SOP
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimer & Legal Notice */}
        <div className="pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-slate-500">
          <p className="max-w-2xl leading-relaxed">
            © {new Date().getFullYear()} OSBRONT Technologies. Every Life Within Reach. Medicine dispensing is conducted exclusively by licensed clinical pharmacists adhering strictly to national pharmaceutical regulatory authorities.
          </p>
          <div className="flex items-center gap-4 text-slate-400 whitespace-nowrap">
            <span className="hover:text-white transition-colors cursor-pointer" onClick={() => setActivePage('about')}>Clinical Protocol</span>
            <span>·</span>
            <span className="hover:text-white transition-colors cursor-pointer" onClick={() => setActivePage('about')}>Privacy & Data</span>
            <span>·</span>
            <span className="hover:text-white transition-colors cursor-pointer" onClick={() => setActivePage('how-it-works')}>FastAPI Integration</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
