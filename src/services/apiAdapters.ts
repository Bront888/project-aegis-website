/**
 * OSBRONT API Adapters & Service Interfaces
 *
 * Implements typed interfaces for future FastAPI integration.
 * In development mode, these adapters resolve using development fixtures from mockData.ts
 * while preserving the exact async Promise and data contract expected from FastAPI.
 */

import { API_CONFIG, getAuthHeaders } from './apiConfig';
import {
  Medicine,
  PharmacyPartner,
  CourierPartner,
  Order,
  PartnerApplication,
  PlatformStats,
  UserSession,
  OrderStatus
} from '../types';
import {
  DEMO_MEDICINES,
  DEMO_PHARMACIES,
  DEMO_COURIERS,
  DEMO_ORDERS,
  DEMO_APPLICATIONS,
  DEMO_PLATFORM_STATS
} from '../data/mockData';

// Local storage simulated session key
const SESSION_STORAGE_KEY = 'osbront_demo_session';
const ORDERS_STORAGE_KEY = 'osbront_demo_orders';
const APPS_STORAGE_KEY = 'osbront_demo_applications';

let ordersMemory: Order[] = [...DEMO_ORDERS];
let appsMemory: PartnerApplication[] = [...DEMO_APPLICATIONS];

function getStoredOrders(): Order[] {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    }
  } catch {
    // fallback
  }
  return ordersMemory;
}

function saveOrders(orders: Order[]): void {
  ordersMemory = orders;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    }
  } catch {
    // ignore
  }
}

function getStoredApplications(): PartnerApplication[] {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(APPS_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    }
  } catch {
    // fallback
  }
  return appsMemory;
}

function saveApplications(apps: PartnerApplication[]): void {
  appsMemory = apps;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(APPS_STORAGE_KEY, JSON.stringify(apps));
    }
  } catch {
    // ignore
  }
}

export const authService = {
  async getStoredSession(): Promise<UserSession | null> {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  async login(email: string, role: UserSession['role'], customName?: string): Promise<UserSession> {
    // Simulated auth resolution with clear prototype notice
    const defaultNames: Record<UserSession['role'], string> = {
      patient: 'Adaora Okonkwo',
      pharmacy: 'Pharm. Chinedu Ezeh (Apex Care)',
      courier: 'Ibrahim Babatunde (Cold-Chain Rider)',
      admin: 'OSBRONT Regional Operations Desk',
      guest: 'Guest Visitor',
    };

    const session: UserSession = {
      id: `usr-${Math.random().toString(36).substring(2, 9)}`,
      name: customName || defaultNames[role] || 'OSBRONT User',
      email: email || `${role}@osbront.africa`,
      role,
      isSimulated: true,
      token: 'jwt-simulated-token-fastapi-placeholder',
    };
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      }
    } catch {
      // ignore
    }
    return session;
  },

  async registerPatient(data: { name: string; email: string; phone: string }): Promise<UserSession> {
    const session: UserSession = {
      id: `pat-${Date.now()}`,
      name: data.name,
      email: data.email,
      role: 'patient',
      isSimulated: true,
      token: 'jwt-simulated-token-fastapi-placeholder',
    };
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // ignore
    }
    return session;
  },

  async logout(): Promise<void> {
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // ignore
    }
  }
};

