import React, { useState } from 'react';
import {
  ArrowRight,
  ShieldCheck,
  Thermometer,
  Clock,
  Building2,
  Bike,
  HeartPulse,
  Search,
  CheckCircle2,
  ChevronDown,
  MapPin,
  FileText,
  Lock,
  Send
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { OrderTrendAreaChart, FulfillmentBarChart, ComplianceDonutChart } from '../../components/common/InteractiveCharts';
import { DEMO_PLATFORM_STATS } from '../../data/mockData';

export const LandingPage: React.FC = () => {
  const { setActivePage, setAuthModalOpen, setAuthModalRole, setAuthModalMode, showToast } = useApp();

  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMessage) return;
    setContactSubmitted(true);
    showToast('Inquiry Received', 'Our medical coordination desk will follow up within 2 hours.', 'success');
  };

  const faqs = [
    {
      q: 'How does OSBRONT verify that medications are genuine and unexpired?',
      a: 'All medications in the OSBRONT network are sourced exclusively from licensed physical dispensaries regulated by national bodies (such as Nigeria’s PCN/NAFDAC, Kenya’s PPB, and Ghana’s FDA). Every package is inspected and stamped with a tamper-evident serial seal prior to dispatch.'
    },
    {
      q: 'How is the cold chain preserved for insulin, vaccines, and biologics?',
      a: 'OSBRONT couriers carry certified insulated medical transport boxes equipped with calibrated digital sensors that continuously monitor temperatures between 2°C and 8°C. Both the dispensary and patient can view the real-time temperature telemetry during transit.'
    },
    {
      q: 'Do I need a prescription to order through OSBRONT?',
      a: 'Over-the-counter (OTC) health items can be ordered directly. Prescription-only medications (antibiotics, cardiac therapies, diabetes injectables) strictly require an uploaded prescription verified by a licensed clinical pharmacist before dispensing.'
    },
    {
      q: 'How do pharmacies register as accredited partners?',
      a: 'Community pharmacies complete an accreditation form providing their PCN/national premises license, superintendent pharmacist registration, and cold-chain storage validation. Applications are audited within 48 hours.'
    },
    {
      q: 'What are the courier requirements for medical delivery?',
      a: 'Couriers must have a valid driver’s license, verified national identification, an approved vehicle with roadworthiness certification, and complete the OSBRONT Cold-Chain & Tamper-Evident Handling training course.'
    }
  ];

  return (
    <div className="space-y-24 pb-20">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-10 sm:pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Mission & CTAs */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0B63F6] tracking-wide">
                <span>AFRICA'S CONNECTED HEALTHCARE ECOSYSTEM</span>
                <span aria-hidden="true">·</span>
                <span className="text-slate-500">Every Life Within Reach</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#071A3D] leading-[1.1] text-balance">
                Healthcare, <br className="hidden sm:inline" />
                <span className="bg-gradient-to-r from-[#0B63F6] to-[#22C7F2] bg-clip-text text-transparent">
                  Within Reach.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl text-balance">
                Connecting patients, licensed community pharmacies, and certified cold-chain couriers across Africa. Genuine medications delivered to your doorstep in under 35 minutes.
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  onClick={() => setActivePage('patient-medicines')}
                  className="px-6 py-3.5 text-sm font-bold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-xl shadow-md transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <span>Get Healthcare</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setActivePage('pharmacy-register')}
                  className="px-5 py-3.5 text-sm font-semibold text-[#071A3D] bg-white hover:bg-slate-50 border border-slate-300 rounded-xl transition-colors text-center whitespace-nowrap"
                >
                  Register Your Pharmacy
                </button>

                <button
                  onClick={() => setActivePage('courier-register')}
                  className="px-5 py-3.5 text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl transition-colors text-center whitespace-nowrap"
                >
                  Become a Courier
                </button>
              </div>

              {/* Trust signals */}
              <div className="pt-4 flex items-center gap-6 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#0B63F6]" />
                  <span>Licensed Dispensaries Only</span>
                </div>
                <div className="flex items-center gap-2">
                  <Thermometer className="w-4 h-4 text-[#22C7F2]" />
                  <span>2°C–8°C Cold-Chain Monitored</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-600" />
                  <span>34 Min Avg Delivery</span>
                </div>
              </div>
            </div>

            {/* Right Column: Hero Visual Asset */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-slate-200 aspect-[16/10] sm:aspect-[4/3] bg-slate-900">
                <img
                  src="/src/assets/images/hero_african_healthcare_network_1792667674496.jpg"
                  alt="Modern African healthcare operations center coordinating digital medicine distribution"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071A3D]/90 via-[#071A3D]/20 to-transparent flex flex-col justify-end p-6 text-white">
                  <div className="flex items-center gap-2 text-xs text-[#22C7F2] font-semibold mb-1">
                    <HeartPulse className="w-4 h-4" />
                    <span>Real-Time Medical Logistics</span>
                  </div>
                  <p className="text-sm font-bold text-white">
                    Clinical Telemedicine & Controlled Cold-Chain Dispatch
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Coordinating verified prescriptions across urban and peri-urban hubs.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. HOW OSBRONT WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-xs font-bold text-[#0B63F6] uppercase tracking-wider mb-2">The OSBRONT Lifecycle</p>
          <h2 className="text-3xl font-extrabold text-[#071A3D] tracking-tight">
            How Healthcare Reaches You
          </h2>
          <p className="text-sm text-slate-600 mt-3 leading-relaxed">
            A closed-loop verification pipeline connecting patients, clinical pharmacists, and medical couriers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Step 1 */}
          <div className="bg-white rounded-2xl p-7 border border-slate-200 shadow-xs hover:border-[#0B63F6]/50 transition-all flex flex-col">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#0B63F6] flex items-center justify-center font-bold text-lg mb-6">
              01
            </div>
            <h3 className="text-base font-bold text-[#071A3D] mb-2">Request & Prescription</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-6 flex-1">
              Search authentic medications or upload a doctor’s prescription. The system matches with the nearest verified pharmacy with certified stock in inventory.
            </p>
            <div className="pt-4 border-t border-slate-100 text-xs font-semibold text-[#0B63F6] flex items-center gap-1.5">
              <span>Patient Initiates Order</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Step 2 */}
          <div className="bg-white rounded-2xl p-7 border border-slate-200 shadow-xs hover:border-[#0B63F6]/50 transition-all flex flex-col">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#0B63F6] flex items-center justify-center font-bold text-lg mb-6">
              02
            </div>
            <h3 className="text-base font-bold text-[#071A3D] mb-2">Clinical Verification</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-6 flex-1">
              A registered superintendent pharmacist reviews patient details, cross-checks drug interactions, packages the medicine, and applies a tamper-evident serial seal.
            </p>
            <div className="pt-4 border-t border-slate-100 text-xs font-semibold text-[#0B63F6] flex items-center gap-1.5">
              <span>Licensed Pharmacist Verifies</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Step 3 */}
          <div className="bg-white rounded-2xl p-7 border border-slate-200 shadow-xs hover:border-[#0B63F6]/50 transition-all flex flex-col">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#0B63F6] flex items-center justify-center font-bold text-lg mb-6">
              03
            </div>
            <h3 className="text-base font-bold text-[#071A3D] mb-2">Cold-Chain Dispatch</h3>
            <p className="text-xs text-slate-600 leading-relaxed mb-6 flex-1">
              An accredited medical courier transports the package inside an insulated temperature-regulated carrier with real-time sensor tracking directly to the patient’s door.
            </p>
            <div className="pt-4 border-t border-slate-100 text-xs font-semibold text-[#0B63F6] flex items-center gap-1.5">
              <span>Rapid Handover & OTP Sign-off</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </section>

      {/* 3. PATIENT BENEFITS SECTION */}
      <section className="bg-white py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <span className="text-xs font-bold text-[#0B63F6] uppercase tracking-wider">Patient Experience</span>
              <h2 className="text-3xl font-extrabold text-[#071A3D] tracking-tight">
                Authentic Medications, Zero Uncertainty.
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Counterfeit and improperly stored medications pose critical threats across Africa. OSBRONT eliminates risk by guaranteeing chain-of-custody from licensed dispensaries straight to you.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-50 text-[#0B63F6] flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#071A3D]">100% Genuine Regulated Inventory</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Every medicine is tagged with batch numbers and registered health authority identifiers.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-50 text-[#0B63F6] flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#071A3D]">Live Prescription Verification</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Licensed pharmacists audit dosage appropriateness before any medicine leaves the shelf.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-50 text-[#0B63F6] flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#071A3D]">Direct-to-Door Delivery Tracking</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Watch your courier advance in real time with continuous cold-chain temperature telemetry.</p>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <button
                  onClick={() => setActivePage('patient-medicines')}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-lg transition-colors inline-flex items-center gap-2"
                >
                  <span>Explore Available Medicines</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="relative rounded-2xl overflow-hidden shadow-xl border border-slate-200 aspect-[4/3] bg-slate-100">
              <img
                src="/src/assets/images/pharmacy_verification_portal_1792667675292.jpg"
                alt="Licensed clinical pharmacist verifying digital medicine dispensation"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. PHARMACY & COURIER PARTNERSHIP SECTIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Pharmacy Partnership */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="order-2 lg:order-1 relative rounded-2xl overflow-hidden shadow-xl border border-slate-200 aspect-[4/3] bg-slate-100">
            <img
              src="/src/assets/images/pharmacy_verification_portal_1792667675292.jpg"
              alt="Pharmacy Verification Dashboard"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="order-1 lg:order-2 space-y-5">
            <span className="text-xs font-bold text-[#0B63F6] uppercase tracking-wider">For Licensed Pharmacies</span>
            <h2 className="text-3xl font-extrabold text-[#071A3D] tracking-tight">
              Digitize Your Dispensary. Expand Reach.
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Connect your physical pharmacy to thousands of patients across your metropolitan area without establishing an expensive in-house delivery fleet.
            </p>

            <ul className="space-y-3 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#0B63F6] shrink-0" />
                <span>Automated digital prescription queue and intake validation.</span>
              </li>
              <li className="flex items-center gap-2">
                <Thermometer className="w-4 h-4 text-[#22C7F2] shrink-0" />
                <span>Cold-chain compliance logs protecting high-value biological stock.</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Real-time courier dispatch with zero management overhead.</span>
              </li>
            </ul>

            <div className="pt-3 flex items-center gap-3">
              <button
                onClick={() => setActivePage('pharmacy-register')}
                className="px-5 py-2.5 text-xs font-bold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-lg transition-colors"
              >
                Apply for Pharmacy Accreditation
              </button>
              <button
                onClick={() => setActivePage('pharmacy-portal')}
                className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
              >
                Dispensary Console Demo
              </button>
            </div>
          </div>
        </div>

        {/* Courier Partnership */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-5">
            <span className="text-xs font-bold text-[#0B63F6] uppercase tracking-wider">For Medical Couriers</span>
            <h2 className="text-3xl font-extrabold text-[#071A3D] tracking-tight">
              Deliver Care with Certified Medical Dispatch.
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Join Africa's elite medical dispatch fleet. Deliver temperature-monitored medications with specialized equipment, priority routing, and transparent per-trip earnings.
            </p>

            <ul className="space-y-3 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <Bike className="w-4 h-4 text-[#0B63F6] shrink-0" />
                <span>Specialized medical dispatch hardware and insulated carrier boxes.</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#22C7F2] shrink-0" />
                <span>Comprehensive training in cold-chain logistics and clinical handling.</span>
              </li>
              <li className="flex items-center gap-2">
                <HeartPulse className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Guaranteed fast payouts directly to mobile money or bank accounts.</span>
              </li>
            </ul>

            <div className="pt-3 flex items-center gap-3">
              <button
                onClick={() => setActivePage('courier-register')}
                className="px-5 py-2.5 text-xs font-bold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-lg transition-colors"
              >
                Apply as Medical Courier
              </button>
              <button
                onClick={() => setActivePage('courier-portal')}
                className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
              >
                Courier Dashboard Demo
              </button>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden shadow-xl border border-slate-200 aspect-[4/3] bg-slate-100">
            <img
              src="/src/assets/images/medical_courier_logistics_1792667675706.jpg"
              alt="Medical Courier with temperature controlled delivery box"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

      </section>

      {/* 5. PUBLIC PLATFORM STATISTICS & DATA VISUALIZATIONS */}
      <section className="bg-slate-50 py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-[#0B63F6] uppercase tracking-wider mb-1">Demonstration Metrics</p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#071A3D]">
                Platform Scale & Clinical Reliability
              </h2>
            </div>
            <span className="text-xs text-slate-500 font-medium self-start sm:self-end">
              Stable development fixtures · Simulated telemetry
            </span>
          </div>

          {/* Metric Cards Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-xs text-slate-500 font-medium">Licensed Pharmacies</span>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#071A3D] font-mono tabular-nums mt-1">
                {DEMO_PLATFORM_STATS.registeredPharmacies}
              </p>
              <span className="text-[11px] text-emerald-600 font-semibold mt-1 block">Accredited dispensaries</span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-xs text-slate-500 font-medium">Certified Couriers</span>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#071A3D] font-mono tabular-nums mt-1">
                {DEMO_PLATFORM_STATS.verifiedCouriers}
              </p>
              <span className="text-[11px] text-emerald-600 font-semibold mt-1 block">Cold-chain certified</span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-xs text-slate-500 font-medium">Orders Delivered</span>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#0B63F6] font-mono tabular-nums mt-1">
                {DEMO_PLATFORM_STATS.totalOrdersDelivered.toLocaleString()}
              </p>
              <span className="text-[11px] text-slate-500 mt-1 block">34 min avg fulfillment</span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <span className="text-xs text-slate-500 font-medium">Cold-Chain Compliance</span>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 font-mono tabular-nums mt-1">
                {DEMO_PLATFORM_STATS.coldChainComplianceRate}%
              </p>
              <span className="text-[11px] text-slate-500 mt-1 block">2°C–8°C continuous log</span>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <OrderTrendAreaChart
                title="Prescription & Order Volume Trend"
                subtitle="Daily deliveries across operational corridors"
              />
            </div>
            <div>
              <ComplianceDonutChart title="Delivery Fulfillment & Safety Rate" />
            </div>
          </div>
        </div>
      </section>

      {/* 6. SERVICE COVERAGE & EXPANSION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold text-[#0B63F6] uppercase tracking-wider mb-2">Regional Presence</p>
          <h2 className="text-3xl font-extrabold text-[#071A3D] tracking-tight">
            Connecting African Metros
          </h2>
          <p className="text-sm text-slate-600 mt-3">
            Deploying high-reliability pharmaceutical corridors across major African hubs.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:border-[#0B63F6] transition-all">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-[#071A3D]">Lagos, Nigeria</h3>
              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                Active Hub
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Operating across Lekki, Victoria Island, Ikoyi, Ikeja, and Surulere with 48 licensed community pharmacies.
            </p>
            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-mono text-slate-600">
              Avg dispatch: 28 mins
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:border-[#0B63F6] transition-all">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-[#071A3D]">Accra, Ghana</h3>
              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                Active Hub
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Covering Osu, Cantonments, Airport Residential, and East Legon in partnership with licensed GPC pharmacies.
            </p>
            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-mono text-slate-600">
              Avg dispatch: 25 mins
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:border-[#0B63F6] transition-all">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-[#071A3D]">Nairobi, Kenya</h3>
              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                Active Hub
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Serving Westlands, Kilimani, Upper Hill, and Karen with cold-chain compliant riders and PPB dispensaries.
            </p>
            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-mono text-slate-600">
              Avg dispatch: 32 mins
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:border-[#0B63F6] transition-all">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-[#071A3D]">Kigali, Rwanda</h3>
              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                Active Hub
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Rapid delivery across Gasabo, Nyarugenge, and Kicukiro with e-motorbike cold boxes.
            </p>
            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-mono text-slate-600">
              Avg dispatch: 20 mins
            </div>
          </div>
        </div>
      </section>

      {/* 7. FREQUENTLY ASKED QUESTIONS */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="text-xs font-bold text-[#0B63F6] uppercase tracking-wider mb-2">Clarity & Trust</p>
          <h2 className="text-3xl font-extrabold text-[#071A3D] tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl border border-slate-200 overflow-hidden transition-colors"
            >
              <button
                type="button"
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 focus:outline-none"
              >
                <span className="text-sm font-bold text-[#071A3D]">{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                    activeFaq === idx ? 'transform rotate-180 text-[#0B63F6]' : ''
                  }`}
                />
              </button>
              {activeFaq === idx && (
                <div className="px-4 pb-5 sm:px-5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 8. CONTACT & SUPPORT SECTION */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl p-8 sm:p-10 border border-slate-200 shadow-md">
          <div className="max-w-xl mx-auto text-center mb-8">
            <h2 className="text-2xl font-extrabold text-[#071A3D]">Connect with OSBRONT Desk</h2>
            <p className="text-xs text-slate-500 mt-2">
              Have questions regarding pharmacy integration, courier dispatch accreditation, or clinical safety? Reach out to our regional medical team.
            </p>
          </div>

          {contactSubmitted ? (
            <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h3 className="text-sm font-bold text-emerald-900">Message Dispatched</h3>
              <p className="text-xs text-emerald-700 max-w-sm mx-auto">
                Thank you, {contactName}. A clinical integration officer has received your message and will respond via {contactEmail}.
              </p>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Your Full Name</label>
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="e.g. Dr. Babatunde Adeyemi"
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="e.g. adeyemi@clinic.ng"
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Message & Context</label>
                <textarea
                  rows={3}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Inquire about dispensary integration, courier partnership, or enterprise clinical coverage..."
                  className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 text-xs font-bold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2"
              >
                <span>Submit Inquiry</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </div>
      </section>

    </div>
  );
};
