/**
 * Critical Frontend Flows Test Suite
 * Validates domain logic, catalog filtering, cart calculations,
 * and order state transitions prior to backend integration.
 */

import { DEMO_MEDICINES, DEMO_PHARMACIES, DEMO_ORDERS } from '../data/mockData';
import { catalogService, orderService, applicationService } from '../services/apiAdapters';

async function runTests() {
  console.log('🧪 Starting OSBRONT Frontend Critical Flow Tests...\n');
  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string) {
    if (condition) {
      console.log(`✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${testName}`);
      failed++;
    }
  }

  // 1. Catalog Search & Filter Tests
  try {
    const malariaMeds = await catalogService.getMedicines({ category: 'Antimalarials' });
    assert(
      malariaMeds.length > 0 && malariaMeds.every(m => m.category === 'Antimalarials'),
      'Catalog filters correctly by category (Antimalarials)'
    );

    const rxMeds = await catalogService.getMedicines({ requiresPrescription: true });
    assert(
      rxMeds.length > 0 && rxMeds.every(m => m.prescriptionRequired === true),
      'Prescription-only medicine filter enforces Rx requirements strictly'
    );

    const insulin = await catalogService.getMedicines({ search: 'insulin' });
    assert(
      insulin.length > 0 && insulin[0].storageCondition.includes('Cold Chain'),
      'Cold-chain biologics (Insulin) carry explicit 2°C - 8°C storage conditions'
    );

    // Advanced Discovery Filtering Tests
    const syrupMeds = await catalogService.getMedicines({ dosageForm: 'Syrup' });
    assert(
      syrupMeds.length > 0 && syrupMeds.every(m => m.dosageForm === 'Syrup'),
      'Dosage Form filter correctly returns only Syrup formulations'
    );

    const meds500mg = await catalogService.getMedicines({ strength: '500mg' });
    assert(
      meds500mg.length > 0 && meds500mg.every(m => m.strength.toLowerCase().includes('500mg')),
      'Strength filter accurately matches formulations containing 500mg'
    );

    const inStockMeds = await catalogService.getMedicines({ inStockOnly: true });
    assert(
      inStockMeds.length > 0 && inStockMeds.every(m => m.inStock === true),
      'In-stock availability filter strictly excludes out-of-stock inventory'
    );

    const combinedFilterMeds = await catalogService.getMedicines({
      dosageForm: 'Capsule',
      strength: '20mg',
      inStockOnly: true
    });
    assert(
      combinedFilterMeds.length > 0 &&
      combinedFilterMeds.every(m => m.dosageForm === 'Capsule' && m.strength.includes('20mg') && m.inStock),
      'Combined multi-parameter filter (Capsule + 20mg + In Stock) returns precision results'
    );
  } catch (e) {
    assert(false, `Catalog filtering exception: ${e}`);
  }

  // 2. Pharmacy Search & Licensing Tests
  try {
    const lagosPharmacies = await catalogService.getPharmacies({ city: 'Lagos' });
    assert(
      lagosPharmacies.length > 0 && lagosPharmacies.every(p => p.city === 'Lagos'),
      'Pharmacy search accurately filters by Metropolitan hub (Lagos)'
    );

    assert(
      DEMO_PHARMACIES.every(p => Boolean(p.licenseNumber && p.superintendentPharmacist)),
      'All accredited pharmacies possess verified premise licenses and superintendent pharmacists'
    );
  } catch (e) {
    assert(false, `Pharmacy filtering exception: ${e}`);
  }

  // 3. Simulated Order Creation & State Progression
  try {
    const newOrder = await orderService.createSimulatedOrder({
      patientName: 'Test Patient',
      patientPhone: '+234 800 000 0000',
      items: [{ medicine: DEMO_MEDICINES[0], quantity: 2, unitPrice: DEMO_MEDICINES[0].priceNGN }],
      subtotal: DEMO_MEDICINES[0].priceNGN * 2,
      deliveryFee: 1500,
      total: DEMO_MEDICINES[0].priceNGN * 2 + 1500,
      paymentMethod: 'Mobile Money',
    });

    assert(Boolean(newOrder.orderNumber.startsWith('OSB-ORD-')), 'Order generates compliant OSB-ORD-* reference');
    assert(newOrder.status === 'placed', 'New order initializes with "placed" status');

    // Test transition to preparing
    const preparingOrder = await orderService.updateOrderStatus(newOrder.id, 'preparing');
    assert(preparingOrder?.status === 'preparing', 'Order advances status to "preparing"');

    // Test transition to in_transit
    const inTransitOrder = await orderService.updateOrderStatus(newOrder.id, 'in_transit');
    assert(inTransitOrder?.status === 'in_transit', 'Order advances status to "in_transit"');
  } catch (e) {
    assert(false, `Order creation and status advance exception: ${e}`);
  }

  // 4. Partner Application Reference & Audit Checklist
  try {
    const app = await applicationService.submitApplication({
      applicantType: 'pharmacy',
      applicantName: 'Apex Test Care',
      contactEmail: 'test@apexcare.ng',
      contactPhone: '+234 800 111 2222',
      formData: { pharmacyName: 'Apex Test Care' },
      documents: [{ name: 'Premise License' }, { name: 'Superintendent Retention' }],
    });

    assert(Boolean(app.referenceNumber.startsWith('OSB-PH-')), 'Pharmacy application receives standard OSB-PH-* reference code');
    assert(app.status === 'submitted', 'Submitted application enters "submitted" status');
    assert(app.documents.length === 2, 'All uploaded compliance documents are retained in the application record');
  } catch (e) {
    assert(false, `Application submission exception: ${e}`);
  }

  console.log(`\n========================================`);
  console.log(`Test Results: ${passed} Passed, ${failed} Failed`);
  console.log(`========================================\n`);

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
