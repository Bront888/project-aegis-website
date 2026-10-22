import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  ShoppingBag,
  ShieldAlert,
  Thermometer,
  Info,
  CheckCircle2,
  X,
  FileText,
  Building2,
  AlertCircle,
  RotateCcw,
  SlidersHorizontal,
  Check
} from 'lucide-react';
import { Medicine } from '../../types';
import { catalogService } from '../../services/apiAdapters';
import { useApp } from '../../context/AppContext';

export const MedicineDiscoveryView: React.FC = () => {
  const { addToCart, setIsCartOpen } = useApp();

  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [filterPrescription, setFilterPrescription] = useState<'all' | 'rx' | 'otc'>('all');
  const [selectedDosageForm, setSelectedDosageForm] = useState('All');
  const [selectedStrength, setSelectedStrength] = useState('All');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeDetailMedicine, setActiveDetailMedicine] = useState<Medicine | null>(null);

  const categories = [
    'All',
    'Antimalarials',
    'Diabetes',
    'Antibiotics',
    'Cardiovascular',
    'Respiratory',
    'Analgesics',
    'Maternal Health'
  ];

  const dosageForms = [
    'All',
    'Tablet',
    'Capsule',
    'Syrup',
    'Suspension',
    'Injection',
    'Inhaler'
  ];

  const strengths = [
    'All',
    '500mg',
    '250mg',
    '120mg/5ml',
    '20mg',
    '10mg',
    '80/480mg',
    '100 IU/ml',
    '1g'
  ];

  useEffect(() => {
    loadMedicines();
  }, [searchQuery, selectedCategory, filterPrescription, selectedDosageForm, selectedStrength, inStockOnly]);

  const loadMedicines = async () => {
    setLoading(true);
    try {
      const rxParam = filterPrescription === 'all' ? undefined : filterPrescription === 'rx';
      const results = await catalogService.getMedicines({
        search: searchQuery,
        category: selectedCategory,
        requiresPrescription: rxParam,
        dosageForm: selectedDosageForm === 'All' ? undefined : selectedDosageForm,
        strength: selectedStrength === 'All' ? undefined : selectedStrength,
        inStockOnly: inStockOnly || undefined,
      });
      setMedicines(results);
    } finally {
      setLoading(false);
    }
  };

  const hasActiveFilters =
    searchQuery !== '' ||
    selectedCategory !== 'All' ||
    filterPrescription !== 'all' ||
    selectedDosageForm !== 'All' ||
    selectedStrength !== 'All' ||
    inStockOnly;

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setFilterPrescription('all');
    setSelectedDosageForm('All');
    setSelectedStrength('All');
    setInStockOnly(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header and Clinical Safety Banner */}
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#071A3D] tracking-tight">
              Verified Medicine Discovery
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Search authentic, temperature-controlled medications across accredited African dispensaries.
            </p>
          </div>
          <div className="flex items-center gap-2 self-start md:self-auto text-xs font-semibold text-slate-600 bg-slate-100 py-1.5 px-3 rounded-lg border border-slate-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>Simulated Clinical Formulary</span>
          </div>
        </div>

        {/* Safety Disclaimer */}
        <div className="p-3 bg-blue-50/70 border border-blue-200/80 rounded-xl flex items-start gap-3 text-xs text-[#071A3D]">
          <Info className="w-4 h-4 text-[#0B63F6] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Prescription Policy:</strong> Items marked with <span className="font-bold text-amber-800 bg-amber-100 px-1 rounded">Rx Required</span> cannot be dispensed without a valid medical prescription verified by a licensed pharmacist. OSBRONT does not prescribe autonomously or encourage self-medication.
          </p>
        </div>
      </div>

      {/* Advanced Filter & Search Console */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        
        {/* Row 1: Search & Rx Mode */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by medicine name, generic molecule, active ingredient, or strength..."
              className="w-full pl-10 pr-4 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Rx Filter Segmented Control */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs self-start lg:self-auto shrink-0">
            <button
              onClick={() => setFilterPrescription('all')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                filterPrescription === 'all' ? 'bg-white text-[#0B63F6] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Types
            </button>
            <button
              onClick={() => setFilterPrescription('otc')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                filterPrescription === 'otc' ? 'bg-white text-[#0B63F6] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Over-the-Counter (OTC)
            </button>
            <button
              onClick={() => setFilterPrescription('rx')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                filterPrescription === 'rx' ? 'bg-white text-[#0B63F6] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Prescription (Rx Only)
            </button>
          </div>
        </div>

        {/* Row 2: Strength, Dosage Form & In-Stock Availability */}
        <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3 items-center">
          
          {/* Dosage Form Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Dosage Form
            </label>
            <select
              value={selectedDosageForm}
              onChange={(e) => setSelectedDosageForm(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6] bg-white cursor-pointer"
            >
              {dosageForms.map((df) => (
                <option key={df} value={df}>
                  {df === 'All' ? 'All Dosage Forms' : df}
                </option>
              ))}
            </select>
          </div>

          {/* Strength Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Medicine Strength
            </label>
            <select
              value={selectedStrength}
              onChange={(e) => setSelectedStrength(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6] bg-white cursor-pointer"
            >
              {strengths.map((str) => (
                <option key={str} value={str}>
                  {str === 'All' ? 'All Strengths' : str}
                </option>
              ))}
            </select>
          </div>

          {/* Availability Toggle */}
          <div className="sm:pt-5">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 px-3 py-2 rounded-lg border border-slate-200 transition-colors">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="rounded border-slate-300 text-[#0B63F6] focus:ring-[#0B63F6]"
              />
              <span>In-Stock Only</span>
            </label>
          </div>

          {/* Reset Filters Action */}
          <div className="sm:pt-5 flex justify-end">
            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg border border-slate-200 transition-colors w-full sm:w-auto justify-center"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        </div>

        {/* Row 3: Category Pills */}
        <div className="pt-2 border-t border-slate-100 flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-400 font-semibold text-[11px] uppercase tracking-wider shrink-0 pr-1">Therapeutic Area:</span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition-colors shrink-0 ${
                selectedCategory === cat
                  ? 'bg-[#0B63F6] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count & Active Filter Indicator */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <div>
          Showing <strong className="text-slate-900 font-bold tabular-nums">{medicines.length}</strong> verified formulation{medicines.length === 1 ? '' : 's'}
          {selectedCategory !== 'All' && <span> in <span className="font-semibold text-slate-800">{selectedCategory}</span></span>}
          {selectedDosageForm !== 'All' && <span> · Form: <span className="font-semibold text-slate-800">{selectedDosageForm}</span></span>}
          {selectedStrength !== 'All' && <span> · Strength: <span className="font-semibold text-slate-800">{selectedStrength}</span></span>}
          {inStockOnly && <span> · <span className="text-emerald-700 font-semibold">Available Stock Only</span></span>}
        </div>
        <span className="text-[11px] text-slate-400">Sample clinical dataset</span>
      </div>

      {/* Catalog Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="bg-white rounded-2xl p-5 border border-slate-200 animate-pulse space-y-3">
              <div className="h-4 bg-slate-200 rounded w-3/4"></div>
              <div className="h-3 bg-slate-100 rounded w-1/2"></div>
              <div className="h-16 bg-slate-50 rounded"></div>
              <div className="h-8 bg-slate-200 rounded"></div>
            </div>
          ))}
        </div>
      ) : medicines.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-3">
          <AlertCircle className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No matching medicines found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            No formulations match your specific combination of strength, dosage form, or prescription filter.
          </p>
          <div className="pt-2">
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 text-xs font-semibold text-[#0B63F6] bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Filters</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {medicines.map((med) => (
            <div
              key={med.id}
              className={`bg-white rounded-2xl p-5 border shadow-xs transition-all flex flex-col justify-between ${
                med.inStock
                  ? 'border-slate-200 hover:border-[#0B63F6]/50'
                  : 'border-slate-200 bg-slate-50/40 opacity-90'
              }`}
            >
              <div className="space-y-3">
                
                {/* Header & Badges */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3
                      className="text-sm font-bold text-[#071A3D] hover:text-[#0B63F6] cursor-pointer transition-colors"
                      onClick={() => setActiveDetailMedicine(med)}
                    >
                      {med.name}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                      {med.genericName}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-1 shrink-0">
                    {med.prescriptionRequired ? (
                      <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                        Rx Required
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                        OTC
                      </span>
                    )}

                    {!med.inStock && (
                      <span className="text-[9px] font-bold text-slate-500 bg-slate-200 px-1.5 py-0.5 rounded">
                        Out of Stock
                      </span>
                    )}
                  </div>
                </div>

                {/* Dosage & Storage */}
                <div className="flex items-center gap-2 text-[11px] text-slate-500">
                  <span className="font-semibold text-slate-700">{med.strength}</span>
                  <span aria-hidden="true">·</span>
                  <span>{med.dosageForm}</span>
                  {med.storageCondition.includes('Cold Chain') && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#0B63F6] font-semibold flex items-center gap-1">
                        <Thermometer className="w-3 h-3" />
                        2°C - 8°C
                      </span>
                    </>
                  )}
                </div>

                {/* Brief description */}
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {med.description}
                </p>

                {/* Pharmacy origin */}
                <div className="pt-2 text-[11px] text-slate-500 flex items-center gap-1.5 border-t border-slate-100">
                  <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{med.pharmacyName}</span>
                </div>
              </div>

              {/* Price & Action */}
              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs text-slate-400 block">Formulary Price</span>
                  <span className="text-base font-extrabold text-[#071A3D] font-mono tabular-nums">
                    ₦{med.priceNGN.toLocaleString()}
                  </span>
                  <span className="text-[10px] text-slate-400 block">≈ ${med.priceUSD.toFixed(2)} USD</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveDetailMedicine(med)}
                    className="p-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                    title="View clinical details"
                  >
                    <Info className="w-4 h-4" />
                  </button>
                  {med.inStock ? (
                    <button
                      onClick={() => addToCart(med, 1)}
                      className="px-3.5 py-2 text-xs font-bold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  ) : (
                    <button
                      disabled
                      className="px-3 py-2 text-xs font-semibold text-slate-400 bg-slate-100 rounded-lg cursor-not-allowed"
                    >
                      Unavailable
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Clinical Medicine Detail Modal */}
      {activeDetailMedicine && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071A3D]/70 backdrop-blur-xs">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#071A3D]">{activeDetailMedicine.name}</h3>
                <p className="text-xs text-slate-500">{activeDetailMedicine.genericName}</p>
              </div>
              <button
                onClick={() => setActiveDetailMedicine(null)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="flex items-center gap-3">
                {activeDetailMedicine.prescriptionRequired ? (
                  <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2.5 py-1 rounded">
                    Prescription Required (Rx)
                  </span>
                ) : (
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded">
                    Over-The-Counter (OTC)
                  </span>
                )}
                <span className="text-xs text-slate-500 font-medium">
                  {activeDetailMedicine.category}
                </span>
                <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                  {activeDetailMedicine.dosageForm}
                </span>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Clinical Indication</h4>
                <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200">
                  {activeDetailMedicine.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Active Ingredient</span>
                  <span className="font-medium text-slate-800">{activeDetailMedicine.activeIngredients}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Strength</span>
                  <span className="font-medium text-slate-800">{activeDetailMedicine.strength}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Storage Specification</span>
                  <span className="font-medium text-slate-800">{activeDetailMedicine.storageCondition}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Regulatory ID</span>
                  <span className="font-medium text-slate-800">{activeDetailMedicine.nafdacRegNo || 'Verified'}</span>
                </div>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-500 block text-[11px]">Dispensed by Verified Pharmacy:</span>
                  <span className="font-bold text-[#071A3D]">{activeDetailMedicine.pharmacyName}</span>
                </div>
                {activeDetailMedicine.inStock ? (
                  <span className="text-emerald-700 font-semibold bg-emerald-100 px-2 py-0.5 rounded text-[10px]">
                    In Stock ({activeDetailMedicine.stockCount} units)
                  </span>
                ) : (
                  <span className="text-slate-600 font-semibold bg-slate-200 px-2 py-0.5 rounded text-[10px]">
                    Out of Stock
                  </span>
                )}
              </div>
            </div>

            <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 block">Price</span>
                <span className="text-lg font-extrabold text-[#071A3D] font-mono tabular-nums">
                  ₦{activeDetailMedicine.priceNGN.toLocaleString()}
                </span>
              </div>
              {activeDetailMedicine.inStock ? (
                <button
                  onClick={() => {
                    addToCart(activeDetailMedicine, 1);
                    setActiveDetailMedicine(null);
                    setIsCartOpen(true);
                  }}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-lg transition-colors flex items-center gap-2 shadow-sm"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart & Checkout</span>
                </button>
              ) : (
                <button
                  disabled
                  className="px-4 py-2.5 text-xs font-semibold text-slate-400 bg-slate-200 rounded-lg cursor-not-allowed"
                >
                  Currently Unavailable
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