export const catalogService = {
  async getMedicines(params?: {
    search?: string;
    category?: string;
    requiresPrescription?: boolean;
    storageCondition?: string;
    strength?: string;
    dosageForm?: string;
    inStockOnly?: boolean;
  }): Promise<Medicine[]> {
    let list = [...DEMO_MEDICINES];
    if (params?.search) {
      const q = params.search.toLowerCase();
      list = list.filter(
        m => m.name.toLowerCase().includes(q) ||
             m.genericName.toLowerCase().includes(q) ||
             m.activeIngredients.toLowerCase().includes(q) ||
             m.strength.toLowerCase().includes(q)
      );
    }
    if (params?.category && params.category !== 'All') {
      list = list.filter(m => m.category === params.category);
    }
    if (params?.requiresPrescription !== undefined) {
      list = list.filter(m => m.prescriptionRequired === params.requiresPrescription);
    }
    if (params?.dosageForm && params.dosageForm !== 'All') {
      list = list.filter(m => m.dosageForm === params.dosageForm);
    }
    if (params?.strength && params.strength !== 'All') {
      list = list.filter(m => m.strength.toLowerCase().includes(params.strength!.toLowerCase()));
    }
    if (params?.inStockOnly) {
      list = list.filter(m => m.inStock && m.stockCount > 0);
    }
    if (params?.storageCondition && params.storageCondition !== 'All') {
      list = list.filter(m => m.storageCondition === params.storageCondition);
    }
    return list;
  },

  async getMedicineById(id: string): Promise<Medicine | null> {
    return DEMO_MEDICINES.find(m => m.id === id) || null;
  },

  async getPharmacies(params?: { search?: string; city?: string; is24Hours?: boolean }): Promise<PharmacyPartner[]> {
    let list = [...DEMO_PHARMACIES];
    if (params?.search) {
      const q = params.search.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(q) || p.address.toLowerCase().includes(q));
    }
    if (params?.city && params.city !== 'All') {
      list = list.filter(p => p.city === params.city);
    }
    if (params?.is24Hours) {
      list = list.filter(p => p.is24Hours);
    }
    return list;
  },

  async getPharmacyById(id: string): Promise<PharmacyPartner | null> {
    return DEMO_PHARMACIES.find(p => p.id === id) || null;
  }
};

