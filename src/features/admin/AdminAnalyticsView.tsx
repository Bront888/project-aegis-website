import React from 'react';
import {
  TrendingUp,
  ShieldCheck,
  Building2,
  Bike,
  Users,
  Activity,
  MapPin,
  Clock,
  Thermometer,
  Layers
} from 'lucide-react';
import { DEMO_PLATFORM_STATS } from '../../data/mockData';
import {
  OrderTrendAreaChart,
  FulfillmentBarChart,
  ComplianceDonutChart
} from '../../components/common/InteractiveCharts';

export const AdminAnalyticsView: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#0B63F6] uppercase tracking-wider">Executive Overview</span>
            <span className="text-xs text-slate-400">· Admin Access Console</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#071A3D] tracking-tight mt-0.5">
            Pan-African Healthcare Operations
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-100 py-1.5 px-3 rounded-lg border border-slate-200">
          <span>FastAPI / Analytics Ready</span>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Accredited Pharmacies</span>
            <Building2 className="w-4 h-4 text-[#0B63F6]" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#071A3D] font-mono tabular-nums mt-2">
            {DEMO_PLATFORM_STATS.registeredPharmacies}
          </p>
          <span className="text-[11px] text-emerald-600 font-semibold mt-1 block">+18 this month</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Verified Couriers</span>
            <Bike className="w-4 h-4 text-[#22C7F2]" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#071A3D] font-mono tabular-nums mt-2">
            {DEMO_PLATFORM_STATS.verifiedCouriers}
          </p>
          <span className="text-[11px] text-emerald-600 font-semibold mt-1 block">Cold-chain certified</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Patient Base</span>
            <Users className="w-4 h-4 text-[#0B63F6]" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#071A3D] font-mono tabular-nums mt-2">
            {DEMO_PLATFORM_STATS.activePatients.toLocaleString()}
          </p>
          <span className="text-[11px] text-slate-500 mt-1 block">Active across 4 countries</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Total Delivered Orders</span>
            <Activity className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#0B63F6] font-mono tabular-nums mt-2">
            {DEMO_PLATFORM_STATS.totalOrdersDelivered.toLocaleString()}
          </p>
          <span className="text-[11px] text-slate-500 mt-1 block">34 min avg fulfillment</span>
        </div>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <OrderTrendAreaChart
            title="Pan-African Medication Dispatch Trends"
            subtitle="Combined order volume across Nigerian, Ghanaian, Kenyan, and Rwandan hubs"
          />
        </div>
        <div>
          <ComplianceDonutChart title="Network Cold-Chain Compliance" />
        </div>
      </div>

      {/* Corridor Breakdown & Regional Hubs */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-[#071A3D]">Regional Metropolitan Hub Performance</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-900">Lagos Metro</span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">Active</span>
            </div>
            <div className="text-xs text-slate-600 space-y-1">
              <p>Pharmacies: <strong>48 dispensaries</strong></p>
              <p>Couriers: <strong>142 riders</strong></p>
              <p>Avg Dispatch: <strong>28 mins</strong></p>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-900">Accra Metro</span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">Active</span>
            </div>
            <div className="text-xs text-slate-600 space-y-1">
              <p>Pharmacies: <strong>34 dispensaries</strong></p>
              <p>Couriers: <strong>96 riders</strong></p>
              <p>Avg Dispatch: <strong>25 mins</strong></p>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-900">Nairobi Metro</span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">Active</span>
            </div>
            <div className="text-xs text-slate-600 space-y-1">
              <p>Pharmacies: <strong>42 dispensaries</strong></p>
              <p>Couriers: <strong>110 riders</strong></p>
              <p>Avg Dispatch: <strong>32 mins</strong></p>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-900">Kigali Metro</span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">Active</span>
            </div>
            <div className="text-xs text-slate-600 space-y-1">
              <p>Pharmacies: <strong>18 dispensaries</strong></p>
              <p>Couriers: <strong>40 riders</strong></p>
              <p>Avg Dispatch: <strong>20 mins</strong></p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
