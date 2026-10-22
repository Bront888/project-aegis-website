/**
 * OSBRONT Centralized API Configuration & Backend Integration Contract
 *
 * This configuration prepares the frontend for direct connection to the existing
 * OSBRONT FastAPI backend with SQLAlchemy models, JWT bearer token authentication,
 * and role-based access control (RBAC).
 */

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL;
const rawSimulatedFlag = import.meta.env.VITE_USE_SIMULATED_DATA;

export interface ApiEnvironmentStatus {
  isSimulated: boolean;
  baseUrl: string;
  status: 'valid_simulated' | 'valid_live' | 'invalid_fallback_simulated';
  message: string;
}

export function validateApiConfiguration(): ApiEnvironmentStatus {
  // If simulated data is explicitly requested or no valid URL is present, run safely in simulated mode
  if (rawSimulatedFlag === 'true' || !rawBaseUrl) {
    return {
      isSimulated: true,
      baseUrl: rawBaseUrl || 'http://localhost:8000',
      status: 'valid_simulated',
      message: 'Running safely in development simulation mode with clinical fixtures.',
    };
  }

  // If live mode is requested, validate that the URL is a valid HTTP/HTTPS endpoint
  try {
    const parsed = new URL(rawBaseUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return {
        isSimulated: true,
        baseUrl: 'http://localhost:8000',
        status: 'invalid_fallback_simulated',
        message: `Invalid VITE_API_BASE_URL protocol "${parsed.protocol}". Falling back safely to simulated mode.`,
      };
    }

    return {
      isSimulated: false,
      baseUrl: rawBaseUrl,
      status: 'valid_live',
      message: `Configured for live FastAPI backend at ${rawBaseUrl}`,
    };
  } catch {
    return {
      isSimulated: true,
      baseUrl: 'http://localhost:8000',
      status: 'invalid_fallback_simulated',
      message: `Invalid VITE_API_BASE_URL "${rawBaseUrl}". Falling back safely to simulated mode.`,
    };
  }
}

const envStatus = validateApiConfiguration();

export const API_CONFIG = {
  /**
   * Base URL for the OSBRONT FastAPI backend service.
   */
  BASE_URL: envStatus.baseUrl,

  /**
   * API Version Prefix matching the FastAPI router configuration:
   * router = APIRouter(prefix="/api/v1")
   */
  API_VERSION: '/api/v1',

  /**
   * Toggle to determine if the frontend should use simulated mock adapters
   * or attempt live HTTP requests against the FastAPI backend.
   */
  USE_SIMULATED_DATA: envStatus.isSimulated,

  /**
   * Validated environment status
   */
  ENVIRONMENT_STATUS: envStatus,

  /**
   * Request Timeout in milliseconds
   */
  TIMEOUT_MS: 15000,

  /**
   * Documented FastAPI Endpoint Contracts
   * These define the expected REST interface on the backend.
   */
  ENDPOINTS: {
    // Auth & JWT Handlers
    AUTH_LOGIN: '/api/v1/auth/token',
    AUTH_REGISTER_PATIENT: '/api/v1/auth/register/patient',
    AUTH_ME: '/api/v1/auth/me',
    AUTH_REFRESH: '/api/v1/auth/refresh',

    // Patients
    PATIENT_PROFILE: '/api/v1/patients/me',
    PATIENT_ADDRESSES: '/api/v1/patients/me/addresses',
    PATIENT_PRESCRIPTIONS: '/api/v1/patients/me/prescriptions',

    // Catalog & Pharmacies
    MEDICINES_LIST: '/api/v1/catalog/medicines',
    MEDICINE_DETAIL: (id: string) => `/api/v1/catalog/medicines/${id}`,
    PHARMACIES_LIST: '/api/v1/pharmacies',
    PHARMACY_DETAIL: (id: string) => `/api/v1/pharmacies/${id}`,
    PHARMACY_INVENTORY: (id: string) => `/api/v1/pharmacies/${id}/inventory`,

    // Orders & Tracking
    ORDERS: '/api/v1/orders',
    ORDER_DETAIL: (id: string) => `/api/v1/orders/${id}`,
    ORDER_STATUS_UPDATE: (id: string) => `/api/v1/orders/${id}/status`,
    ORDER_TRACKING: (id: string) => `/api/v1/orders/${id}/tracking`,

    // Courier Delivery Ops
    COURIER_AVAILABLE_JOBS: '/api/v1/courier/jobs/available',
    COURIER_ACTIVE_DELIVERY: '/api/v1/courier/jobs/active',
    COURIER_UPDATE_STATUS: (jobId: string) => `/api/v1/courier/jobs/${jobId}/status`,
    COURIER_SET_AVAILABILITY: '/api/v1/courier/availability',

    // Applications & Compliance
    APPLICATION_SUBMIT_PHARMACY: '/api/v1/applications/pharmacy',
    APPLICATION_SUBMIT_COURIER: '/api/v1/applications/courier',
    APPLICATION_TRACK: (ref: string) => `/api/v1/applications/track/${ref}`,
    APPLICATION_DOCUMENTS_UPLOAD: (ref: string) => `/api/v1/applications/${ref}/documents`,

    // Analytics (Role Authorized)
    ANALYTICS_OVERVIEW: '/api/v1/analytics/overview',
    ANALYTICS_PHARMACY: '/api/v1/analytics/pharmacy',
    ANALYTICS_COURIER: '/api/v1/analytics/courier',
  },
} as const;

/**
 * Standard HTTP headers constructor with JWT authorization support
 */
export function getAuthHeaders(token?: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
}
