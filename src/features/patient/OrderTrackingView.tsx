import React, { useState, useEffect } from 'react';
import {
  Search,
  Truck,
  Building2,
  Phone,
  Thermometer,
  ShieldCheck,
  CheckCircle2,
  Clock,
  MapPin,
  FileText,
  AlertCircle
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Order } from '../../types';
import { orderService } from '../../services/apiAdapters';
import { OrderTimeline } from '../../components/common/OrderTimeline';

export const OrderTrackingView: React.FC = () => {
  const { trackingOrderId, setTrackingOrderId, setActivePage } = useApp();

  const [searchCode, setSearchCode] = useState(trackingOrderId || 'ord-8821');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (trackingOrderId) {
      loadOrder(trackingOrderId);
    } else {
      loadOrder('ord-8821');
    }
  }, [trackingOrderId]);

  const loadOrder = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const found = await orderService.getOrderById(id);
      if (found) {
        setOrder(found);
      } else {
        setError('No order found with the provided reference number.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchCode.trim()) return;
    loadOrder(searchCode.trim());
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header and Lookup */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#071A3D] tracking-tight">
            Prescription Delivery Tracking
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time cold-chain telemetry and dispensary chain-of-custody.
          </p>
        </div>

        {/* Search bar */}
        <form onSubmit={handleSearch} className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
              placeholder="e.g. OSB-ORD-2026-8821"
              className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6] font-mono"
            />
          </div>
          <button
            type="submit"
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0B63F6] rounded-lg hover:bg-[#0952cc] transition-colors"
          >
            Track
          </button>
        </form>
      </div>

      {loading ? (
        <div className="py-16 text-center text-xs text-slate-400">Loading live tracking telemetry...</div>
      ) : error || !order ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <AlertCircle className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">Order Not Located</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">{error}</p>
          <button
            onClick={() => {
              setSearchCode('ord-8821');
              loadOrder('ord-8821');
            }}
            className="px-4 py-2 text-xs font-semibold text-[#0B63F6] bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
          >
            Load Sample In-Transit Order
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Timeline & Route Simulation (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Status Card */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-[#071A3D] font-mono">{order.orderNumber}</h2>
                    <span className="text-xs font-bold text-[#0B63F6] bg-blue-50 px-2 py-0.5 rounded border border-blue-200 capitalize">
                      {order.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Estimated Arrival: <strong className="text-slate-800 font-semibold">{order.estimatedDelivery}</strong>
                  </p>
                </div>

                {order.courier?.temperatureCelsius !== undefined && (
                  <div className="flex items-center gap-2 p-2 bg-blue-50 border border-blue-200 rounded-xl text-xs">
                    <Thermometer className="w-4 h-4 text-[#0B63F6]" />
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block font-semibold">Sensor Telemetry</span>
                      <span className="font-mono tabular-nums font-bold text-[#0B63F6]">
                        {order.courier.temperatureCelsius}°C (Target: 2°C - 8°C)
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Stepper Timeline */}
              <OrderTimeline
                timeline={order.timeline}
                currentStatus={order.status}
                courierTemperature={order.courier?.temperatureCelsius}
              />
            </div>

            {/* Simulated Live Route Map View */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#071A3D]">Dispatch Corridor</h3>
                <span className="text-[11px] text-slate-400">Simulated Corridor Route</span>
              </div>

              {/* Map Illustration Box */}
              <div className="relative rounded-xl bg-slate-900 h-44 overflow-hidden flex items-center justify-center p-4">
                {/* SVG Route Visualization */}
                <svg className="w-full h-full opacity-80" viewBox="0 0 400 150">
                  <path
                    d="M 40 80 Q 150 20 220 90 T 360 60"
                    fill="none"
                    stroke="#22C7F2"
                    strokeWidth="3"
                    strokeDasharray="6 4"
                  />
                  {/* Pharmacy Node */}
                  <circle cx="40" cy="80" r="7" fill="#0B63F6" />
                  <text x="40" y="110" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold">
                    Dispensary
                  </text>

                  {/* Courier In Transit Node */}
                  <circle cx="220" cy="90" r="9" fill="#22C7F2" className="animate-pulse" />
                  <text x="220" y="125" textAnchor="middle" fill="#22C7F2" fontSize="10" fontWeight="bold">
                    Courier En Route (4.2°C)
                  </text>

                  {/* Destination Node */}
                  <circle cx="360" cy="60" r="7" fill="#10B981" />
                  <text x="360" y="90" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold">
                    Destination
                  </text>
                </svg>

                <div className="absolute bottom-3 left-3 bg-[#071A3D]/80 backdrop-blur-xs text-white text-[11px] px-2.5 py-1 rounded">
                  Lekki Phase 1 ➔ Ikoyi Corridor (Lagos Hub)
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Courier, Pharmacy & Medication Details (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Courier Card */}
            {order.courier && (
              <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <Truck className="w-4 h-4 text-[#0B63F6]" />
                  <span>Assigned Cold-Chain Courier</span>
                </div>

                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-bold text-[#071A3D]">{order.courier.name}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{order.courier.vehicle}</p>
                    <p className="text-xs font-mono text-slate-700 mt-0.5">Plate: {order.courier.plateNumber}</p>
                  </div>
                  <a
                    href={`tel:${order.courier.phone}`}
                    className="p-2 text-xs font-bold text-[#0B63F6] bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call Courier</span>
                  </a>
                </div>
              </div>
            )}

            {/* Pharmacy Card */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <Building2 className="w-4 h-4 text-[#0B63F6]" />
                <span>Dispensing Pharmacy</span>
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#071A3D]">{order.pharmacy.name}</h4>
                <p className="text-xs text-slate-500 mt-0.5">{order.pharmacy.address}</p>
                <p className="text-xs text-slate-600 mt-1">{order.pharmacy.phone}</p>
              </div>
            </div>

            {/* Medication Package Items */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Medication Package</h3>

              <div className="space-y-2.5">
                {order.items.map((item, i) => (
                  <div key={i} className="flex justify-between items-start text-xs border-b border-slate-100 pb-2">
                    <div>
                      <p className="font-bold text-slate-800">{item.medicine.name}</p>
                      <p className="text-[11px] text-slate-500">{item.medicine.genericName} · {item.quantity} unit(s)</p>
                    </div>
                    <span className="font-mono tabular-nums text-slate-700 font-semibold">
                      ₦{(item.unitPrice * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2 text-xs space-y-1 text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">₦{order.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Cold-Chain Transit Fee</span>
                  <span className="font-mono tabular-nums">₦{order.deliveryFee.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-bold text-sm text-[#071A3D] pt-2 border-t border-slate-200">
                  <span>Total (Paid via {order.paymentMethod})</span>
                  <span className="font-mono tabular-nums text-[#0B63F6]">₦{order.total.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Delivery Destination */}
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-slate-700">
                <MapPin className="w-3.5 h-3.5 text-[#0B63F6]" />
                <span>Delivery Address</span>
              </div>
              <p className="text-slate-800 font-medium">{order.deliveryAddress.recipientName} ({order.deliveryAddress.phoneNumber})</p>
              <p className="text-slate-600">{order.deliveryAddress.streetAddress}, {order.deliveryAddress.city}</p>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
