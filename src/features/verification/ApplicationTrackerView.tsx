import React, { useState, useEffect } from 'react';
import {
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  FileText,
  UploadCloud,
  Building2,
  Bike,
  ShieldCheck,
  Info
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PartnerApplication, ApplicationStatus } from '../../types';
import { applicationService } from '../../services/apiAdapters';
import { FileUploadZone } from '../../components/common/FileUploadZone';

export const ApplicationTrackerView: React.FC = () => {
  const { trackingAppRef, setTrackingAppRef, showToast } = useApp();

  const [inputRef, setInputRef] = useState(trackingAppRef || 'OSB-PH-2026-8492');
  const [application, setApplication] = useState<PartnerApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [reuploadDocId, setReuploadDocId] = useState<string | null>(null);

  useEffect(() => {
    if (trackingAppRef) {
      loadApp(trackingAppRef);
    } else {
      loadApp('OSB-PH-2026-8492');
    }
  }, [trackingAppRef]);

  const loadApp = async (ref: string) => {
    setLoading(true);
    try {
      const found = await applicationService.getApplicationByReference(ref);
      setApplication(found);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputRef.trim()) return;
    setTrackingAppRef(inputRef.trim());
    loadApp(inputRef.trim());
  };

  const getStatusBadge = (status: ApplicationStatus) => {
    switch (status) {
      case 'approved':
        return <span className="bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded text-xs">Accredited & Approved</span>;
      case 'under_review':
        return <span className="bg-blue-100 text-[#0B63F6] font-bold px-2.5 py-0.5 rounded text-xs">Under Clinical Audit</span>;
      case 'action_required':
        return <span className="bg-amber-100 text-amber-800 font-bold px-2.5 py-0.5 rounded text-xs">Action Required</span>;
      case 'rejected':
        return <span className="bg-red-100 text-red-800 font-bold px-2.5 py-0.5 rounded text-xs">Application Rejected</span>;
      default:
        return <span className="bg-slate-200 text-slate-700 font-bold px-2.5 py-0.5 rounded text-xs capitalize">{status}</span>;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header and Lookup */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#071A3D] tracking-tight">
              Partner Application & Accreditation Status
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Track regulatory compliance reviews for community pharmacies and medical dispatch riders.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-100 py-1.5 px-3 rounded-lg border border-slate-200">
            <span>Prototype Compliance Desk</span>
          </div>
        </div>

        {/* Search input */}
        <form onSubmit={handleSearch} className="flex gap-2 max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={inputRef}
              onChange={(e) => setInputRef(e.target.value)}
              placeholder="e.g. OSB-PH-2026-8492 or OSB-CR-2026-3104"
              className="w-full pl-10 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6] font-mono"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-bold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-lg transition-colors"
          >
            Lookup
          </button>
        </form>

        {/* Demo Quick Samples */}
        <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
          <span>Test Sample Applications:</span>
          <button
            type="button"
            onClick={() => {
              setInputRef('OSB-PH-2026-8492');
              loadApp('OSB-PH-2026-8492');
            }}
            className="text-[#0B63F6] font-mono hover:underline bg-blue-50 px-2 py-0.5 rounded border border-blue-200"
          >
            OSB-PH-2026-8492 (Pharmacy - Under Review)
          </button>
          <button
            type="button"
            onClick={() => {
              setInputRef('OSB-CR-2026-3104');
              loadApp('OSB-CR-2026-3104');
            }}
            className="text-amber-700 font-mono hover:underline bg-amber-50 px-2 py-0.5 rounded border border-amber-200"
          >
            OSB-CR-2026-3104 (Courier - Action Required)
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-xs text-slate-400">Querying compliance registry...</div>
      ) : !application ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <FileText className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">Application Reference Not Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
            Verify the application reference identifier or select one of the sample test records above.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* Overview Card */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-base sm:text-lg font-bold text-[#071A3D]">{application.referenceNumber}</span>
                  {getStatusBadge(application.status)}
                </div>
                <p className="text-xs text-slate-500">
                  Applicant: <strong className="text-slate-800 font-semibold">{application.applicantName}</strong> ({application.applicantType === 'pharmacy' ? 'Dispensary' : 'Medical Courier'})
                </p>
              </div>

              <div className="text-xs text-slate-500 text-left sm:text-right space-y-0.5">
                <p>Submitted: {new Date(application.submittedAt).toLocaleDateString()}</p>
                <p className="text-[11px] text-slate-400">Audit Desk: West African Clinical Compliance</p>
              </div>
            </div>

            {/* Reviewer Feedback Callout */}
            {application.reviewerFeedback && (
              <div className={`p-4 rounded-xl border text-xs leading-relaxed ${
                application.status === 'action_required'
                  ? 'bg-amber-50 border-amber-200 text-amber-950'
                  : 'bg-blue-50 border-blue-200 text-[#071A3D]'
              }`}>
                <div className="flex items-center gap-2 font-bold mb-1">
                  {application.status === 'action_required' ? (
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  ) : (
                    <ShieldCheck className="w-4 h-4 text-[#0B63F6] shrink-0" />
                  )}
                  <span>Official Compliance Officer Review</span>
                </div>
                <p>{application.reviewerFeedback}</p>
                {application.requiredAction && (
                  <p className="font-bold mt-2 text-amber-900">
                    Mandatory Action: {application.requiredAction}
                  </p>
                )}
              </div>
            )}

            {/* Documents Verification List */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Submitted Documentation & Audit Checklist
              </h3>

              <div className="space-y-2.5">
                {application.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="font-bold text-slate-800 truncate">{doc.name}</span>
                        {doc.status === 'verified' && (
                          <span className="text-[10px] text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded font-semibold">
                            Verified
                          </span>
                        )}
                        {doc.status === 'pending' && (
                          <span className="text-[10px] text-blue-700 bg-blue-100 px-2 py-0.5 rounded font-semibold">
                            In Review
                          </span>
                        )}
                        {doc.status === 'rejected' && (
                          <span className="text-[10px] text-red-700 bg-red-100 px-2 py-0.5 rounded font-semibold">
                            Rejected / Expired
                          </span>
                        )}
                      </div>
                      {doc.notes && (
                        <p className="text-[11px] text-red-600 mt-1 pl-6">
                          {doc.notes}
                        </p>
                      )}
                    </div>

                    {/* Re-upload affordance if rejected */}
                    {doc.status === 'rejected' && (
                      <button
                        onClick={() => setReuploadDocId(doc.id)}
                        className="px-3 py-1.5 text-xs font-bold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-lg transition-colors self-start sm:self-auto shrink-0"
                      >
                        Re-upload Document
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Re-upload modal form */}
              {reuploadDocId && (
                <div className="p-4 bg-slate-100 rounded-xl border border-slate-300 space-y-3">
                  <FileUploadZone
                    label="Upload Corrected Document"
                    description="Upload renewed document to resume review"
                    required={true}
                    onFileSelected={(file) => {
                      showToast('Document Uploaded', `${file.name} sent to audit queue.`, 'success');
                      setReuploadDocId(null);
                    }}
                  />
                  <button
                    onClick={() => setReuploadDocId(null)}
                    className="text-xs text-slate-500 hover:text-slate-800"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {/* Application Data Snapshot */}
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Applicant Details</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                {Object.entries(application.formData).map(([k, v]) => {
                  if (typeof v === 'object' || Array.isArray(v)) return null;
                  return (
                    <div key={k} className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block truncate">
                        {k.replace(/([A-Z])/g, ' $1')}
                      </span>
                      <span className="font-semibold text-slate-800 truncate block mt-0.5">
                        {String(v)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
