import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, X, Eye } from 'lucide-react';

interface FileUploadZoneProps {
  label: string;
  description?: string;
  acceptedTypes?: string[];
  maxSizeMB?: number;
  required?: boolean;
  onFileSelected?: (fileData: { name: string; size: string; type: string }) => void;
  initialFileName?: string;
}

export const FileUploadZone: React.FC<FileUploadZoneProps> = ({
  label,
  description = 'PDF, JPG, or PNG up to 10MB',
  acceptedTypes = ['.pdf', '.jpg', '.jpeg', '.png'],
  maxSizeMB = 10,
  required = false,
  onFileSelected,
  initialFileName,
}) => {
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: string; status: 'uploaded' | 'ready' } | null>(
    initialFileName ? { name: initialFileName, size: '1.8 MB', status: 'uploaded' } : null
  );
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processFile(file);
  };

  const processFile = (file: File) => {
    setError(null);
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File size exceeds maximum permitted limit (${maxSizeMB}MB)`);
      return;
    }
    const sizeFormatted = (file.size / (1024 * 1024)).toFixed(1) + ' MB';
    const fileData = {
      name: file.name,
      size: sizeFormatted,
      status: 'uploaded' as const,
    };
    setSelectedFile(fileData);
    if (onFileSelected) {
      onFileSelected({ name: file.name, size: sizeFormatted, type: file.type });
    }
  };

  const removeFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFile(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-[#071A3D]">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        <span className="text-[11px] text-slate-500">{description}</span>
      </div>

      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) processFile(file);
        }}
        className={`relative border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
          isDragging
            ? 'border-[#0B63F6] bg-blue-50/50'
            : selectedFile
            ? 'border-emerald-300 bg-emerald-50/20'
            : 'border-slate-300 hover:border-slate-400 bg-slate-50/50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={acceptedTypes.join(',')}
          onChange={handleFileChange}
          className="hidden"
        />

        {selectedFile ? (
          <div className="flex items-center justify-between gap-3 text-left">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 truncate max-w-xs">{selectedFile.name}</p>
                <p className="text-[11px] text-slate-500">{selectedFile.size} · Uploaded</p>
              </div>
            </div>
            <button
              type="button"
              onClick={removeFile}
              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
              title="Remove file"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="py-2 flex flex-col items-center justify-center">
            <UploadCloud className="w-7 h-7 text-slate-400 mb-1.5" />
            <p className="text-xs font-medium text-slate-700">
              <span className="text-[#0B63F6] font-semibold">Click to upload</span> or drag and drop document
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Secure client upload container. Simulated backend verification.
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-1.5 text-xs text-red-600 mt-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
