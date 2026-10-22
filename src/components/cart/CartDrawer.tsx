import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, ArrowRight, ShieldAlert, CheckCircle, FileUp, AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { orderService } from '../../services/apiAdapters';
import { FileUploadZone } from '../common/FileUploadZone';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartTotal,
    setActivePage,
    setTrackingOrderId,
    showToast,
  } = useApp();

  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [address, setAddress] = useState('14 Admiralty Way, Lekki Phase 1, Lagos, Nigeria');
  const [recipientName, setRecipientName] = useState('Adaora Okonkwo');
  const [recipientPhone, setRecipientPhone] = useState('+234 803 112 4490');
  const [paymentMethod, setPaymentMethod] = useState<'Mobile Money' | 'Card' | 'Bank Transfer' | 'Cash on Delivery'>('Mobile Money');
  const [prescriptionUploaded, setPrescriptionUploaded] = useState<{ name: string; size: string; type: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrderNumber, setCreatedOrderNumber] = useState<string>('');

  if (!isCartOpen) return null;

  const requiresPrescription = cart.some(item => item.medicine.prescriptionRequired);
  const deliveryFee = cart.length > 0 ? 1500 : 0;
  const grandTotal = cartTotal + deliveryFee;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (requiresPrescription && !prescriptionUploaded) {
      showToast('Prescription Required', 'One or more items require clinical prescription verification.', 'warning');
      return;
    }

    setIsSubmitting(true);

    try {
      const newOrder = await orderService.createSimulatedOrder({
        patientName: recipientName,
        patientPhone: recipientPhone,
        items: cart,
        subtotal: cartTotal,
        deliveryFee,
        total: grandTotal,
        paymentMethod,
        prescriptionFile: prescriptionUploaded ? {
          name: prescriptionUploaded.name,
          size: prescriptionUploaded.size,
          uploadedAt: 'Today',
        } : undefined,
        deliveryAddress: {
          id: 'addr-new',
          label: 'Delivery Address',
          recipientName,
          phoneNumber: recipientPhone,
          streetAddress: address,
          city: 'Lagos',
          state: 'Lagos State',
        }
      });

      setCreatedOrderNumber(newOrder.orderNumber);
      setTrackingOrderId(newOrder.id);
      clearCart();
      setCheckoutStep('success');
      showToast('Simulated Order Placed', `Order ${newOrder.orderNumber} dispatched to dispensary.`, 'success');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsCartOpen(false);
    setTimeout(() => {
      setCheckoutStep('cart');
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={handleClose}
        className="absolute inset-0 bg-[#071A3D]/60 backdrop-blur-xs transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          
          {/* Header */}
          <div className="px-6 py-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#071A3D]">
                {checkoutStep === 'cart'
                  ? 'Medication Cart'
                  : checkoutStep === 'checkout'
                  ? 'Simulated Order Checkout'
                  : 'Order Confirmation'}
              </h2>
              <p className="text-xs text-slate-500">
                {checkoutStep === 'cart'
                  ? `${cart.length} item${cart.length === 1 ? '' : 's'} selected`
                  : 'OSBRONT Digital Dispensing Prototype'}
              </p>
            </div>
            <button
              onClick={handleClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-md transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {checkoutStep === 'cart' ? (
              cart.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
                    <FileUp className="w-7 h-7" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-800">Your cart is empty</h3>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1 mb-6">
                    Browse the verified medicine catalog to request prescriptions or OTC healthcare supplies.
                  </p>
                  <button
                    onClick={() => {
                      setActivePage('patient-medicines');
                      handleClose();
                    }}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#0B63F6] rounded-lg hover:bg-[#0952cc] transition-colors"
                  >
                    Browse Medicine Catalog
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {requiresPrescription && (
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-bold text-amber-900">Prescription Verification Mandatory</p>
                        <p className="text-[11px] text-amber-800 mt-0.5">
                          Contains prescription-only medication. A valid doctor's prescription must be uploaded during checkout before dispensing.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Cart Items List */}
                  <div className="space-y-3">
                    {cart.map((item) => (
                      <div
                        key={item.medicine.id}
                        className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-start justify-between gap-3"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h4 className="text-xs font-bold text-slate-900 truncate">{item.medicine.name}</h4>
                            {item.medicine.prescriptionRequired && (
                              <span className="text-[10px] text-amber-700 font-semibold bg-amber-100/80 px-1.5 py-0.5 rounded">
                                Rx
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5 truncate">{item.medicine.genericName}</p>
                          <p className="text-[11px] text-[#0B63F6] font-semibold mt-1">
                            ₦{item.unitPrice.toLocaleString()} each
                          </p>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <button
                            onClick={() => removeFromCart(item.medicine.id)}
                            className="text-slate-400 hover:text-red-500 transition-colors p-1"
                            title="Remove"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <div className="flex items-center border border-slate-200 rounded-lg bg-white overflow-hidden">
                            <button
                              onClick={() => updateQuantity(item.medicine.id, item.quantity - 1)}
                              className="p-1 hover:bg-slate-100 text-slate-600 transition-colors"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 text-xs font-bold tabular-nums text-slate-800">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.medicine.id, item.quantity + 1)}
                              className="p-1 hover:bg-slate-100 text-slate-600 transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Summary */}
                  <div className="pt-4 border-t border-slate-200 space-y-2 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal</span>
                      <span className="font-mono tabular-nums">₦{cartTotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Cold-Chain Medical Dispatch</span>
                      <span className="font-mono tabular-nums">₦{deliveryFee.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-slate-900 font-bold text-sm pt-2 border-t border-slate-200">
                      <span>Estimated Total</span>
                      <span className="font-mono tabular-nums text-[#0B63F6]">₦{grandTotal.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              )
            ) : checkoutStep === 'checkout' ? (
              <form onSubmit={handlePlaceOrder} className="space-y-4">
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-[#071A3D]">
                  <p className="font-semibold">Simulated Order Demonstration</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    No real payment credentials will be requested. Submitting will register a demo order in the OSBRONT workflow.
                  </p>
                </div>

                {requiresPrescription && (
                  <div className="space-y-2 pt-1">
                    <FileUploadZone
                      label="Upload Doctor's Prescription (Required for Rx)"
                      description="Clear photo or PDF of medical prescription"
                      required={true}
                      onFileSelected={(file) => setPrescriptionUploaded(file)}
                    />
                    {!prescriptionUploaded && (
                      <p className="text-[11px] text-red-600 font-medium">
                        * Required to verify dispensation safety.
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Recipient Name</label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Phone Number</label>
                  <input
                    type="tel"
                    value={recipientPhone}
                    onChange={(e) => setRecipientPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Delivery Address</label>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0B63F6]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Payment Method (Simulated)</label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {(['Mobile Money', 'Card', 'Bank Transfer', 'Cash on Delivery'] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`p-2.5 rounded-lg border text-left font-medium transition-colors ${
                          paymentMethod === method
                            ? 'border-[#0B63F6] bg-blue-50 text-[#0B63F6]'
                            : 'border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 text-xs space-y-1.5">
                  <div className="flex justify-between text-slate-600">
                    <span>Order Subtotal</span>
                    <span className="font-mono tabular-nums">₦{cartTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Medical Delivery Fee</span>
                    <span className="font-mono tabular-nums">₦{deliveryFee.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-900 font-bold text-sm pt-1">
                    <span>Total Amount</span>
                    <span className="font-mono tabular-nums text-[#0B63F6]">₦{grandTotal.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('cart')}
                    className="flex-1 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    Back to Cart
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || (requiresPrescription && !prescriptionUploaded)}
                    className="flex-2 py-2.5 text-xs font-semibold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-lg transition-colors disabled:opacity-50"
                  >
                    {isSubmitting ? 'Transmitting Order...' : 'Confirm Simulated Order'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center py-10 space-y-4">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#071A3D]">Prescription Order Logged</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Reference: <strong className="font-mono text-slate-800">{createdOrderNumber}</strong>
                  </p>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-left text-xs space-y-1 text-slate-600">
                  <p><strong>Status:</strong> Dispatched to Clinical Dispensary Review</p>
                  <p><strong>Estimated Arrival:</strong> 35 - 45 Minutes</p>
                  <p><strong>Cold-Chain:</strong> Real-time temperature sensor assigned</p>
                </div>
                <div className="pt-2 flex flex-col gap-2">
                  <button
                    onClick={() => {
                      setActivePage('track-order');
                      handleClose();
                    }}
                    className="w-full py-2.5 text-xs font-semibold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-lg transition-colors"
                  >
                    Track Live Prescription Delivery
                  </button>
                  <button
                    onClick={handleClose}
                    className="w-full py-2 text-xs font-medium text-slate-500 hover:text-slate-800"
                  >
                    Close Drawer
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Footer Controls for Cart step */}
          {checkoutStep === 'cart' && cart.length > 0 && (
            <div className="p-6 bg-slate-50 border-t border-slate-200 space-y-2">
              <button
                onClick={() => setCheckoutStep('checkout')}
                className="w-full py-3 px-4 text-xs font-bold text-white bg-[#0B63F6] hover:bg-[#0952cc] rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={clearCart}
                className="w-full text-center text-[11px] text-slate-400 hover:text-red-500 transition-colors"
              >
                Clear Cart
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
