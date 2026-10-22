import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  FileCheck,
  ShieldCheck,
  Thermometer,
  AlertCircle,
  Save
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { applicationService } from '../../services/apiAdapters';
import { FileUploadZone } from '../../components/common/FileUploadZone';

export const PharmacyRegistrationFlow: React.FC = () => {
  const { setActivePage, setTrackingAppRef, showToast } = useApp();

  const [step, setStep] = useState(1);
  const totalSteps = 6;

  // Form State
  const [formData, setFormData] = useState({
    // Step 1: Account
    contactName: '',
    email: '',
    password: '',
    phone: '',
    // Step 2: Pharmacist Credentials
    superintendentName: '',
    councilRegNo: '',
    yearOfLicensure: '2016',
    fellowshipMPSN: false,
    // Step 3: Pharmacy Details
    pharmacyName: '',
    cacRegNo: '',
    premiseLicenseNo: '',
    refrigerationBackup: 'Dual Solar Inverter + Generator System',
    hasColdStorage: true,
    // Step 4: Address
    address: '',
    city: 'Lagos',
    state: 'Lagos State',
    country: 'Nigeria',
    operatingHours: '08:00 AM - 10:00 PM',
    // Step 5: Documents
    documents: [
      { name: 'PCN / National Premise License', status: 'uploaded' },
      { name: 'Superintendent Pharmacist Practising License', status: 'uploaded' },
      { name: 'CAC Certificate of Incorporation', status: 'uploaded' },
      { name: 'Cold-Chain Storage Evidence', status: 'uploaded' },
    ],
    // Step 6: Consent
    consentAccepted: false,
  });

  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleNext = () => {
    setError(null);
    if (step === 1) {
      if (!formData.contactName || !formData.email || !formData.phone) {
        setError('Please fill in all primary account fields.');
        return;
      }
    } else if (step === 2) {
      if (!formData.superintendentName || !formData.councilRegNo) {
        setError('Superintendent Pharmacist credentials are required for clinical accreditation.');
        return;
      }
    } else if (step === 3) {
      if (!formData.pharmacyName || !formData.premiseLicenseNo) {
        setError('Pharmacy premise licensing details are mandatory.');
        return;
      }
    } else if (step === 4) {
      if (!formData.address) {
        setError('Physical dispensary address is required for geo-dispatch mapping.');
        return;
      }
    }
    setStep(prev => Math.min(prev + 1, totalSteps));
  };

  const handleBack = () => {
    setError(null);
    setStep(prev => Math.max(prev - 1, 1));
  };

  const handleSaveDraft = () => {
    showToast('Draft Saved', 'Your application draft has been stored locally.', 'info');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.consentAccepted) {
      setError('You must accept the OSBRONT Clinical Standards & Pharmacovigilance agreement.');
      return;
    }

    setIsSubmitting(true);
    try {
      const app = await applicationService.submitApplication({
        applicantType: 'pharmacy',
        applicantName: formData.pharmacyName,
        contactEmail: formData.email,
        contactPhone: formData.phone,
        formData,
        documents: formData.documents,
      });

      setSubmittedRef(app.referenceNumber);
      setTrackingAppRef(app.referenceNumber);
      showToast('Application Submitted', `Reference: ${app.referenceNumber}`, 'success');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <div>
          <span className="text-xs font-bold text-[#0B63F6] uppercase tracking-wider">Accreditation Application Logged</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#071A3D] mt-1">
            Application Under Review
          </h1>
          <p className="text-xs text-slate-500 mt-2">
            Reference Identifier: <strong className="font-mono text-slate-800 font-bold text-sm">{submittedRef}</strong>
          </p>
        </div>

        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs text-slate-600 space-y-2">
          <p>
            <strong>Next Review Steps:</strong> The OSBRONT Clinical Compliance desk will verify your premise license against the national registry and perform a remote inspection of your cold-chain logs within 48 hours.
          </p>
          <p className="text-[11px] text-slate-400">
            Note: This is a simulated prototype submission. You can track this reference number in the Application Tracker.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => setActivePage('track-application')}
            className="w-full sm:w-auto px-6 py-2.5 text-xs font-bold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-xl transition-colors"
          >
            Track Application Status
          </button>
          <button
            onClick={() => setActivePage('pharmacy-portal')}
            className="w-full sm:w-auto px-5 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50"
          >
            Preview Dispensary Console
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Title & Progress Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-[#0B63F6] uppercase tracking-wider">Partner Onboarding</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#071A3D] tracking-tight mt-0.5">
              Pharmacy Accreditation
            </h1>
          </div>
          <button
            type="button"
            onClick={handleSaveDraft}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Draft</span>
          </button>
        </div>

        {/* Progress Bar & Steps Indicator */}
        <div>
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold mb-2">
            <span>Step {step} of {totalSteps}: {
              step === 1 ? 'Primary Account' :
              step === 2 ? 'Superintendent Pharmacist' :
              step === 3 ? 'Premises & Licensing' :
              step === 4 ? 'Location & Operating Hours' :
              step === 5 ? 'Document Verification' :
              'Review & Consent'
            }</span>
            <span className="font-mono">{Math.round((step / totalSteps) * 100)}%</span>
          </div>
          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
            <div
              className="bg-[#0B63F6] h-full transition-all duration-300 rounded-full"
              style={{ width: `${(step / totalSteps) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-600">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Multi-step Form Container */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
        
        {/* Step 1: Account Details */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-[#071A3D]">Dispensary Primary Administrator Account</h2>
            <p className="text-xs text-slate-500">Provide the contact credentials for account administration.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Administrator Contact Name *</label>
                <input
                  type="text"
                  value={formData.contactName}
                  onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                  placeholder="e.g. Pharm. Chinedu Ezeh"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Official Dispensary Email *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. dispensary@apexcare.ng"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Direct Phone Number *</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="e.g. +234 803 555 0192"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Account Password *</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Create secure portal password"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Pharmacist Licensing */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-[#071A3D]">Superintendent Pharmacist Clinical Credentials</h2>
            <p className="text-xs text-slate-500">Every accredited dispensary must have a licensed superintendent pharmacist of record.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Legal Name of Superintendent Pharmacist *</label>
                <input
                  type="text"
                  value={formData.superintendentName}
                  onChange={(e) => setFormData({ ...formData, superintendentName: e.target.value })}
                  placeholder="e.g. Pharm. Chinedu Ezeh, B.Pharm, MPSN"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Council Registration Number *</label>
                <input
                  type="text"
                  value={formData.councilRegNo}
                  onChange={(e) => setFormData({ ...formData, councilRegNo: e.target.value })}
                  placeholder="e.g. PCN/REG/44120 or GPC/REG/09214"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Year of Licensure</label>
                <input
                  type="text"
                  value={formData.yearOfLicensure}
                  onChange={(e) => setFormData({ ...formData, yearOfLicensure: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Premises & Licensing */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-[#071A3D]">Dispensary Premise Details & Storage Systems</h2>
            <p className="text-xs text-slate-500">Operating license and pharmaceutical cold-chain infrastructure.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Pharmacy Registered Business Name *</label>
                <input
                  type="text"
                  value={formData.pharmacyName}
                  onChange={(e) => setFormData({ ...formData, pharmacyName: e.target.value })}
                  placeholder="e.g. Apex Care Pharmacy & Dispensary Ltd"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Premise License Number *</label>
                <input
                  type="text"
                  value={formData.premiseLicenseNo}
                  onChange={(e) => setFormData({ ...formData, premiseLicenseNo: e.target.value })}
                  placeholder="e.g. PCN-DISP-2024-88912"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Corporate Registration (CAC / Registrar)</label>
                <input
                  type="text"
                  value={formData.cacRegNo}
                  onChange={(e) => setFormData({ ...formData, cacRegNo: e.target.value })}
                  placeholder="e.g. RC-1489201"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Refrigeration Power Backup System</label>
                <select
                  value={formData.refrigerationBackup}
                  onChange={(e) => setFormData({ ...formData, refrigerationBackup: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                >
                  <option value="Dual Solar Inverter + Generator System">Dual Solar Inverter + Generator System</option>
                  <option value="Dedicated Generator with ATS">Dedicated Generator with ATS</option>
                  <option value="Solar Battery Storage (24hr)">Solar Battery Storage (24hr)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Location & Operating Hours */}
        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-[#071A3D]">Physical Dispensary Location</h2>
            <p className="text-xs text-slate-500">Accurate location is essential for patient proximity dispatch.</p>

            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Street Address *</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="e.g. 14 Admiralty Way, Lekki Phase 1"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                  <select
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                  >
                    <option value="Lagos">Lagos</option>
                    <option value="Accra">Accra</option>
                    <option value="Nairobi">Nairobi</option>
                    <option value="Kigali">Kigali</option>
                    <option value="Abuja">Abuja</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">State / Province</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Country</label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Daily Operating Hours</label>
                <input
                  type="text"
                  value={formData.operatingHours}
                  onChange={(e) => setFormData({ ...formData, operatingHours: e.target.value })}
                  placeholder="e.g. 07:00 AM - 11:00 PM (or 24 Hours Open)"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Document Uploads */}
        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-[#071A3D]">Upload Professional Credentials & Premise Licenses</h2>
            <p className="text-xs text-slate-500">Clear scans or digital PDFs required for regulatory audit.</p>

            <div className="space-y-3 pt-2">
              <FileUploadZone
                label="1. PCN / National Pharmacy Premise License"
                description="Current year stamped premise certificate"
                required={true}
                initialFileName="PCN_Premise_License_2026.pdf"
              />
              <FileUploadZone
                label="2. Superintendent Pharmacist Annual Practising License"
                description="Personal retention certificate"
                required={true}
                initialFileName="Pharm_Ezeh_Practising_2026.pdf"
              />
              <FileUploadZone
                label="3. CAC Certificate of Incorporation"
                description="Registered business entity document"
                required={true}
                initialFileName="CAC_ApexCare_Incorporation.pdf"
              />
              <FileUploadZone
                label="4. Cold-Chain Log Evidence & Calibration Slip"
                description="Logbook or digital sensor export showing 2°C - 8°C"
                required={true}
                initialFileName="ColdChain_Log_Calibration_Oct2026.pdf"
              />
            </div>
          </div>
        )}

        {/* Step 6: Review & Consent */}
        {step === 6 && (
          <div className="space-y-5">
            <h2 className="text-sm font-bold text-[#071A3D]">Review Application & Clinical Consent</h2>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2 text-slate-700">
              <div className="flex justify-between border-b border-slate-200 pb-1.5">
                <span className="text-slate-500">Dispensary:</span>
                <span className="font-bold text-[#071A3D]">{formData.pharmacyName || 'Apex Care Pharmacy'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-1.5">
                <span className="text-slate-500">Superintendent:</span>
                <span className="font-semibold">{formData.superintendentName || 'Pharm. Chinedu Ezeh'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-1.5">
                <span className="text-slate-500">Council License:</span>
                <span className="font-mono">{formData.premiseLicenseNo || 'PCN-DISP-2024-88912'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-1.5">
                <span className="text-slate-500">Location:</span>
                <span>{formData.address || '14 Admiralty Way, Lekki'}, {formData.city}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Cold-Chain Protocol:</span>
                <span className="text-[#0B63F6] font-semibold">2°C–8°C Verified</span>
              </div>
            </div>

            <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-xl space-y-2">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={formData.consentAccepted}
                  onChange={(e) => setFormData({ ...formData, consentAccepted: e.target.checked })}
                  className="mt-0.5 rounded border-slate-300 text-[#0B63F6] focus:ring-[#0B63F6]"
                />
                <span className="leading-relaxed">
                  I affirm as the Superintendent Pharmacist that our facility operates in strict adherence to national pharmaceutical standards. We agree to dispense prescription-only medications exclusively against valid prescriptions, maintain continuous cold-chain compliance, and permit OSBRONT clinical audits.
                </span>
              </label>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          ) : (
            <div></div>
          )}

          {step < totalSteps ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-5 py-2.5 text-xs font-bold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <span>Continue to Step {step + 1}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting || !formData.consentAccepted}
              className="px-6 py-2.5 text-xs font-bold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-lg transition-colors flex items-center gap-2 shadow-sm disabled:opacity-50"
            >
              {isSubmitting ? <span>Transmitting Application...</span> : <span>Submit for Accreditation</span>}
            </button>
          )}
        </div>

      </div>

    </div>
  );
};
