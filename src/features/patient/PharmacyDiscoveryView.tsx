import React, { useState, useEffect } from 'react';
import {
  Building2,
  Search,
  MapPin,
  Clock,
  ShieldCheck,
  Star,
  Thermometer,
  Phone,
  Mail,
  ExternalLink,
  Info
} from 'lucide-react';
import { PharmacyPartner } from '../../types';
import { catalogService } from '../../services/apiAdapters';
import { useApp } from '../../context/AppContext';

export const PharmacyDiscoveryView: React.FC = () => {
  const { setActivePage } = useApp();

  const [pharmacies, setPharmacies] = useState<PharmacyPartner[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');
  const [only24Hours, setOnly24Hours] = useState(false);
  const [loading, setLoading] = useState(true);

  const cities = ['All', 'Lagos', 'Accra', 'Nairobi', 'Kigali', 'Abuja'];

  useEffect(() => {
    loadPharmacies();
  }, [search, selectedCity, only24Hours]);

  const loadPharmacies = async () => {
    setLoading(true);
    try {
      const results = await catalogService.getPharmacies({
        search,
        city: selectedCity,
        is24Hours: only24Hours ? true : undefined,
      });
      setPharmacies(results);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#071A3D] tracking-tight">
              Accredited Community Pharmacies
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Physically verified dispensaries staffed by licensed superintendent clinical pharmacists.
            </p>
          </div>
          <div className="text-xs text-slate-500 bg-slate-100 py-1.5 px-3 rounded-lg border border-slate-200 self-start md:self-auto font-medium">
            Development Directory · Simulated Network
          </div>
        </div>

        <div className="p-3 bg-blue-50/70 border border-blue-200/80 rounded-xl flex items-start gap-3 text-xs text-[#071A3D]">
          <Info className="w-4 h-4 text-[#0B63F6] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            All listed pharmacies hold active premise licenses from respective national councils (PCN, PPB, GPC, NPC) and maintain inspected cold-chain refrigeration units for insulin and temperature-sensitive biological medicines.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by pharmacy name, street address, or region..."
              className="w-full pl-10 pr-4 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer self-start md:self-auto px-2">
            <input
              type="checkbox"
              checked={only24Hours}
              onChange={(e) => setOnly24Hours(e.target.checked)}
              className="rounded border-slate-300 text-[#0B63F6] focus:ring-[#0B63F6]"
            />
            <span className="font-semibold">24-Hour Dispensaries Only</span>
          </label>
        </div>

        {/* City Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-400 font-semibold text-[11px] uppercase tracking-wider shrink-0 pr-1">Metro Hub:</span>
          {cities.map((city) => (
            <button
              key={city}
              onClick={() => setSelectedCity(city)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition-colors shrink-0 ${
                selectedCity === city
                  ? 'bg-[#0B63F6] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      {/* Pharmacy Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="bg-white rounded-xl p-6 border border-slate-200 animate-pulse space-y-4">
              <div className="h-5 bg-slate-200 rounded w-2/3"></div>
              <div className="h-4 bg-slate-100 rounded w-1/2"></div>
              <div className="h-16 bg-slate-50 rounded"></div>
            </div>
          ))}
        </div>
      ) : pharmacies.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <Building2 className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No pharmacies found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
            Try adjusting your search query or switching cities.
          </p>
          <button
            onClick={() => {
              setSearch('');
              setSelectedCity('All');
              setOnly24Hours(false);
            }}
            className="px-4 py-2 text-xs font-semibold text-[#0B63F6] bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pharmacies.map((ph) => (
            <div
              key={ph.id}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs hover:border-[#0B63F6]/50 transition-all flex flex-col justify-between"
            >
              <div className="space-y-4">
                
                {/* Header info */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-[#071A3D]">{ph.name}</h3>
                      {ph.isVerified && (
                        <span title="PCN Accredited">
                          <ShieldCheck className="w-4 h-4 text-[#0B63F6] shrink-0" />
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{ph.address}, {ph.city} ({ph.country})</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded shrink-0">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{ph.rating}</span>
                    <span className="text-slate-400 font-normal">({ph.reviewsCount})</span>
                  </div>
                </div>

                {/* Superintendent & Regulatory Badges */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1.5 text-xs">
                  <div className="flex justify-between items-center text-slate-700">
                    <span className="text-slate-500">Superintendent:</span>
                    <span className="font-semibold truncate max-w-[220px]">{ph.superintendentPharmacist}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-700">
                    <span className="text-slate-500">Premise License:</span>
                    <span className="font-mono text-[11px] text-[#071A3D]">{ph.licenseNumber}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-700">
                    <span className="text-slate-500">Council Reg:</span>
                    <span className="font-mono text-[11px] text-[#071A3D]">{ph.pharmacistCouncilReg}</span>
                  </div>
                </div>

                {/* Features & Hours */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 text-slate-700 font-medium">
                    <Clock className="w-3 h-3 text-slate-500" />
                    {ph.operatingHours}
                  </span>
                  {ph.hasColdChainStorage && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-blue-50 text-[#0B63F6] font-medium border border-blue-200">
                      <Thermometer className="w-3 h-3 text-[#0B63F6]" />
                      Cold-Chain Ready (2°C - 8°C)
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 font-medium">
                    ⚡ ~{ph.estimatedDeliveryMin} mins dispatch
                  </span>
                </div>
              </div>

              {/* Bottom CTA */}
              <div className="pt-4 mt-5 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">{ph.phone}</span>
                <button
                  onClick={() => setActivePage('patient-medicines')}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
                >
                  <span>Browse Available Stock</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
