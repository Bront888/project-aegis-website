import React, { useState, useEffect } from 'react';
import {
  Building2,
  ShieldCheck,
  Package,
  CheckCircle2,
  Clock,
  Thermometer,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  FileCheck,
  Check,
  X,
  Search,
  Bell,
  Activity,
  Layers,
  MapPin,
  Calendar
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Order, Medicine, OrderStatus } from '../../types';
import { orderService, catalogService } from '../../services/apiAdapters';
import { OrderTrendAreaChart, FulfillmentBarChart } from '../../components/common/InteractiveCharts';

export const PharmacyDashboardView: React.FC = () => {
  const { setTrackingOrderId, setActivePage, showToast } = useApp();

  const [orders, setOrders] = useState<Order[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [activeTab, setActiveTab] = useState<'orders' | 'inventory' | 'analytics' | 'profile'>('orders');
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryCategory, setInventoryCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  // Pharmacy operational notifications
  const [notifications, setNotifications] = useState([
    {
      id: 'notif-1',
      title: 'Prescription Review Required',
      description: 'Order #OSB-ORD-2026-8821 contains prescription-only medication awaiting pharmacist validation.',
      timestamp: '12 mins ago',
      type: 'warning',
      unread: true,
    },
    {
      id: 'notif-2',
      title: 'Cold-Chain Telemetry Verified',
      description: 'Courier Ibrahim Babatunde received order with active 4.2°C temperature sensor.',
      timestamp: '35 mins ago',
      type: 'success',
      unread: false,
    },
    {
      id: 'notif-3',
      title: 'Weekly Dispensary Settlement Processed',
      description: '₦2,480,000 disbursed for fulfilled prescription orders.',
      timestamp: 'Yesterday',
      type: 'info',
      unread: false,
    }
  ]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [ordList, medList] = await Promise.all([
        orderService.getOrders(),
        catalogService.getMedicines(),
      ]);
      setOrders(ordList);
      setMedicines(medList);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, nextStatus: OrderStatus) => {
    const updated = await orderService.updateOrderStatus(orderId, nextStatus);
    if (updated) {
      setOrders(prev => prev.map(o => (o.id === orderId ? updated : o)));
      showToast('Order Status Advanced', `Order ${updated.orderNumber} is now ${nextStatus.replace('_', ' ')}.`, 'success');
    }
  };

  const toggleInventoryStock = (medId: string) => {
    setMedicines(prev =>
      prev.map(m => (m.id === medId ? { ...m, inStock: !m.inStock } : m))
    );
    showToast('Inventory Updated (Simulated)', 'Stock availability toggled.', 'info');
  };

  const pendingOrders = orders.filter(o => o.status === 'placed' || o.status === 'reviewing' || o.status === 'preparing');
  const activeDeliveries = orders.filter(o => o.status === 'courier_assigned' || o.status === 'in_transit');
  const completedOrders = orders.filter(o => o.status === 'delivered');

  // Filter inventory
  const filteredMedicines = medicines.filter(m => {
    const matchesSearch =
      inventorySearch === '' ||
      m.name.toLowerCase().includes(inventorySearch.toLowerCase()) ||
      m.genericName.toLowerCase().includes(inventorySearch.toLowerCase());
    const matchesCat = inventoryCategory === 'All' || m.category === inventoryCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header & Verification Badge */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>PCN Accredited Premises · Verified Dispensary</span>
            </span>
            <span className="text-xs text-slate-400">· Prototype Demonstration Portal</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#071A3D] tracking-tight">
            Apex Care Pharmacy & Dispensary
          </h1>

          <p className="text-xs text-slate-500">
            Superintendent: <strong className="text-slate-800">Pharm. Chinedu Ezeh, B.Pharm, MPSN</strong> · License: <span className="font-mono text-slate-700 font-semibold">PCN-DISP-2024-88912</span> · 14 Admiralty Way, Lekki Phase 1, Lagos
          </p>
        </div>

        <div className="flex items-center gap-3 self-stretch md:self-auto flex-wrap">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors ${
              activeTab === 'profile'
                ? 'bg-[#0B63F6] text-white border-[#0B63F6]'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            Dispensary Accreditation
          </button>
          <button
            onClick={() => setActiveTab('inventory')}
            className="px-4 py-2 text-xs font-bold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-lg transition-colors shadow-xs"
          >
            Manage Stock ({medicines.length})
          </button>
        </div>
      </div>

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Orders Awaiting Review</span>
          <p className="text-2xl font-extrabold text-[#071A3D] font-mono tabular-nums mt-1">
            {pendingOrders.length}
          </p>
          <span className="text-[11px] text-[#0B63F6] font-semibold mt-1 block">Clinical check required</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">In Cold-Chain Transit</span>
          <p className="text-2xl font-extrabold text-[#22C7F2] font-mono tabular-nums mt-1">
            {activeDeliveries.length}
          </p>
          <span className="text-[11px] text-slate-500 mt-1 block">Couriers en route</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Completed Deliveries</span>
          <p className="text-2xl font-extrabold text-emerald-600 font-mono tabular-nums mt-1">
            {completedOrders.length + 184}
          </p>
          <span className="text-[11px] text-slate-500 mt-1 block">99.8% on-time fulfillment</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Dispensary Revenue</span>
          <p className="text-2xl font-extrabold text-[#071A3D] font-mono tabular-nums mt-1">
            ₦2.48M
          </p>
          <span className="text-[11px] text-slate-500 mt-1 block">Simulated weekly revenue</span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'orders' ? 'bg-[#0B63F6] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Dispensary Orders ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'inventory' ? 'bg-[#0B63F6] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Inventory Stock ({medicines.length})
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'analytics' ? 'bg-[#0B63F6] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Fulfillment & Status Charts
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
            activeTab === 'profile' ? 'bg-[#0B63F6] text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Pharmacy Profile & Compliance
        </button>
      </div>

      {/* Tab 1: Orders Queue */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          
          {/* Notifications Strip */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#0B63F6]" />
                <h3 className="text-xs font-bold text-[#071A3D] uppercase tracking-wider">Clinical Alerts</h3>
              </div>
              <span className="text-[11px] text-slate-400 font-medium">Active dispensary alerts</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`p-3 rounded-xl border text-xs space-y-1 ${
                    notif.type === 'warning'
                      ? 'bg-amber-50/60 border-amber-200 text-amber-900'
                      : notif.type === 'success'
                      ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
                      : 'bg-blue-50/60 border-blue-200 text-[#071A3D]'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span className="truncate">{notif.title}</span>
                    <span className="text-[10px] text-slate-400 font-normal shrink-0">{notif.timestamp}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">{notif.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Orders Table/Cards */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#071A3D]">Prescription Queue & Clinical Audit</h2>
                <p className="text-xs text-slate-500">Review patient orders, verify prescriptions, and dispatch to certified cold-chain couriers.</p>
              </div>
            </div>

            <div className="space-y-3">
              {orders.map((ord) => {
                const isReviewing = ord.status === 'reviewing' || ord.status === 'placed';
                const isPreparing = ord.status === 'preparing';

                return (
                  <div
                    key={ord.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold font-mono text-[#071A3D]">{ord.orderNumber}</span>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-100 text-[#0B63F6]">
                          {ord.status.replace('_', ' ')}
                        </span>
                        {ord.items.some(i => i.medicine.prescriptionRequired) && (
                          <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                            Prescription Audit Required
                          </span>
                        )}
                        {ord.courier?.temperatureCelsius !== undefined && (
                          <span className="text-[10px] font-mono text-[#0B63F6] bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                            {ord.courier.temperatureCelsius}°C
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-800 font-semibold truncate">
                        Patient: {ord.patientName} ({ord.patientPhone})
                      </p>

                      <div className="text-xs text-slate-600">
                        {ord.items.map(i => `${i.quantity}x ${i.medicine.name}`).join(' · ')}
                      </div>

                      <div className="text-[11px] text-slate-400 flex items-center gap-2">
                        <span>Total: ₦{ord.total.toLocaleString()}</span>
                        <span>·</span>
                        <span>Delivery to: {ord.deliveryAddress.streetAddress}</span>
                      </div>
                    </div>

                    {/* Action Triggers */}
                    <div className="flex items-center gap-2 shrink-0">
                      {isReviewing && (
                        <button
                          onClick={() => handleUpdateOrderStatus(ord.id, 'preparing')}
                          className="px-3.5 py-1.5 text-xs font-bold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-lg transition-colors flex items-center gap-1 shadow-xs"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve & Cold-Pack</span>
                        </button>
                      )}

                      {isPreparing && (
                        <button
                          onClick={() => handleUpdateOrderStatus(ord.id, 'courier_assigned')}
                          className="px-3.5 py-1.5 text-xs font-bold text-[#071A3D] bg-[#22C7F2] hover:bg-cyan-400 rounded-lg transition-colors flex items-center gap-1 shadow-xs"
                        >
                          <Package className="w-3.5 h-3.5" />
                          <span>Assign Courier</span>
                        </button>
                      )}

                      <button
                        onClick={() => {
                          setTrackingOrderId(ord.id);
                          setActivePage('track-order');
                        }}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Inventory Management */}
      {activeTab === 'inventory' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#071A3D]">Dispensary Inventory & Stock Controls</h2>
              <p className="text-xs text-slate-500">Toggle live medicine availability for patient discovery in the OSBRONT network.</p>
            </div>
            <span className="text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded">Simulated catalog controls</span>
          </div>

          {/* Search & Category Filter for Inventory */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={inventorySearch}
                onChange={(e) => setInventorySearch(e.target.value)}
                placeholder="Search inventory stock by name or generic molecule..."
                className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
              />
            </div>
            <select
              value={inventoryCategory}
              onChange={(e) => setInventoryCategory(e.target.value)}
              className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6] bg-white cursor-pointer"
            >
              <option value="All">All Categories</option>
              <option value="Antimalarials">Antimalarials</option>
              <option value="Diabetes">Diabetes</option>
              <option value="Antibiotics">Antibiotics</option>
              <option value="Cardiovascular">Cardiovascular</option>
              <option value="Respiratory">Respiratory</option>
              <option value="Analgesics">Analgesics</option>
              <option value="Maternal Health">Maternal Health</option>
            </select>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredMedicines.map((med) => (
              <div key={med.id} className="py-3.5 flex items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xs font-bold text-slate-900 truncate">{med.name}</h3>
                    <span className="text-[10px] text-slate-500 font-medium">({med.strength} · {med.dosageForm})</span>
                    {med.storageCondition.includes('Cold Chain') && (
                      <span className="text-[10px] text-[#0B63F6] font-semibold flex items-center gap-0.5">
                        <Thermometer className="w-3 h-3" />
                        2°C-8°C
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">{med.genericName} · {med.category}</p>
                </div>

                <div className="flex items-center gap-6 shrink-0">
                  <span className="text-xs font-mono tabular-nums text-slate-800 font-bold">
                    ₦{med.priceNGN.toLocaleString()}
                  </span>

                  <button
                    onClick={() => toggleInventoryStock(med.id)}
                    className="flex items-center gap-1.5 text-xs font-semibold focus:outline-none"
                  >
                    {med.inStock ? (
                      <span className="text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-md flex items-center gap-1 hover:bg-emerald-200 transition-colors">
                        <Check className="w-3 h-3" />
                        In Stock ({med.stockCount})
                      </span>
                    ) : (
                      <span className="text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md hover:bg-slate-200 transition-colors">
                        Marked Out of Stock
                      </span>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Analytics & Order Status Breakdown */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          {/* Order Status Distribution Strip */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-[#071A3D]">Order Lifecycle Status Breakdown</h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Placed</span>
                <span className="text-lg font-mono font-bold text-slate-800">
                  {orders.filter(o => o.status === 'placed').length}
                </span>
              </div>
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                <span className="text-amber-800 block text-[10px] uppercase font-bold">In Review</span>
                <span className="text-lg font-mono font-bold text-amber-900">
                  {orders.filter(o => o.status === 'reviewing').length}
                </span>
              </div>
              <div className="p-3 bg-blue-50 rounded-xl border border-blue-200">
                <span className="text-blue-800 block text-[10px] uppercase font-bold">Cold-Packing</span>
                <span className="text-lg font-mono font-bold text-[#0B63F6]">
                  {orders.filter(o => o.status === 'preparing').length}
                </span>
              </div>
              <div className="p-3 bg-cyan-50 rounded-xl border border-cyan-200">
                <span className="text-cyan-800 block text-[10px] uppercase font-bold">In Transit</span>
                <span className="text-lg font-mono font-bold text-cyan-900">
                  {orders.filter(o => o.status === 'in_transit' || o.status === 'courier_assigned').length}
                </span>
              </div>
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                <span className="text-emerald-800 block text-[10px] uppercase font-bold">Delivered</span>
                <span className="text-lg font-mono font-bold text-emerald-900">
                  {orders.filter(o => o.status === 'delivered').length + 184}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <OrderTrendAreaChart
              title="Apex Care Weekly Order Trend"
              subtitle="Prescription orders fulfilled across Lekki corridor"
            />
            <FulfillmentBarChart
              title="Average Dispensary Fulfillment Speed"
              subtitle="Intake to courier handover duration in minutes"
            />
          </div>
        </div>
      )}

      {/* Tab 4: Pharmacy Profile Status */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-[#071A3D]">Dispensary Accreditation & Premises Record</h2>
              <p className="text-xs text-slate-500">Official Pharmacists Council of Nigeria (PCN) registry alignment.</p>
            </div>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
              Status: Verified Active
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Premises License</span>
              <p className="font-mono font-bold text-slate-800 text-sm">PCN-DISP-2024-88912</p>
              <p className="text-slate-500">Valid through: 31 December 2026</p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Superintendent Pharmacist</span>
              <p className="font-bold text-slate-800 text-sm">Pharm. Chinedu Ezeh, B.Pharm, MPSN</p>
              <p className="text-slate-500">Council Reg: PCN/REG/44120</p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Cold-Chain Infrastructure</span>
              <p className="font-bold text-emerald-700 text-sm">2°C–8°C Calibrated Chamber</p>
              <p className="text-slate-500">Dual Solar Inverter + Dedicated Backup Generator</p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Geographic Coverage</span>
              <p className="font-bold text-slate-800 text-sm">Lagos Hub (Lekki & VI)</p>
              <p className="text-slate-500">Average courier dispatch radius: 8.5 km</p>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100">
            <span>Next Scheduled Clinical Inspection: November 2026</span>
            <button
              onClick={() => setActivePage('track-application')}
              className="text-[#0B63F6] font-semibold hover:underline"
            >
              View Full Compliance Documentation
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