export const orderService = {
  async getOrders(): Promise<Order[]> {
    return getStoredOrders();
  },

  async getOrderById(id: string): Promise<Order | null> {
    const orders = getStoredOrders();
    return orders.find(o => o.id === id || o.orderNumber === id) || null;
  },

  async createSimulatedOrder(orderData: Partial<Order>): Promise<Order> {
    const orders = getStoredOrders();
    const newOrderNumber = `OSB-ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: newOrderNumber,
      patientId: orderData.patientId || 'pat-001',
      patientName: orderData.patientName || 'Adaora Okonkwo',
      patientPhone: orderData.patientPhone || '+234 803 112 4490',
      items: orderData.items || [],
      subtotal: orderData.subtotal || 0,
      deliveryFee: orderData.deliveryFee || 1500,
      total: orderData.total || 0,
      status: 'placed',
      createdAt: new Date().toISOString(),
      estimatedDelivery: '35 - 45 mins',
      deliveryAddress: orderData.deliveryAddress || {
        id: 'addr-default',
        label: 'Primary Delivery Address',
        recipientName: orderData.patientName || 'Adaora Okonkwo',
        phoneNumber: orderData.patientPhone || '+234 803 112 4490',
        streetAddress: '12 Medical Drive, Victoria Island',
        city: 'Lagos',
        state: 'Lagos State',
      },
      pharmacy: orderData.pharmacy || {
        id: 'ph-lagos-01',
        name: 'Apex Care Pharmacy & Dispensary',
        address: '14 Admiralty Way, Lekki Phase 1',
        phone: '+234 803 555 0192',
      },
      courier: {
        id: 'cr-lag-01',
        name: 'Ibrahim Babatunde',
        phone: '+234 812 889 0014',
        vehicle: 'Motorcycle (Cold-Chain Insulated)',
        plateNumber: 'LSR-442-AA',
        temperatureCelsius: 4.0,
      },
      paymentMethod: orderData.paymentMethod || 'Mobile Money',
      paymentStatus: 'simulated',
      prescriptionFile: orderData.prescriptionFile,
      timeline: [
        {
          status: 'placed',
          title: 'Order Placed',
          description: 'Simulated order created. Forwarded to licensed dispensary.',
          timestamp: 'Just now',
          completed: true,
        },
        {
          status: 'reviewing',
          title: 'Pharmacist Review',
          description: 'Clinical safety check and prescription validation.',
          timestamp: 'Pending',
          completed: false,
        },
        {
          status: 'preparing',
          title: 'Dispensing & Cold-Pack Seal',
          description: 'Medication secured with clinical tamper-evident seal.',
          timestamp: 'Pending',
          completed: false,
        },
        {
          status: 'courier_assigned',
          title: 'Courier Dispatched',
          description: 'Assigned to certified cold-chain courier.',
          timestamp: 'Pending',
          completed: false,
        },
        {
          status: 'in_transit',
          title: 'Out for Delivery',
          description: 'Continuous temperature logging active.',
          timestamp: 'Pending',
          completed: false,
        },
        {
          status: 'delivered',
          title: 'Delivered',
          description: 'Secure handover with OTP verification.',
          timestamp: 'Pending',
          completed: false,
        },
      ]
    };

    const updated = [newOrder, ...orders];
    saveOrders(updated);
    return newOrder;
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order | null> {
    const orders = getStoredOrders();
    const idx = orders.findIndex(o => o.id === orderId);
    if (idx === -1) return null;

    const order = { ...orders[idx], status };
    // update timeline accordingly
    const statusIdxMap: Record<OrderStatus, number> = {
      placed: 0,
      reviewing: 1,
      preparing: 2,
      courier_assigned: 3,
      in_transit: 4,
      delivered: 5,
      cancelled: -1,
    };

    const targetIdx = statusIdxMap[status];
    if (targetIdx >= 0) {
      order.timeline = order.timeline.map((evt, i) => ({
        ...evt,
        completed: i <= targetIdx,
        timestamp: i === targetIdx ? 'Updated just now' : evt.timestamp,
      }));
    }

    orders[idx] = order;
    saveOrders(orders);
    return order;
  }
};

export const applicationService = {
  async getApplications(): Promise<PartnerApplication[]> {
    return getStoredApplications();
  },

  async getApplicationByReference(referenceNumber: string): Promise<PartnerApplication | null> {
    const apps = getStoredApplications();
    const cleanRef = referenceNumber.trim().toUpperCase();
    return apps.find(a => a.referenceNumber.toUpperCase() === cleanRef) || null;
  },

  async submitApplication(data: {
    applicantType: 'pharmacy' | 'courier';
    applicantName: string;
    contactEmail: string;
    contactPhone: string;
    formData: Record<string, any>;
    documents: any[];
  }): Promise<PartnerApplication> {
    const apps = getStoredApplications();
    const prefix = data.applicantType === 'pharmacy' ? 'OSB-PH' : 'OSB-CR';
    const year = new Date().getFullYear();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const referenceNumber = `${prefix}-${year}-${randomNum}`;

    const newApp: PartnerApplication = {
      id: `app-${Date.now()}`,
      referenceNumber,
      applicantType: data.applicantType,
      applicantName: data.applicantName,
      contactEmail: data.contactEmail,
      contactPhone: data.contactPhone,
      status: 'submitted',
      submittedAt: new Date().toISOString(),
      lastUpdatedAt: new Date().toISOString(),
      stepCurrent: data.applicantType === 'pharmacy' ? 6 : 5,
      stepTotal: data.applicantType === 'pharmacy' ? 6 : 5,
      formData: data.formData,
      documents: data.documents.map((d, i) => ({
        id: `doc-${i + 1}`,
        name: d.name,
        type: d.type || 'Document',
        required: true,
        status: 'uploaded',
        uploadedAt: 'Today',
      })),
      reviewerFeedback: 'Application received and assigned to OSBRONT clinical compliance desk.',
      isSimulated: true,
    };

    const updated = [newApp, ...apps];
    saveApplications(updated);
    return newApp;
  }
};

export const analyticsService = {
  async getPlatformStats(): Promise<PlatformStats> {
    return DEMO_PLATFORM_STATS;
  }
};
