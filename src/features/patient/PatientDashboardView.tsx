import React, { useState, useEffect } from 'react';
import {
  User,
  ShoppingBag,
  Clock,
  MapPin,
  Bell,
  ChevronRight,
  Plus,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  FileText,
  AlertCircle,
  Building2,
  Thermometer,
  Search
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Order } from '../../types';
import { orderService } from '../../services/apiAdapters';
import { OrderTimeline } from '../../components/common/OrderTimeline';

export const PatientDashboardView: React.FC = () => {
  const { setActivePage, setTrackingOrderId, setIsCartOpen, cartCount, showToast, currentUser } = useApp();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Saved Delivery Addresses (Simulated)
  const [addresses, setAddresses] = useState([
    {
      id: 'addr-1',
      label: 'Home Residence',
      recipientName: 'Adaora Okonkwo',
      phone: '+234 803 112 4490',
      address: 'Flat 4B, Oceanview Towers, 22 Glover Road, Ikoyi, Lagos',
      isDefault: true,
    },
    {
      id: 'addr-2',
      label: 'Work / Office',
      recipientName: 'Adaora Okonkwo',
      phone: '+234 803 112 4490',
      address: 'Floor 7, Standard Chartered Building, Victoria Island, Lagos',
      isDefault: false,
    }
  ]);

  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newStreet, setNewStreet] = useState('');

  useEffect(() => {
    orderService.getOrders().then((data) => {
      setOrders(data);
      setLoading(false);
    });
  }, []);

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel || !newStreet) return;
    const newAddr = {
      id: `addr-${Date.now()}`,
      label: newLabel,
      recipientName: currentUser?.name || 'Adaora Okonkwo',
      phone: '+234 803 112 4490',
      address: newStreet,
      isDefault: false,
    };
    setAddresses([...addresses, newAddr]);
    setNewLabel('');
    setNewStreet('');
    setIsAddingAddress(false);
    showToast('Address Saved', 'New delivery location added to your profile.', 'success');
  };

  const handleTrackOrder = (orderId: string) => {
    setTrackingOrderId(orderId);
    setActivePage('track-order');
  };

  const activeInTransitOrder = orders.find(o => o.status === 'in_transit' || o.status === 'courier_assigned');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#071A3D] to-[#0B63F6] rounded-2xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-[#22C7F2] text-xs font-semibold">
            <span>Verified Patient Account</span>
            <span aria-hidden="true">·</span>
            <span>Simulated Prototype Session</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {currentUser?.name || 'Adaora Okonkwo'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 max-w-xl">
            Order authentic medications from accredited dispensaries, manage verified delivery addresses, and track active cold-chain runs.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          <button
            onClick={() => setActivePage('patient-medicines')}
            className="px-4 py-2.5 text-xs font-bold text-[#071A3D] bg-white hover:bg-slate-100 rounded-xl transition-colors shadow-sm flex items-center gap-1.5"
          >
            <Search className="w-4 h-4 text-[#0B63F6]" />
            <span>Find Medicines</span>
          </button>
          <button
            onClick={() => setIsCartOpen(true)}
            className="px-4 py-2.5 text-xs font-bold text-white bg-white/20 hover:bg-white/30 rounded-xl transition-colors flex items-center gap-1.5 border border-white/20"
          >
            <ShoppingBag className="w-4 h-4 text-[#22C7F2]" />
            <span>View Cart ({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Quick Access Feature Hub */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => setActivePage('patient-medicines')}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-[#0B63F6]/60 cursor-pointer transition-all shadow-xs group"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0B63F6] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
            <Search className="w-5 h-5" />
          </div>
          <h3 className="text-xs font-bold text-[#071A3D]">Medicine Discovery</h3>
          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
            Search verified medications by molecule, strength, and dosage form.
          </p>
        </div>

        <div
          onClick={() => setActivePage('patient-pharmacies')}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-[#0B63F6]/60 cursor-pointer transition-all shadow-xs group"
        >
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
            <Building2 className="w-5 h-5" />
          </div>
          <h3 className="text-xs font-bold text-[#071A3D]">Accredited Pharmacies</h3>
          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
            Browse licensed physical dispensaries with 24/7 cold-chain capability.
          </p>
        </div>

        <div
          onClick={() => setIsCartOpen(true)}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-[#0B63F6]/60 cursor-pointer transition-all shadow-xs group"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <h3 className="text-xs font-bold text-[#071A3D]">Prescription Cart & Checkout</h3>
          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
            Review selected medicines, upload doctor prescriptions, and simulate order dispatch.
          </p>
        </div>

        <div
          onClick={() => setActivePage('track-order')}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-[#0B63F6]/60 cursor-pointer transition-all shadow-xs group"
        >
          <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
            <Clock className="w-5 h-5" />
          </div>
          <h3 className="text-xs font-bold text-[#071A3D]">Live Order Timeline</h3>
          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
            Track real-time courier route and continuous 2°C–8°C temperature telemetry.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main 2-column: Active Tracking & Orders */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Active Order Spotlight with Mini-Timeline */}
          {activeInTransitOrder && (
            <div className="bg-white rounded-2xl p-6 border-2 border-[#0B63F6]/30 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold font-mono text-[#071A3D]">{activeInTransitOrder.orderNumber}</span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-100 text-[#0B63F6]">
                      {activeInTransitOrder.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Estimated Arrival: <strong>{activeInTransitOrder.estimatedDelivery}</strong>
                  </p>
                </div>

                {activeInTransitOrder.courier?.temperatureCelsius !== undefined && (
                  <div className="flex items-center gap-2 text-xs bg-blue-50 text-[#0B63F6] px-3 py-1 rounded-lg border border-blue-200">
                    <Thermometer className="w-4 h-4" />
                    <span>Cold Chain: <strong>{activeInTransitOrder.courier.temperatureCelsius}°C (Optimal)</strong></span>
                  </div>
                )}
              </div>

              {/* Embedded Timeline */}
              <OrderTimeline
                timeline={activeInTransitOrder.timeline}
                currentStatus={activeInTransitOrder.status}
                courierTemperature={activeInTransitOrder.courier?.temperatureCelsius}
              />

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => handleTrackOrder(activeInTransitOrder.id)}
                  className="px-4 py-2 text-xs font-bold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
                >
                  <span>Open Full Live Tracking Map</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Recent Orders Section */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#071A3D]">Prescription & Medication History</h2>
                <p className="text-xs text-slate-500">Live order status and cold-chain temperature telemetry</p>
              </div>
              <button
                onClick={() => setActivePage('patient-medicines')}
                className="text-xs font-semibold text-[#0B63F6] hover:underline"
              >
                Find Medicines
              </button>
            </div>

            {loading ? (
              <div className="py-8 text-center text-xs text-slate-400">Loading orders...</div>
            ) : orders.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">No orders placed yet.</div>
            ) : (
              <div className="space-y-3">
                {orders.map((ord) => {
                  const isInTransit = ord.status === 'in_transit';
                  const isDelivered = ord.status === 'delivered';

                  return (
                    <div
                      key={ord.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:border-[#0B63F6]/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-[#071A3D] font-mono">{ord.orderNumber}</span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded capitalize ${
                              isInTransit
                                ? 'bg-blue-100 text-[#0B63F6]'
                                : isDelivered
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {ord.status.replace('_', ' ')}
                          </span>
                          {ord.courier?.temperatureCelsius !== undefined && (
                            <span className="text-[10px] font-mono text-[#0B63F6] bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                              {ord.courier.temperatureCelsius}°C Cold Chain
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-600">
                          {ord.items.map((i) => `${i.quantity}x ${i.medicine.name}`).join(', ')}
                        </p>

                        <div className="text-[11px] text-slate-400 flex items-center gap-3">
                          <span>{ord.pharmacy.name}</span>
                          <span>·</span>
                          <span className="font-mono tabular-nums text-slate-700 font-semibold">
                            ₦{ord.total.toLocaleString()}
                          </span>
                          <span>·</span>
                          <span>{ord.estimatedDelivery}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleTrackOrder(ord.id)}
                        className="px-4 py-2 text-xs font-bold text-[#0B63F6] bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors flex items-center justify-center gap-1.5 shrink-0 self-start sm:self-auto"
                      >
                        <span>Track Details</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Clinical Health Reminders */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-[#071A3D]">Clinical Dispensing Reminders</h3>
            <div className="space-y-2 text-xs">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-start gap-2.5 text-[#071A3D]">
                <ShieldCheck className="w-4 h-4 text-[#0B63F6] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Prescription Refill Window: Humulin N</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Your scheduled 30-day insulin refill is approaching in 5 days. Confirm dispensary cold-storage reservation.
                  </p>
                </div>
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-2.5 text-emerald-950">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Dispensary Audit Completed</p>
                  <p className="text-[11px] text-emerald-800 mt-0.5">
                    Order #OSB-ORD-2026-8819 delivered on-time with zero thermal excursion recorded.
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Profile & Addresses */}
        <div className="space-y-6">
          
          {/* Saved Addresses Card */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#071A3D]">Delivery Addresses</h3>
              <button
                onClick={() => setIsAddingAddress(!isAddingAddress)}
                className="text-xs font-semibold text-[#0B63F6] hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>

            {isAddingAddress && (
              <form onSubmit={handleAddAddress} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <input
                  type="text"
                  placeholder="Label (e.g. Clinic, Office)"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                  required
                />
                <textarea
                  rows={2}
                  placeholder="Full street address and city..."
                  value={newStreet}
                  onChange={(e) => setNewStreet(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                  required
                />
                <div className="flex gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 py-1.5 text-xs font-semibold text-white bg-[#0B63F6] rounded-lg"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingAddress(false)}
                    className="px-2 py-1.5 text-xs text-slate-500 hover:text-slate-700"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2.5">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#071A3D]">{addr.label}</span>
                    {addr.isDefault && (
                      <span className="text-[10px] text-[#0B63F6] bg-blue-50 px-1.5 py-0.5 rounded font-semibold border border-blue-200">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-slate-600 leading-relaxed">{addr.address}</p>
                  <p className="text-[11px] text-slate-400">{addr.phone}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Account & Privacy Summary */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-3 text-xs">
            <h3 className="text-sm font-bold text-[#071A3D]">Health Identity & Privacy</h3>
            <p className="text-slate-600 leading-relaxed">
              Medical records, doctor prescriptions, and delivery addresses are encrypted and safeguarded adhering to national patient confidentiality guidelines.
            </p>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span>FastAPI Backend Ready</span>
              <span className="text-emerald-600 font-semibold">RBAC Verified</span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
