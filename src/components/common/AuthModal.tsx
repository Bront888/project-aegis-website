import React, { useState } from 'react';
import { X, Eye, EyeOff, ShieldCheck, ArrowRight, UserCheck, Stethoscope, Bike } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

export const AuthModal: React.FC = () => {
  const {
    authModalOpen,
    setAuthModalOpen,
    authModalRole,
    setAuthModalRole,
    authModalMode,
    setAuthModalMode,
    switchRole,
    setActivePage,
    showToast,
  } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [consentGiven, setConsentGiven] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [forgotPasswordStep, setForgotPasswordStep] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  if (!authModalOpen) return null;

  const handleRoleChange = (role: UserRole) => {
    setAuthModalRole(role);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !email.includes('@')) {
      setError('Please provide a valid email address.');
      return;
    }

    if (forgotPasswordStep) {
      setForgotSent(true);
      return;
    }

    if (!password || password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    if (authModalMode === 'register') {
      if (!fullName) {
        setError('Please enter your full name.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (!consentGiven) {
        setError('You must accept the OSBRONT Clinical Privacy & Safety standards to proceed.');
        return;
      }
    }

    setIsLoading(true);

    // Simulate authentication processing
    setTimeout(async () => {
      setIsLoading(false);
      setAuthModalOpen(false);
      await switchRole(authModalRole, fullName, email);
    }, 400);
  };

  const handlePartnerFullRegister = (role: 'pharmacy' | 'courier') => {
    setAuthModalOpen(false);
    if (role === 'pharmacy') {
      setActivePage('pharmacy-register');
    } else {
      setActivePage('courier-register');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071A3D]/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Header */}
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-extrabold tracking-tight text-[#071A3D] text-lg">OSBRONT</span>
            <span className="text-xs text-slate-500 font-medium">· Healthcare Portal</span>
          </div>
          <button
            onClick={() => setAuthModalOpen(false)}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {/* Role Selector Tabs */}
          <div className="mb-5">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Select User Role</p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleRoleChange('patient')}
                className={`py-2 px-2 text-xs font-semibold rounded-lg border text-center transition-all ${
                  authModalRole === 'patient'
                    ? 'border-[#0B63F6] bg-blue-50 text-[#0B63F6]'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                Patient
              </button>
              <button
                type="button"
                onClick={() => handleRoleChange('pharmacy')}
                className={`py-2 px-2 text-xs font-semibold rounded-lg border text-center transition-all ${
                  authModalRole === 'pharmacy'
                    ? 'border-[#0B63F6] bg-blue-50 text-[#0B63F6]'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                Pharmacy
              </button>
              <button
                type="button"
                onClick={() => handleRoleChange('courier')}
                className={`py-2 px-2 text-xs font-semibold rounded-lg border text-center transition-all ${
                  authModalRole === 'courier'
                    ? 'border-[#0B63F6] bg-blue-50 text-[#0B63F6]'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                Courier
              </button>
            </div>
          </div>

          {/* Partner Onboarding Notice */}
          {(authModalRole === 'pharmacy' || authModalRole === 'courier') && authModalMode === 'register' && (
            <div className="mb-5 p-3.5 bg-blue-50 border border-blue-200 rounded-xl">
              <p className="text-xs font-semibold text-[#071A3D]">Accredited Partner Onboarding Required</p>
              <p className="text-[11px] text-slate-600 mt-1">
                {authModalRole === 'pharmacy'
                  ? 'Pharmacies require superintendent license verification, premise validation, and cold-chain compliance review.'
                  : 'Couriers require valid rider documentation, vehicle roadworthiness, and cold-chain temperature handling SOP.'}
              </p>
              <button
                type="button"
                onClick={() => handlePartnerFullRegister(authModalRole)}
                className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#0B63F6] hover:underline"
              >
                <span>Launch Full Accreditation Form</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {forgotPasswordStep ? (
            <div className="space-y-4">
              <div className="text-center">
                <h3 className="text-base font-bold text-[#071A3D]">Reset Password</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Enter your registered email address to receive recovery verification instructions.
                </p>
              </div>

              {forgotSent ? (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                  <p className="text-xs font-semibold text-emerald-800">Password reset link simulated</p>
                  <p className="text-[11px] text-emerald-700 mt-1">
                    An email has been dispatched to <strong>{email}</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotPasswordStep(false);
                      setForgotSent(false);
                    }}
                    className="mt-3 text-xs font-semibold text-[#0B63F6] hover:underline"
                  >
                    Return to Login
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. adaora@example.com"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 text-xs font-semibold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-lg transition-colors"
                  >
                    Send Recovery Email
                  </button>
                  <button
                    type="button"
                    onClick={() => setForgotPasswordStep(false)}
                    className="w-full text-center text-xs text-slate-500 hover:text-slate-800"
                  >
                    Cancel
                  </button>
                </form>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-base font-bold text-[#071A3D]">
                  {authModalMode === 'login' ? 'Sign In to Account' : 'Create Patient Account'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalMode(authModalMode === 'login' ? 'register' : 'login');
                    setError(null);
                  }}
                  className="text-xs text-[#0B63F6] font-semibold hover:underline"
                >
                  {authModalMode === 'login' ? 'Need an account?' : 'Already have an account?'}
                </button>
              </div>

              {error && (
                <div className="p-2.5 bg-red-50 border border-red-200 text-xs text-red-600 rounded-lg">
                  {error}
                </div>
              )}

              {authModalMode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Legal Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Adaora Okonkwo"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. adaora@example.com"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">Password</label>
                  {authModalMode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setForgotPasswordStep(true)}
                      className="text-[11px] text-slate-500 hover:text-[#0B63F6]"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter account password"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6] pr-9"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {authModalMode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm Password</label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                    required
                  />
                </div>
              )}

              {authModalMode === 'register' && (
                <div className="pt-1">
                  <label className="flex items-start gap-2 cursor-pointer text-slate-600 text-[11px]">
                    <input
                      type="checkbox"
                      checked={consentGiven}
                      onChange={(e) => setConsentGiven(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-[#0B63F6] focus:ring-[#0B63F6]"
                    />
                    <span>
                      I consent to OSBRONT storing my delivery details and prescription verifications in compliance with regional healthcare data protocols.
                    </span>
                  </label>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isLoading ? (
                  <span>Authenticating...</span>
                ) : (
                  <>
                    <span>{authModalMode === 'login' ? `Sign In as ${authModalRole.toUpperCase()}` : 'Create Account'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Quick Demo Pre-Fill Helper */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Prototype Demo Quick Fill:</span>
            <button
              type="button"
              onClick={() => {
                setEmail(`${authModalRole}@osbront.africa`);
                setPassword('password123');
                setFullName(authModalRole === 'patient' ? 'Adaora Okonkwo' : authModalRole === 'pharmacy' ? 'Pharm. Chinedu Ezeh' : 'Ibrahim Babatunde');
                setConfirmPassword('password123');
                setConsentGiven(true);
              }}
              className="text-[#0B63F6] font-semibold hover:underline"
            >
              Fill Sample {authModalRole.toUpperCase()}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
