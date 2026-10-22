/**
 * OSBRONT Platform Types & Domain Contracts
 * "Every Life Within Reach"
 */

export type UserRole = 'guest' | 'patient' | 'pharmacy' | 'courier' | 'admin';

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  isSimulated: boolean;
  token?: string; // JWT token placeholder for future FastAPI auth
}

export interface Medicine {
  id: string;
  name: string;
  genericName: string;
  category: 'Antibiotics' | 'Cardiovascular' | 'Antimalarials' | 'Diabetes' | 'Analgesics' | 'Maternal Health' | 'Respiratory' | 'Vitamins';
  strength: string; // e.g. "500mg", "10mg/5ml"
  dosageForm: 'Tablet' | 'Capsule' | 'Syrup' | 'Injection' | 'Inhaler' | 'Suspension';
  description: string;
  activeIngredients: string;
  prescriptionRequired: boolean;
  priceNGN: number; // Currency in NGN / African regional equivalent
  priceUSD: number;
  inStock: boolean;
  stockCount: number;
  pharmacyId: string;
  pharmacyName: string;
  storageCondition: 'Room Temperature' | 'Cold Chain (2°C - 8°C)' | 'Protected from Light';
  manufacturer: string;
  nafdacRegNo?: string; // Regulatory approval registration example
}

export interface PharmacyPartner {
  id: string;
  name: string;
  licenseNumber: string;
  superintendentPharmacist: string;
  pharmacistCouncilReg: string;
  address: string;
  city: string;
  state: string;
  country: string;
  phone: string;
  email: string;
  operatingHours: string;
  is24Hours: boolean;
  isVerified: boolean;
  rating: number;
  reviewsCount: number;
  hasColdChainStorage: boolean;
  estimatedDeliveryMin: number;
}

export interface CourierPartner {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  city: string;
  vehicleType: 'Motorcycle' | 'Bicycle' | 'Electric Scooter' | 'Van';
  plateNumber: string;
  licenseNumber: string;
  isColdChainCertified: boolean;
  rating: number;
  completedDeliveries: number;
  isActive: boolean;
  currentZone: string;
}

export type OrderStatus =
  | 'placed'
  | 'reviewing'
  | 'preparing'
  | 'courier_assigned'
  | 'in_transit'
  | 'delivered'
  | 'cancelled';

export interface OrderItem {
  medicine: Medicine;
  quantity: number;
  unitPrice: number;
}

export interface OrderTimelineEvent {
  status: OrderStatus;
  title: string;
  description: string;
  timestamp: string;
  completed: boolean;
}

export interface DeliveryAddress {
  id: string;
  label: string; // e.g., "Home", "Office", "Clinic"
  recipientName: string;
  phoneNumber: string;
  streetAddress: string;
  city: string;
  state: string;
  landmarks?: string;
  isDefault?: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  estimatedDelivery: string;
  deliveryAddress: DeliveryAddress;
  pharmacy: {
    id: string;
    name: string;
    address: string;
    phone: string;
  };
  courier?: {
    id: string;
    name: string;
    phone: string;
    vehicle: string;
    plateNumber: string;
    temperatureCelsius?: number;
  };
  prescriptionFile?: {
    name: string;
    size: string;
    uploadedAt: string;
  };
  paymentMethod: 'Mobile Money' | 'Card' | 'Bank Transfer' | 'Cash on Delivery';
  paymentStatus: 'paid' | 'pending' | 'simulated';
  timeline: OrderTimelineEvent[];
}

export type ApplicationStatus =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'action_required'
  | 'approved'
  | 'rejected'
  | 'suspended';

export interface ApplicationDocument {
  id: string;
  name: string;
  type: string;
  required: boolean;
  status: 'pending' | 'uploaded' | 'verified' | 'rejected';
  fileUrl?: string;
  uploadedAt?: string;
  notes?: string;
}

export interface PartnerApplication {
  id: string;
  referenceNumber: string; // e.g. "OSB-PH-2026-8492"
  applicantType: 'pharmacy' | 'courier';
  applicantName: string;
  contactEmail: string;
  contactPhone: string;
  status: ApplicationStatus;
  submittedAt: string;
  lastUpdatedAt: string;
  stepCurrent: number;
  stepTotal: number;
  formData: Record<string, any>;
  documents: ApplicationDocument[];
  reviewerFeedback?: string;
  requiredAction?: string;
  isSimulated: boolean;
}

export interface MetricDataPoint {
  date: string;
  value: number;
  secondaryValue?: number;
  label?: string;
}

export interface PlatformStats {
  registeredPharmacies: number;
  verifiedCouriers: number;
  activePatients: number;
  totalOrdersDelivered: number;
  averageDeliveryMinutes: number;
  coldChainComplianceRate: number; // percentage e.g. 99.4
  coverageCountries: number;
  coverageCities: number;
}
