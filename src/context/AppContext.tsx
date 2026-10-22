import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserRole, UserSession, Medicine, Order, OrderItem } from '../types';
import { authService, orderService } from '../services/apiAdapters';

export type ActivePage =
  | 'home'
  | 'how-it-works'
  | 'patient-medicines'
  | 'patient-pharmacies'
  | 'patient-dashboard'
  | 'pharmacy-portal'
  | 'pharmacy-register'
  | 'courier-portal'
  | 'courier-register'
  | 'track-application'
  | 'track-order'
  | 'about'
  | 'admin-analytics';

export interface CartItem extends OrderItem {}

interface AppContextType {
  // Navigation & Role
  activePage: ActivePage;
  setActivePage: (page: ActivePage) => void;
  currentUser: UserSession | null;
  setCurrentUser: (user: UserSession | null) => void;
  switchRole: (role: UserRole, customName?: string, customEmail?: string) => Promise<void>;
  logout: () => Promise<void>;

  // Cart
  cart: CartItem[];
  addToCart: (medicine: Medicine, qty?: number) => void;
  removeFromCart: (medicineId: string) => void;
  updateQuantity: (medicineId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;

  // Selected Entities
  selectedMedicine: Medicine | null;
  setSelectedMedicine: (med: Medicine | null) => void;
  trackingOrderId: string | null;
  setTrackingOrderId: (id: string | null) => void;
  trackingAppRef: string | null;
  setTrackingAppRef: (ref: string | null) => void;

  // Auth Modals
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  authModalRole: UserRole;
  setAuthModalRole: (role: UserRole) => void;
  authModalMode: 'login' | 'register';
  setAuthModalMode: (mode: 'login' | 'register') => void;

  // Global Notification / Toast
  toastMessage: { title: string; message: string; type: 'success' | 'info' | 'warning' } | null;
  showToast: (title: string, message: string, type?: 'success' | 'info' | 'warning') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);

  // Cart state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Selected Entities
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>('ord-8821');
  const [trackingAppRef, setTrackingAppRef] = useState<string | null>('OSB-PH-2026-8492');

  // Auth Modals
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalRole, setAuthModalRole] = useState<UserRole>('patient');
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');

  // Toast
  const [toastMessage, setToastMessage] = useState<{
    title: string;
    message: string;
    type: 'success' | 'info' | 'warning';
  } | null>(null);

  const showToast = (title: string, message: string, type: 'success' | 'info' | 'warning' = 'info') => {
    setToastMessage({ title, message, type });
    setTimeout(() => {
      setToastMessage(prev => (prev?.title === title ? null : prev));
    }, 4500);
  };

  // Restore stored session on mount
  useEffect(() => {
    authService.getStoredSession().then(session => {
      if (session) {
        setCurrentUser(session);
      }
    });
  }, []);

  const switchRole = async (role: UserRole, customName?: string, customEmail?: string) => {
    if (role === 'guest') {
      await authService.logout();
      setCurrentUser(null);
      setActivePage('home');
      showToast('Switched to Public View', 'Browsing as visitor.');
      return;
    }
    const session = await authService.login(customEmail || `${role}@osbront.africa`, role, customName);
    setCurrentUser(session);
    if (role === 'patient') {
      setActivePage('patient-dashboard');
      showToast('Simulated Patient Session', `Routed to Patient Dashboard as ${session.name}.`);
    } else if (role === 'pharmacy') {
      setActivePage('pharmacy-portal');
      showToast('Simulated Pharmacy Session', `Routed to Dispensary Console as ${session.name}.`);
    } else if (role === 'courier') {
      setActivePage('courier-portal');
      showToast('Simulated Courier Session', `Routed to Courier Dispatch as ${session.name}.`);
    } else if (role === 'admin') {
      setActivePage('admin-analytics');
      showToast('Simulated Admin Session', 'Viewing platform analytics overview.');
    }
  };

  const logout = async () => {
    await authService.logout();
    setCurrentUser(null);
    setActivePage('home');
    showToast('Signed Out', 'You have returned to public guest mode.');
  };

  // Cart operations
  const addToCart = (medicine: Medicine, qty: number = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.medicine.id === medicine.id);
      if (existing) {
        return prev.map(item =>
          item.medicine.id === medicine.id
            ? { ...item, quantity: item.quantity + qty }
            : item
        );
      }
      return [...prev, { medicine, quantity: qty, unitPrice: medicine.priceNGN }];
    });
    showToast('Added to Cart', `${medicine.name} added.`, 'success');
  };

  const removeFromCart = (medicineId: string) => {
    setCart(prev => prev.filter(item => item.medicine.id !== medicineId));
  };

  const updateQuantity = (medicineId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(medicineId);
      return;
    }
    setCart(prev =>
      prev.map(item =>
        item.medicine.id === medicineId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => setCart([]);

  const cartTotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <AppContext.Provider
      value={{
        activePage,
        setActivePage,
        currentUser,
        setCurrentUser,
        switchRole,
        logout,
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal,
        cartCount,
        isCartOpen,
        setIsCartOpen,
        selectedMedicine,
        setSelectedMedicine,
        trackingOrderId,
        setTrackingOrderId,
        trackingAppRef,
        setTrackingAppRef,
        authModalOpen,
        setAuthModalOpen,
        authModalRole,
        setAuthModalRole,
        authModalMode,
        setAuthModalMode,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
