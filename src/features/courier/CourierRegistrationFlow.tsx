import React, { useState } from 'react';
import {
  Bike,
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

export const CourierRegistrationFlow: React.FC = () => {
  const { setActivePage, setTrackingAppRef, showToast } = useApp();

  const [step, setStep] = useState(1);
  const totalSteps = 5;

  const [formData, setFormData] = useState({
    // Step 1: Personal
    fullName: '',
    email: '',
    phone: '',
    city: 'Lagos',
    // Step 2: National ID
    idType: 'National ID (NIN)',
    idNumber: '',
    dateOfBirth: '1995-06-12',
    // Step 3: Vehicle
    vehicleType: 'Motorcycle',
    plateNumber: '',
    vehicleModel: 'Honda Ace 125',
    hasColdStorageBox: true,
    // Step 4: Documents
    documents: [
      { name: 'Driver’s License (Class A)', status: 'uploaded' },
      { name: 'National ID Document', status: 'uploaded' },
      { name: 'Vehicle Roadworthiness Certificate', status: 'uploaded' },
    ],
    // Step 5: Consent
    consentAccepted: false,
  });

  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleNext = () => {
    setError(null);
    if (step === 1) {
      if (!formData.fullName || !formData.email || !formData.phone) {
        setError('Please provide your full legal name, email, and phone.');
        return;
      }
    } else if (step === 2) {
      if (!formData.idNumber) {
        setError('National ID identifier is required for courier verification.');
        return;
      }
    } else if (step === 3) {
      if (!formData.plateNumber) {
        setError('Vehicle registration plate number is required.');
        return;
      }
    }
    setStep(prev => Math.min(prev + 1, totalSteps));
  };

  const handleBack = () => {
    setError(null);
    setStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.consentAccepted) {
      setError('You must accept the OSBRONT Medical Dispatch & Temperature Protocol.');
      return;
    }

    setIsSubmitting(true);
    try {
      const app = await applicationService.submitApplication({
        applicantType: 'courier',
        applicantName: formData.fullName,
        contactEmail: formData.email,
        contactPhone: formData.phone,
        formData,
        documents: formData.documents,
      });

      setSubmittedRef(app.referenceNumber);
      setTrackingAppRef(app.referenceNumber);
      showToast('Courier Application Submitted', `Reference: ${app.referenceNumber}`, 'success');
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
          <span className="text-xs font-bold text-[#0B63F6] uppercase tracking-wider">Courier Application Received</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#071A3D] mt-1">
            Verification In Progress
          </h1>
          <p className="text-xs text-slate-500 mt-2">
            Reference Tracking Number: <strong className="font-mono text-slate-800 font-bold text-sm">{submittedRef}</strong>
          </p>
        </div>

        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs text-slate-600 space-y-2">
          <p>
            <strong>Next Steps:</strong> We will cross-reference your driver’s license and roadworthiness credentials. Once certified, you will receive your insulated smart medical carrier and mobile dispatch credentials.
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
            onClick={() => setActivePage('courier-portal')}
            className="w-full sm:w-auto px-5 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50"
          >
            Preview Courier Console
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Title & Progress Header */}
      <div className="space-y-4">
        <div>
          <span className="text-xs font-bold text-[#0B63F6] uppercase tracking-wider">Courier Network</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#071A3D] tracking-tight mt-0.5">
            Medical Courier Accreditation
          </h1>
        </div>

        {/* Progress Bar */}
        <div>
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold mb-2">
            <span>Step {step} of {totalSteps}: {
              step === 1 ? 'Personal Information' :
              step === 2 ? 'Identity Verification' :
              step === 3 ? 'Vehicle & Dispatch Method' :
              step === 4 ? 'Document Uploads' :
              'Review & Medical Dispatch Consent'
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

      {/* Form Card */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
        
        {/* Step 1: Personal Details */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-[#071A3D]">Rider Personal Information</h2>
            <p className="text-xs text-slate-500">Provide legal identification and direct contact details.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Legal Name *</label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="e.g. Ibrahim Babatunde"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. ibrahim@courier.ng"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Phone Number *</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="e.g. +234 812 889 0014"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Operating Metro Hub</label>
                <select
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                >
                  <option value="Lagos">Lagos</option>
                  <option value="Accra">Accra</option>
                  <option value="Nairobi">Nairobi</option>
                  <option value="Kigali">Kigali</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: National ID */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-[#071A3D]">National Identity Verification</h2>
            <p className="text-xs text-slate-500">Government-issued identity details to comply with clinical transport standards.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ID Document Type</label>
                <select
                  value={formData.idType}
                  onChange={(e) => setFormData({ ...formData, idType: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                >
                  <option value="National ID (NIN)">National ID (NIN) - Nigeria</option>
                  <option value="Ghana Card">Ghana Card - Ghana</option>
                  <option value="National ID (Huduma)">National ID - Kenya</option>
                  <option value="National ID">National ID - Rwanda</option>
                  <option value="International Passport">International Passport</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ID Document Number *</label>
                <input
                  type="text"
                  value={formData.idNumber}
                  onChange={(e) => setFormData({ ...formData, idNumber: e.target.value })}
                  placeholder="e.g. 74819028471"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Vehicle & Delivery Method */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-[#071A3D]">Vehicle Details & Dispatch Method</h2>
            <p className="text-xs text-slate-500">Your vehicle must be roadworthy and suited for secure medical box attachment.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Vehicle Classification</label>
                <select
                  value={formData.vehicleType}
                  onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                >
                  <option value="Motorcycle">Motorcycle (2-Wheel)</option>
                  <option value="Electric Scooter">Electric Scooter</option>
                  <option value="Van">Van / Dedicated Transit Vehicle</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Vehicle Registration Plate *</label>
                <input
                  type="text"
                  value={formData.plateNumber}
                  onChange={(e) => setFormData({ ...formData, plateNumber: e.target.value })}
                  placeholder="e.g. LSR-442-AA"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Make & Model</label>
                <input
                  type="text"
                  value={formData.vehicleModel}
                  onChange={(e) => setFormData({ ...formData, vehicleModel: e.target.value })}
                  placeholder="e.g. Honda Ace 125 / TVS HLX 150"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Documents Upload */}
        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-[#071A3D]">Upload Verification Credentials</h2>
            <p className="text-xs text-slate-500">Attach clear photos or PDF copies of your licenses.</p>

            <div className="space-y-3 pt-2">
              <FileUploadZone
                label="1. Valid Driver's License (Class A / Motorcycle)"
                description="Front and back scan with clear expiration date"
                required={true}
                initialFileName="Drivers_License_Babatunde.jpg"
              />
              <FileUploadZone
                label="2. National Identity Slip / Card"
                description="Official government identity verification"
                required={true}
                initialFileName="NIN_Slip_Babatunde.pdf"
              />
              <FileUploadZone
                label="3. Vehicle Roadworthiness / Inspection Slip"
                description="Valid annual vehicle roadworthiness test"
                required={true}
                initialFileName="Roadworthiness_Certificate_2026.pdf"
              />
            </div>
          </div>
        )}

        {/* Step 5: Review & Consent */}
        {step === 5 && (
          <div className="space-y-5">
            <h2 className="text-sm font-bold text-[#071A3D]">Review & Medical Dispatch Code of Conduct</h2>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2 text-slate-700">
              <div className="flex justify-between border-b border-slate-200 pb-1.5">
                <span className="text-slate-500">Applicant:</span>
                <span className="font-bold text-[#071A3D]">{formData.fullName || 'Ibrahim Babatunde'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-1.5">
                <span className="text-slate-500">Vehicle:</span>
                <span>{formData.vehicleType} ({formData.plateNumber || 'LSR-442-AA'})</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-1.5">
                <span className="text-slate-500">Metro Hub:</span>
                <span>{formData.city}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Cold-Chain Box:</span>
                <span className="text-[#0B63F6] font-semibold">OSBRONT Insulated Sensor Carrier Assigned Upon Approval</span>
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
                  I agree to adhere strictly to the OSBRONT Medical Dispatch Code of Conduct. I will never open sealed medication packages, will preserve active cold-chain temperatures (2°C–8°C), and will only complete delivery upon OTP verification by the patient.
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
              {isSubmitting ? <span>Transmitting Application...</span> : <span>Submit Courier Application</span>}
            </button>
          )}
        </div>

      </div>

    </div>
  );
};
