import React, { useState } from 'react';
import { ShoppingBag, Menu, X, ArrowRight, UserCheck, ShieldCheck, Building2, Bike, LayoutDashboard } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const Header: React.FC = () => {
  const {
    activePage,
    setActivePage,
    currentUser,
    logout,
    cartCount,
    setIsCartOpen,
    setAuthModalOpen,
    setAuthModalRole,
    setAuthModalMode,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (page: any) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  const openAuth = (role: 'patient' | 'pharmacy' | 'courier', mode: 'login' | 'register') => {
    setAuthModalRole(role);
    setAuthModalMode(mode);
    setAuthModalOpen(true);
    setMobileMenuOpen(false);
  };

  const getRoleBadgeStyle = (role?: string) => {
    switch (role) {
      case 'patient':
        return 'bg-blue-50 text-[#0B63F6] border-blue-200 hover:bg-blue-100';
      case 'pharmacy':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100';
      case 'courier':
        return 'bg-cyan-50 text-cyan-800 border-cyan-200 hover:bg-cyan-100';
      case 'admin':
        return 'bg-purple-50 text-purple-800 border-purple-200 hover:bg-purple-100';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200';
    }
  };

  const getRoleIcon = (role?: string) => {
    switch (role) {
      case 'patient':
        return <UserCheck className="w-3.5 h-3.5 text-[#0B63F6]" />;
      case 'pharmacy':
        return <Building2 className="w-3.5 h-3.5 text-indigo-600" />;
      case 'courier':
        return <Bike className="w-3.5 h-3.5 text-cyan-700" />;
      default:
        return <LayoutDashboard className="w-3.5 h-3.5 text-slate-600" />;
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Strictly compliant 3-zone one-row layout */}
        <div className="flex items-center justify-between gap-8 h-18">
          
          {/* Zone 1: Single text element wordmark */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleNavClick('home')}
              className="text-left group flex items-baseline gap-1.5 focus:outline-none"
            >
              <span className="text-2xl font-extrabold tracking-tight text-[#071A3D] group-hover:text-[#0B63F6] transition-colors">
                OSBRONT
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#0B63F6]"></span>
            </button>
          </div>

          {/* Zone 2: Clean single-line nav links customized per role */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600">
            {currentUser?.role === 'patient' ? (
              <>
                <button
                  onClick={() => handleNavClick('patient-dashboard')}
                  className={`whitespace-nowrap transition-colors ${activePage === 'patient-dashboard' ? 'text-[#0B63F6] font-semibold' : 'hover:text-[#071A3D]'}`}
                >
                  My Dashboard
                </button>
                <button
                  onClick={() => handleNavClick('patient-medicines')}
                  className={`whitespace-nowrap transition-colors ${activePage === 'patient-medicines' ? 'text-[#0B63F6] font-semibold' : 'hover:text-[#071A3D]'}`}
                >
                  Find Medicines
                </button>
                <button
                  onClick={() => handleNavClick('patient-pharmacies')}
                  className={`whitespace-nowrap transition-colors ${activePage === 'patient-pharmacies' ? 'text-[#0B63F6] font-semibold' : 'hover:text-[#071A3D]'}`}
                >
                  Pharmacies
                </button>
                <button
                  onClick={() => handleNavClick('track-order')}
                  className={`whitespace-nowrap transition-colors ${activePage === 'track-order' ? 'text-[#0B63F6] font-semibold' : 'hover:text-[#071A3D]'}`}
                >
                  Track Order
                </button>
              </>
            ) : currentUser?.role === 'pharmacy' ? (
              <>
                <button
                  onClick={() => handleNavClick('pharmacy-portal')}
                  className={`whitespace-nowrap transition-colors ${activePage === 'pharmacy-portal' ? 'text-[#0B63F6] font-semibold' : 'hover:text-[#071A3D]'}`}
                >
                  Dispensary Console
                </button>
                <button
                  onClick={() => handleNavClick('track-application')}
                  className={`whitespace-nowrap transition-colors ${activePage === 'track-application' ? 'text-[#0B63F6] font-semibold' : 'hover:text-[#071A3D]'}`}
                >
                  Licensing Compliance
                </button>
                <button
                  onClick={() => handleNavClick('pharmacy-register')}
                  className={`whitespace-nowrap transition-colors ${activePage === 'pharmacy-register' ? 'text-[#0B63F6] font-semibold' : 'hover:text-[#071A3D]'}`}
                >
                  Accreditation Wizard
                </button>
                <button
                  onClick={() => handleNavClick('about')}
                  className={`whitespace-nowrap transition-colors ${activePage === 'about' ? 'text-[#0B63F6] font-semibold' : 'hover:text-[#071A3D]'}`}
                >
                  Clinical Standards
                </button>
              </>
            ) : currentUser?.role === 'courier' ? (
              <>
                <button
                  onClick={() => handleNavClick('courier-portal')}
                  className={`whitespace-nowrap transition-colors ${activePage === 'courier-portal' ? 'text-[#0B63F6] font-semibold' : 'hover:text-[#071A3D]'}`}
                >
                  Active Runs & Dispatch
                </button>
                <button
                  onClick={() => handleNavClick('track-application')}
                  className={`whitespace-nowrap transition-colors ${activePage === 'track-application' ? 'text-[#0B63F6] font-semibold' : 'hover:text-[#071A3D]'}`}
                >
                  Courier Accreditation
                </button>
                <button
                  onClick={() => handleNavClick('courier-register')}
                  className={`whitespace-nowrap transition-colors ${activePage === 'courier-register' ? 'text-[#0B63F6] font-semibold' : 'hover:text-[#071A3D]'}`}
                >
                  Rider Application
                </button>
                <button
                  onClick={() => handleNavClick('about')}
                  className={`whitespace-nowrap transition-colors ${activePage === 'about' ? 'text-[#0B63F6] font-semibold' : 'hover:text-[#071A3D]'}`}
                >
                  Cold-Chain SOP
                </button>
              </>
            ) : currentUser?.role === 'admin' ? (
              <>
                <button
                  onClick={() => handleNavClick('admin-analytics')}
                  className={`whitespace-nowrap transition-colors ${activePage === 'admin-analytics' ? 'text-[#0B63F6] font-semibold' : 'hover:text-[#071A3D]'}`}
                >
                  Operations Analytics
                </button>
                <button
                  onClick={() => handleNavClick('patient-medicines')}
                  className={`whitespace-nowrap transition-colors ${activePage === 'patient-medicines' ? 'text-[#0B63F6] font-semibold' : 'hover:text-[#071A3D]'}`}
                >
                  Formulary Catalog
                </button>
                <button
                  onClick={() => handleNavClick('patient-pharmacies')}
                  className={`whitespace-nowrap transition-colors ${activePage === 'patient-pharmacies' ? 'text-[#0B63F6] font-semibold' : 'hover:text-[#071A3D]'}`}
                >
                  Dispensaries
                </button>
                <button
                  onClick={() => handleNavClick('track-application')}
                  className={`whitespace-nowrap transition-colors ${activePage === 'track-application' ? 'text-[#0B63F6] font-semibold' : 'hover:text-[#071A3D]'}`}
                >
                  Compliance Audits
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => handleNavClick('home')}
                  className={`whitespace-nowrap transition-colors ${activePage === 'home' ? 'text-[#0B63F6] font-semibold' : 'hover:text-[#071A3D]'}`}
                >
                  Home
                </button>
                <button
                  onClick={() => handleNavClick('how-it-works')}
                  className={`whitespace-nowrap transition-colors ${activePage === 'how-it-works' ? 'text-[#0B63F6] font-semibold' : 'hover:text-[#071A3D]'}`}
                >
                  How It Works
                </button>
                <button
                  onClick={() => handleNavClick('patient-medicines')}
                  className={`whitespace-nowrap transition-colors ${activePage === 'patient-medicines' ? 'text-[#0B63F6] font-semibold' : 'hover:text-[#071A3D]'}`}
                >
                  For Patients
                </button>
                <button
                  onClick={() => handleNavClick('pharmacy-portal')}
                  className={`whitespace-nowrap transition-colors ${activePage === 'pharmacy-portal' ? 'text-[#0B63F6] font-semibold' : 'hover:text-[#071A3D]'}`}
                >
                  For Pharmacies
                </button>
                <button
                  onClick={() => handleNavClick('courier-portal')}
                  className={`whitespace-nowrap transition-colors ${activePage === 'courier-portal' ? 'text-[#0B63F6] font-semibold' : 'hover:text-[#071A3D]'}`}
                >
                  For Couriers
                </button>
                <button
                  onClick={() => handleNavClick('about')}
                  className={`whitespace-nowrap transition-colors ${activePage === 'about' ? 'text-[#0B63F6] font-semibold' : 'hover:text-[#071A3D]'}`}
                >
                  About OSBRONT
                </button>
              </>
            )}
          </nav>

          {/* Zone 3: 1 primary action + cart */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Cart trigger */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-slate-600 hover:text-[#0B63F6] hover:bg-slate-100 rounded-lg transition-colors focus:outline-none"
              aria-label="View Medicine Cart"
              title="Prescription & Medicine Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#0B63F6] text-white text-[11px] font-bold rounded-full w-4.5 h-4.5 flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Role indicator or primary CTA */}
            {currentUser ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (currentUser.role === 'patient') handleNavClick('patient-dashboard');
                    else if (currentUser.role === 'pharmacy') handleNavClick('pharmacy-portal');
                    else if (currentUser.role === 'courier') handleNavClick('courier-portal');
                    else handleNavClick('admin-analytics');
                  }}
                  className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${getRoleBadgeStyle(currentUser.role)}`}
                  title={`Active Role: ${currentUser.role.toUpperCase()} (Simulated Session)`}
                >
                  {getRoleIcon(currentUser.role)}
                  <span className="truncate max-w-[140px] font-bold">
                    {currentUser.role.toUpperCase()}: {currentUser.name.split(' ')[0]}
                  </span>
                </button>
                <button
                  onClick={logout}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openAuth('patient', 'login')}
                  className="hidden sm:inline-flex px-3.5 py-2 text-xs font-semibold text-[#071A3D] hover:text-[#0B63F6] transition-colors whitespace-nowrap"
                >
                  Sign In
                </button>
                <button
                  onClick={() => openAuth('patient', 'register')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-lg shadow-sm transition-colors whitespace-nowrap"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-700 hover:text-[#0B63F6] focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 shadow-xl animate-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col space-y-2.5">
            {currentUser?.role === 'patient' ? (
              <>
                <div className="px-3 py-1.5 bg-blue-50 text-[#0B63F6] rounded-md text-xs font-bold mb-1">
                  Patient Mode: {currentUser.name}
                </div>
                <button
                  onClick={() => handleNavClick('patient-dashboard')}
                  className="text-left py-2 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
                >
                  My Dashboard
                </button>
                <button
                  onClick={() => handleNavClick('patient-medicines')}
                  className="text-left py-2 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
                >
                  Find Medicines & Prescriptions
                </button>
                <button
                  onClick={() => handleNavClick('patient-pharmacies')}
                  className="text-left py-2 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
                >
                  Verified Pharmacies
                </button>
                <button
                  onClick={() => handleNavClick('track-order')}
                  className="text-left py-2 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
                >
                  Track Prescription
                </button>
              </>
            ) : currentUser?.role === 'pharmacy' ? (
              <>
                <div className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-md text-xs font-bold mb-1">
                  Pharmacy Mode: {currentUser.name}
                </div>
                <button
                  onClick={() => handleNavClick('pharmacy-portal')}
                  className="text-left py-2 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
                >
                  Dispensary Console
                </button>
                <button
                  onClick={() => handleNavClick('track-application')}
                  className="text-left py-2 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
                >
                  Licensing Compliance
                </button>
                <button
                  onClick={() => handleNavClick('pharmacy-register')}
                  className="text-left py-2 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
                >
                  Accreditation Wizard
                </button>
                <button
                  onClick={() => handleNavClick('about')}
                  className="text-left py-2 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
                >
                  Clinical Standards
                </button>
              </>
            ) : currentUser?.role === 'courier' ? (
              <>
                <div className="px-3 py-1.5 bg-cyan-50 text-cyan-800 rounded-md text-xs font-bold mb-1">
                  Courier Mode: {currentUser.name}
                </div>
                <button
                  onClick={() => handleNavClick('courier-portal')}
                  className="text-left py-2 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
                >
                  Active Runs & Dispatch
                </button>
                <button
                  onClick={() => handleNavClick('track-application')}
                  className="text-left py-2 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
                >
                  Courier Accreditation
                </button>
                <button
                  onClick={() => handleNavClick('courier-register')}
                  className="text-left py-2 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
                >
                  Rider Application
                </button>
                <button
                  onClick={() => handleNavClick('about')}
                  className="text-left py-2 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
                >
                  Cold-Chain SOP
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => handleNavClick('home')}
                  className="text-left py-2 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
                >
                  Home
                </button>
                <button
                  onClick={() => handleNavClick('how-it-works')}
                  className="text-left py-2 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
                >
                  How It Works
                </button>
                <button
                  onClick={() => handleNavClick('patient-medicines')}
                  className="text-left py-2 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
                >
                  For Patients
                </button>
                <button
                  onClick={() => handleNavClick('pharmacy-portal')}
                  className="text-left py-2 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
                >
                  For Pharmacies
                </button>
                <button
                  onClick={() => handleNavClick('courier-portal')}
                  className="text-left py-2 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
                >
                  For Couriers
                </button>
                <button
                  onClick={() => handleNavClick('track-application')}
                  className="text-left py-2 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
                >
                  Track Partner Application
                </button>
                <button
                  onClick={() => handleNavClick('about')}
                  className="text-left py-2 px-3 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-md"
                >
                  About OSBRONT
                </button>
              </>
            )}

            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              {!currentUser ? (
                <>
                  <button
                    onClick={() => openAuth('patient', 'login')}
                    className="w-full text-center py-2.5 text-xs font-semibold text-[#071A3D] border border-slate-200 rounded-lg"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => openAuth('patient', 'register')}
                    className="w-full text-center py-2.5 text-xs font-semibold text-white bg-[#0B63F6] rounded-lg"
                  >
                    Get Healthcare Access
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-center py-2.5 text-xs font-semibold text-red-600 bg-red-50 rounded-lg"
                >
                  Sign Out ({currentUser.name})
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
