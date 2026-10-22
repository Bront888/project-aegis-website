/**
 * OSBRONT — African Connected Healthcare Ecosystem
 * "Every Life Within Reach"
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { SimulationNoticeBanner } from './components/common/SimulationNoticeBanner';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { CartDrawer } from './components/cart/CartDrawer';
import { AuthModal } from './components/common/AuthModal';

// Features
import { LandingPage } from './features/public/LandingPage';
import { HowItWorksView } from './features/public/HowItWorksView';
import { AboutView } from './features/public/AboutView';
import { MedicineDiscoveryView } from './features/patient/MedicineDiscoveryView';
import { PharmacyDiscoveryView } from './features/patient/PharmacyDiscoveryView';
import { PatientDashboardView } from './features/patient/PatientDashboardView';
import { OrderTrackingView } from './features/patient/OrderTrackingView';
import { PharmacyRegistrationFlow } from './features/pharmacy/PharmacyRegistrationFlow';
import { PharmacyDashboardView } from './features/pharmacy/PharmacyDashboardView';
import { CourierRegistrationFlow } from './features/courier/CourierRegistrationFlow';
import { CourierDashboardView } from './features/courier/CourierDashboardView';
import { ApplicationTrackerView } from './features/verification/ApplicationTrackerView';
import { AdminAnalyticsView } from './features/admin/AdminAnalyticsView';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

const MainContent: React.FC = () => {
  const { activePage, toastMessage } = useApp();

  const renderView = () => {
    switch (activePage) {
      case 'home':
        return <LandingPage />;
      case 'how-it-works':
        return <HowItWorksView />;
      case 'about':
        return <AboutView />;
      case 'patient-medicines':
        return <MedicineDiscoveryView />;
      case 'patient-pharmacies':
        return <PharmacyDiscoveryView />;
      case 'patient-dashboard':
        return <PatientDashboardView />;
      case 'track-order':
        return <OrderTrackingView />;
      case 'pharmacy-portal':
        return <PharmacyDashboardView />;
      case 'pharmacy-register':
        return <PharmacyRegistrationFlow />;
      case 'courier-portal':
        return <CourierDashboardView />;
      case 'courier-register':
        return <CourierRegistrationFlow />;
      case 'track-application':
        return <ApplicationTrackerView />;
      case 'admin-analytics':
        return <AdminAnalyticsView />;
      default:
        return <LandingPage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F6FA] text-[#071A3D] font-sans antialiased">
      {/* Top prototype environment banner with fast persona switcher */}
      <SimulationNoticeBanner />

      {/* Main navigation complying with Top Bar Contract */}
      <Header />

      {/* Primary view content */}
      <main className="flex-1">
        {renderView()}
      </main>

      {/* Global Clinical & Corporate Footer */}
      <Footer />

      {/* Interactive Cart and Checkout Drawer */}
      <CartDrawer />

      {/* Role-Aware Authentication & Registration Modal */}
      <AuthModal />

      {/* Toast Notification Container */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#071A3D] text-white p-4 rounded-xl shadow-2xl border border-white/10 flex items-start gap-3 animate-in fade-in slide-in-from-bottom-4 duration-200">
          {toastMessage.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />}
          {toastMessage.type === 'info' && <Info className="w-5 h-5 text-[#22C7F2] shrink-0 mt-0.5" />}
          {toastMessage.type === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />}
          <div className="flex-1 text-xs">
            <h4 className="font-bold text-white">{toastMessage.title}</h4>
            <p className="text-slate-300 mt-0.5 leading-relaxed">{toastMessage.message}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
