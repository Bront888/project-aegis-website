# OSBRONT — Connected Healthcare Platform
> **Tagline:** Every Life Within Reach.  
> **Mission:** Make Africa the world's most connected healthcare ecosystem, ensuring no African is denied healthcare because of where they live.

OSBRONT unites patients, licensed community pharmacies, and certified cold-chain medical couriers across Africa.

---

## Architecture Overview

This web application is a frontend-first architecture built with React, TypeScript, and Tailwind CSS. It is architected specifically to connect directly with OSBRONT's existing **FastAPI backend, SQLAlchemy models, JWT authentication, and role-based access control (RBAC)** without requiring architectural restructuring.

### Project Organization

```
/
├── src/
│   ├── assets/images/      # Generated clinical and logistics visual assets
│   ├── components/
│   │   ├── common/         # Header, Footer, AuthModal, OrderTimeline, Charts, FileUpload
│   │   └── cart/           # CartDrawer and simulated checkout
│   ├── context/            # AppContext with role switching and global state
│   ├── data/               # Explicitly labeled development sample data fixtures
│   ├── features/
│   │   ├── public/         # LandingPage, HowItWorks, About
│   │   ├── patient/        # MedicineDiscovery, PharmacyDiscovery, PatientDashboard, OrderTracking
│   │   ├── pharmacy/       # Multi-step PharmacyRegistration, PharmacyDashboard
│   │   ├── courier/        # Multi-step CourierRegistration, CourierDashboard
│   │   ├── verification/   # ApplicationTrackerView for partner accreditation
│   │   └── admin/          # AdminAnalyticsView
│   ├── services/
│   │   ├── apiConfig.ts    # Centralized FastAPI endpoint routes and config
│   │   └── apiAdapters.ts  # Typed adapters switching between mock fixtures & REST
│   └── types/              # Comprehensive TypeScript domain interfaces
├── BACKEND_INTEGRATION.md  # Detailed FastAPI & SQLAlchemy integration specification
└── metadata.json
```

---

## Brand Identity & Design System

- **OSBRONT Blue:** `#0B63F6`
- **Deep Navy:** `#071A3D`
- **Reach Cyan:** `#22C7F2`
- **White:** `#FFFFFF`
- **Soft Cloud:** `#F3F6FA`
- **Typography:** Manrope
- **Design Constitution:** Zero-pill metadata discipline, unboxed text separators, anti-slop visual restraint, single-elevation depth, responsive 1440px baseline.

---

## Key User Flows & Experiences

1. **Public Website:** Hero with value propositions, 3-step delivery journey, patient & partner benefits, interactive platform statistics, regional hubs in Lagos, Accra, Nairobi, and Kigali.
2. **Patient Experience:**
   - Searchable medicine catalog with Rx verification enforcement and clinical detail modal.
   - Accredited pharmacy directory with license and cold-chain attributes.
   - Prescription order cart and checkout with mandatory prescription file upload for Rx medicines.
   - Live order tracking timeline with real-time simulated 2°C–8°C cold-chain sensor telemetry.
3. **Pharmacy Portal:**
   - Multi-step accreditation form for superintendent pharmacists and premise licensing.
   - Pharmacy dashboard with orders awaiting review, stock management toggle, and fulfillment metrics.
4. **Courier Portal:**
   - Multi-step accreditation with driver's license, vehicle details, and roadworthiness certificate.
   - Courier console with Online/Offline duty toggle, cold-chain sensor status, trip advance triggers, and weekly earnings.
5. **Application Tracking:**
   - Reference code tracking (`OSB-PH-2026-8492` or `OSB-CR-2026-3104`) with document audit checklist and compliance feedback.

---

## Running Locally

```bash
# Install dependencies
npm install

# Start development server on port 3000
npm run dev

# Build for production
npm run build
```
