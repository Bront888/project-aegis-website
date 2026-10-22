# OSBRONT — Backend Integration Specification
## FastAPI, SQLAlchemy, and JWT Authentication Roadmap

This document outlines the contracts, endpoints, and schemas required when connecting the OSBRONT frontend application to the existing FastAPI backend.

---

### 1. Centralized Configuration

All backend calls in the frontend route through `src/services/apiConfig.ts`:
- **Base URL:** Defined via `VITE_API_BASE_URL` (default `http://localhost:8000`).
- **Prefix:** `/api/v1`
- **Adapter Toggle:** `VITE_USE_SIMULATED_DATA=false` switches the service layer in `src/services/apiAdapters.ts` from local development fixtures to live HTTP requests.

---

### 2. Authentication & Authorization (JWT Bearer)

The frontend handles JWT Bearer tokens via standard `Authorization: Bearer <token>` HTTP headers.

#### Endpoints
- `POST /api/v1/auth/token` (OAuth2 password request: `username`, `password`, `grant_type`)
  - Response: `{ "access_token": "...", "token_type": "bearer", "user": { "id": "...", "role": "patient|pharmacy|courier|admin" } }`
- `POST /api/v1/auth/register/patient`
- `GET /api/v1/auth/me` (Validates current token session)

---

### 3. Patient & Order Domain

#### Endpoints
- `GET /api/v1/catalog/medicines`
  - Query params: `search`, `category`, `requires_prescription`
- `GET /api/v1/pharmacies`
  - Query params: `city`, `is_24_hours`, `has_cold_chain`
- `POST /api/v1/orders`
  - Request body includes: `patient_id`, `pharmacy_id`, `items`, `delivery_address`, `prescription_file_url`, `payment_method`.
- `GET /api/v1/orders/{order_id}`
- `GET /api/v1/orders/{order_id}/tracking`
  - Returns order status, courier location coordinates, and active cold-chain temperature telemetry (`temperature_celsius`).

---

### 4. Pharmacy & Dispensary Domain

#### Endpoints
- `POST /api/v1/applications/pharmacy`
  - Multi-part form or JSON with superintendent license number, premise license, CAC registration, and document file URLs.
- `GET /api/v1/pharmacies/{id}/orders`
  - Orders assigned to this dispensary with status filter (`reviewing`, `preparing`).
- `PATCH /api/v1/orders/{id}/status`
  - Advances state (`preparing` -> `courier_assigned`).
- `PATCH /api/v1/pharmacies/{id}/inventory/{medicine_id}`
  - Toggles stock availability.

---

### 5. Courier Operations & Cold-Chain Domain

#### Endpoints
- `POST /api/v1/applications/courier`
  - Rider license, vehicle plate number, roadworthiness document upload.
- `GET /api/v1/courier/jobs/active`
  - Current trip assignment with pickup dispensary and drop-off coordinates.
- `POST /api/v1/courier/telemetry`
  - Submits continuous sensor temperature readings during transit (2°C–8°C compliance monitoring).
- `PATCH /api/v1/courier/jobs/{job_id}/deliver`
  - Requires patient OTP confirmation.

---

### 6. Security Considerations for Backend Phase
1. **Prescription Security:** Prescription images must be stored in secure, private Cloud Storage buckets with signed URL access restricted by RBAC.
2. **Temperature Tamper Resistance:** Sensor telemetry endpoints should authenticate IoT dispatch hardware using device tokens or HMAC signatures.
3. **HIPAA / African Health Data Privacy:** Personal identifiers and medical formulations must be encrypted at rest and transit.
