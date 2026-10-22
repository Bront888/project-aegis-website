import React, { useState, useEffect } from 'react';
import {
  Bike,
  ShieldCheck,
  Thermometer,
  Clock,
  MapPin,
  Phone,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  DollarSign,
  Package,
  Check,
  Award,
  Calendar,
  Wallet
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Order, OrderStatus } from '../../types';
import { orderService } from '../../services/apiAdapters';
import { FulfillmentBarChart } from '../../components/common/InteractiveCharts';

export const CourierDashboardView: React.FC = () => {
  const { setTrackingOrderId, setActivePage, showToast } = useApp();

  const [isOnline, setIsOnline] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'runs' | 'earnings' | 'performance' | 'history'>('runs');

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const allOrders = await orderService.getOrders();
      setOrders(allOrders);
    } finally {
      setLoading(false);
    }
  };

  const handleAdvanceStatus = async (orderId: string, nextStatus: OrderStatus) => {
    const updated = await orderService.updateOrderStatus(orderId, nextStatus);
    if (updated) {
      setOrders(prev => prev.map(o => (o.id === orderId ? updated : o)));
      showToast('Status Updated', `Order ${updated.orderNumber} is now ${nextStatus.replace('_', ' ')}.`, 'success');
    }
  };

  const assignedRuns = orders.filter(o => o.status === 'courier_assigned' || o.status === 'in_transit');
  const pastRuns = orders.filter(o => o.status === 'delivered');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header & Availability Switch */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Certified Medical Courier · Cold-Chain Qualified</span>
            </span>
            <span className="text-xs text-slate-400">· Prototype Rider Console</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#071A3D] tracking-tight">
            Ibrahim Babatunde
          </h1>

          <p className="text-xs text-slate-500">
            Dispatch Hub: <strong className="text-slate-800">Victoria Island / Lekki Corridor</strong> · Motorcycle: <span className="font-mono text-slate-700 font-semibold">LSR-442-AA</span> · Active Sensor Unit #TB-09
          </p>
        </div>

        {/* Online / Offline Toggle */}
        <div className="flex items-center gap-3 self-stretch md:self-auto bg-slate-50 p-2 rounded-xl border border-slate-200">
          <span className="text-xs font-semibold text-slate-700">Dispatch Duty:</span>
          <button
            onClick={() => {
              setIsOnline(!isOnline);
              showToast(isOnline ? 'Went Offline' : 'Online for Medical Runs', isOnline ? 'Paused dispatch matching.' : 'Ready for cold-chain assignments.', 'info');
            }}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
              isOnline
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-300 text-slate-700'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-white animate-pulse' : 'bg-slate-500'}`} />
            <span>{isOnline ? 'ONLINE & ACTIVE' : 'OFFLINE'}</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Assigned Active Runs</span>
          <p className="text-2xl font-extrabold text-[#0B63F6] font-mono tabular-nums mt-1">
            {assignedRuns.length}
          </p>
          <span className="text-[11px] text-slate-500 mt-1 block">Priority medical transit</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Insulated Box Temp</span>
          <p className="text-2xl font-extrabold text-[#22C7F2] font-mono tabular-nums mt-1">
            4.2°C
          </p>
          <span className="text-[11px] text-emerald-600 font-semibold mt-1 block">Target 2°C–8°C Maintained</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Completed Deliveries</span>
          <p className="text-2xl font-extrabold text-[#071A3D] font-mono tabular-nums mt-1">
            512
          </p>
          <span className="text-[11px] text-emerald-600 font-semibold mt-1 block">99.6% cold-chain score</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Unsettled Earnings</span>
          <p className="text-2xl font-extrabold text-emerald-600 font-mono tabular-nums mt-1">
            ₦48,500
          </p>
          <span className="text-[11px] text-slate-500 mt-1 block">Disburses to MoMo weekly</span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('runs')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'runs' ? 'bg-[#0B63F6] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Active Deliveries ({assignedRuns.length})
        </button>
        <button
          onClick={() => setActiveTab('earnings')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'earnings' ? 'bg-[#0B63F6] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Courier Earnings & Payouts
        </button>
        <button
          onClick={() => setActiveTab('performance')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'performance' ? 'bg-[#0B63F6] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Performance & Cold-Chain
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'history' ? 'bg-[#0B63F6] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Delivery History ({pastRuns.length})
        </button>
      </div>

      {/* Tab 1: Active Deliveries */}
      {activeTab === 'runs' && (
        <div className="space-y-4">
          {assignedRuns.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
              <Bike className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">No active runs at this moment</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                You are currently marked as online. When a nearby dispensary packs a verified prescription, you will receive dispatch instructions.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {assignedRuns.map((ord) => {
                const isAssigned = ord.status === 'courier_assigned';
                const isInTransit = ord.status === 'in_transit';

                return (
                  <div
                    key={ord.id}
                    className="bg-white rounded-2xl p-6 border-2 border-[#0B63F6]/30 shadow-sm space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold font-mono text-[#071A3D]">{ord.orderNumber}</span>
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-100 text-[#0B63F6]">
                            {ord.status.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">Estimated Handover: {ord.estimatedDelivery}</p>
                      </div>

                      <div className="flex items-center gap-2 text-xs bg-blue-50 text-[#0B63F6] px-3 py-1 rounded-lg border border-blue-200">
                        <Thermometer className="w-4 h-4" />
                        <span>Carrier Sensor: <strong>4.2°C Stable</strong></span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      {/* Pickup */}
                      <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                        <div className="flex items-center gap-1.5 text-slate-500 font-semibold">
                          <MapPin className="w-3.5 h-3.5 text-[#0B63F6]" />
                          <span>Dispensary Pickup</span>
                        </div>
                        <p className="font-bold text-slate-900">{ord.pharmacy.name}</p>
                        <p className="text-slate-600">{ord.pharmacy.address}</p>
                        <p className="text-[11px] text-slate-400">{ord.pharmacy.phone}</p>
                      </div>

                      {/* Drop-off */}
                      <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                        <div className="flex items-center gap-1.5 text-slate-500 font-semibold">
                          <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Patient Delivery Drop-off</span>
                        </div>
                        <p className="font-bold text-slate-900">{ord.deliveryAddress.recipientName}</p>
                        <p className="text-slate-600">{ord.deliveryAddress.streetAddress}, {ord.deliveryAddress.city}</p>
                        <p className="text-[11px] text-slate-400">{ord.deliveryAddress.phoneNumber}</p>
                      </div>
                    </div>

                    {/* Action Advance Bar */}
                    <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
                      <div className="text-xs text-slate-600 font-medium">
                        Courier Compensation for Trip: <strong className="text-emerald-700 font-mono">₦1,500</strong>
                      </div>

                      <div className="flex items-center gap-2">
                        {isAssigned && (
                          <button
                            onClick={() => handleAdvanceStatus(ord.id, 'in_transit')}
                            className="px-4 py-2 text-xs font-bold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
                          >
                            <Bike className="w-3.5 h-3.5" />
                            <span>Confirm Pickup & Start Route</span>
                          </button>
                        )}

                        {isInTransit && (
                          <button
                            onClick={() => handleAdvanceStatus(ord.id, 'delivered')}
                            className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Complete Delivery & Verify OTP</span>
                          </button>
                        )}

                        <button
                          onClick={() => {
                            setTrackingOrderId(ord.id);
                            setActivePage('track-order');
                          }}
                          className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                        >
                          View Live Map
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Earnings & Payouts */}
      {activeTab === 'earnings' && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-[#071A3D]">Courier Earnings & Payout Summary</h2>
              <p className="text-xs text-slate-500">Per-trip compensation for accredited medical dispatches.</p>
            </div>
            <span className="text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded">Sample data demonstration</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="text-xs text-slate-500 font-medium">Unsettled Balance</span>
              <p className="text-2xl font-extrabold text-emerald-600 font-mono tabular-nums">₦48,500</p>
              <span className="text-[11px] text-slate-400 block">Scheduled for Friday settlement</span>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="text-xs text-slate-500 font-medium">Total Settled This Month</span>
              <p className="text-2xl font-extrabold text-[#071A3D] font-mono tabular-nums">₦214,000</p>
              <span className="text-[11px] text-slate-400 block">142 completed medical runs</span>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="text-xs text-slate-500 font-medium">Cold-Chain Excellence Bonus</span>
              <p className="text-2xl font-extrabold text-[#0B63F6] font-mono tabular-nums">₦15,000</p>
              <span className="text-[11px] text-slate-400 block">Zero thermal excursions recorded</span>
            </div>
          </div>

          {/* Payout Details Card */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-xs text-[#071A3D] space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm">
              <Wallet className="w-4 h-4 text-[#0B63F6]" />
              <span>Registered Mobile Money Account</span>
            </div>
            <p className="text-slate-600">
              Provider: <strong>MTN MoMo (Nigeria)</strong> · Account: <strong>+234 812 889 0014</strong> · Recipient: <strong>Ibrahim Babatunde</strong>
            </p>
            <p className="text-[11px] text-slate-500">
              Disbursements occur automatically every Friday at 17:00 UTC. In prototype mode, payment transfers are simulated.
            </p>
          </div>
        </div>
      )}

      {/* Tab 3: Performance & Cold-Chain */}
      {activeTab === 'performance' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
            <div>
              <h2 className="text-base font-bold text-[#071A3D]">Medical Dispatch Performance Metrics</h2>
              <p className="text-xs text-slate-500">Clinical handling ratings, thermal compliance, and route timing.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Rider Safety Rating</span>
                <p className="font-extrabold text-[#071A3D] text-2xl font-mono">4.96 / 5.0</p>
                <p className="text-slate-500">From 480 patient reviews</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Average Transit Speed</span>
                <p className="font-extrabold text-[#0B63F6] text-2xl font-mono">24.6 mins</p>
                <p className="text-slate-500">Across Lekki & VI corridors</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Cold-Chain Accuracy</span>
                <p className="font-extrabold text-emerald-600 text-2xl font-mono">99.6%</p>
                <p className="text-slate-500">Insulated sensor validation</p>
              </div>
            </div>
          </div>

          <FulfillmentBarChart
            title="Weekly Dispatch Timings"
            subtitle="Average minutes from dispensary pickup to patient handover"
          />
        </div>
      )}

      {/* Tab 4: History */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#071A3D]">Past Dispatches</h2>
            <span className="text-xs text-slate-400">Total: {pastRuns.length + 510} completed runs</span>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {pastRuns.map((ord) => (
              <div key={ord.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <span className="font-mono font-bold text-slate-900">{ord.orderNumber}</span>
                  <p className="text-slate-500 mt-0.5">{ord.deliveryAddress.recipientName} · {ord.deliveryAddress.city}</p>
                </div>
                <div className="text-right">
                  <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded text-[11px]">
                    Delivered (4.1°C)
                  </span>
                  <p className="text-[11px] text-slate-400 mt-0.5">+₦1,500</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
