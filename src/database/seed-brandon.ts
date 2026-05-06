/**
 * Full demo seed for user brangarciaramos@gmail.com (Brandon Imports)
 * Run: npx tsx src/database/seed-brandon.ts
 *
 * Idempotent — all inserts use ON CONFLICT DO NOTHING.
 * Does NOT modify or delete any existing data.
 */
import 'dotenv/config';
import { Pool } from 'pg';

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) throw new Error('DATABASE_URL is required');

const pool = new Pool({ connectionString: DATABASE_URL, ssl: true, max: 1 });

// ─── Fixed IDs ───────────────────────────────────────────────────────────────
const USER_ID   = 'WNulswt9KICXLt6cZ4OqIFTbYUowvUBE';
const ORG_ID    = '361d38ef-98cf-48c0-9bb2-7613b52a3746';
const CLIENT_ID = '15c8aa8d-c94d-4f55-953a-cf6b88e5e976'; // Uriel Ramos (existing)
const PLAN_PRO  = 'fa2c4dd6-ab16-450c-9f1c-e35bdaea726e';

// New IDs (stable so re-runs are idempotent)
const IDS = {
  // clients
  client2: 'seed-client-0002-000000000000',
  client3: 'seed-client-0003-000000000000',

  // customs
  office:  'seed-office-0001-000000000000',
  patent:  'seed-patent-0001-000000000000',

  // shipments
  ship1: 'seed-shipment-001-000000000000',
  ship2: 'seed-shipment-002-000000000000',
  ship3: 'seed-shipment-003-000000000000',

  // customs entries
  entry1: 'seed-entry-00001-000000000000',
  entry2: 'seed-entry-00002-000000000000',

  // previo
  previo1: 'seed-previo-0001-000000000000',
  previoItem1: 'seed-previo-item1-00000000',
  previoItem2: 'seed-previo-item2-00000000',

  // inspection
  inspection1: 'seed-inspection-001-0000000',

  // operations
  op1: 'seed-operation-001-000000000',
  op2: 'seed-operation-002-000000000',
  op3: 'seed-operation-003-000000000',
  op4: 'seed-operation-004-000000000',

  // warehouse
  warehouse1:  'seed-warehouse-001-00000000',
  zone1:       'seed-wh-zone-001-000000000',
  zone2:       'seed-wh-zone-002-000000000',
  inv1:        'seed-wh-inv-001-0000000000',
  inv2:        'seed-wh-inv-002-0000000000',
  inv3:        'seed-wh-inv-003-0000000000',

  // immex
  immex1:      'seed-immex-prog-001-0000000',
  immexProd1:  'seed-immex-prod-001-0000000',
  immexProd2:  'seed-immex-prod-002-0000000',
  immexMach1:  'seed-immex-mach-001-0000000',
  immexMov1:   'seed-immex-mov-001-00000000',
  immexMov2:   'seed-immex-mov-002-00000000',

  // e-document
  edoc1:       'seed-edoc-00001-000000000000',

  // invoice + items
  invoice1:    'seed-invoice-001-000000000',
  invItem1:    'seed-inv-item-001-000000',
  invItem2:    'seed-inv-item-002-000000',

  // bank account
  bank1:       'seed-bank-acct-001-0000000',

  // cupo letter
  cupo1:       'seed-cupo-letter-001-000000',

  // importer registry
  reg1:        'seed-importer-reg-001-00000',

  // organization subscription
  sub1:        'seed-org-sub-001-0000000000',

  // notifications
  notif1: 'seed-notif-001-0000000000000',
  notif2: 'seed-notif-002-0000000000000',
  notif3: 'seed-notif-003-0000000000000',
};

function q(text: string, values?: unknown[]) {
  return pool.query(text, values);
}

async function seed() {
  console.log('🌱 Starting seed for Brandon Imports…\n');

  // ── 1. Organization subscription ─────────────────────────────────────────
  await q(`
    INSERT INTO organization_subscriptions
      (id, organization_id, plan_id, status, billing_interval, started_at, ends_at, current_period_end, trial_ends_at, created_at, updated_at)
    VALUES ($1,$2,$3,'ACTIVE','MONTHLY', NOW(), NOW() + INTERVAL '1 year', NOW() + INTERVAL '1 month', NULL, NOW(), NOW())
    ON CONFLICT (id) DO NOTHING
  `, [IDS.sub1, ORG_ID, PLAN_PRO]);
  console.log('✓ Organization subscription (PRO)');

  // ── 2. Extra clients ──────────────────────────────────────────────────────
  const clients = [
    [IDS.client2, ORG_ID, 'Exportadora del Norte SA de CV', 'EXPORTADORA DEL NORTE SA DE CV', 'EXNO830512AAA', 'contacto@exportnorte.com', '+52 81 2345 6789'],
    [IDS.client3, ORG_ID, 'Grupo Logístico Monterrey', 'GRUPO LOGISTICO MONTERREY SA DE CV', 'GLMR920730BBB', 'logistica@glm.mx', '+52 81 8765 4321'],
  ];
  for (const [id, orgId, name, legalName, taxId, email, phone] of clients) {
    await q(`
      INSERT INTO clients (id, organization_id, name, legal_name, tax_id, email, phone, status, created_by_id, created_at, updated_at)
      VALUES ($1,$2,$3,$4,$5,$6,$7,'ACTIVE',$8,NOW(),NOW())
      ON CONFLICT (id) DO NOTHING
    `, [id, orgId, name, legalName, taxId, email, phone, USER_ID]);
  }
  console.log('✓ Clients (2 additional)');

  // ── 3. Customs office ─────────────────────────────────────────────────────
  await q(`
    INSERT INTO customs_offices (id, code, name, location, sort_order, created_at, updated_at)
    VALUES ($1,'480','Nuevo Laredo I','Nuevo Laredo, Tamaulipas',1,NOW(),NOW())
    ON CONFLICT (id) DO NOTHING
  `, [IDS.office]);
  console.log('✓ Customs office (Nuevo Laredo I)');

  // ── 4. Customs patent ─────────────────────────────────────────────────────
  await q(`
    INSERT INTO customs_patents (id, organization_id, patent_number, broker_name, created_at, updated_at)
    VALUES ($1,$2,'3782','Brandon Uriel Garcia Ramos',NOW(),NOW())
    ON CONFLICT (id) DO NOTHING
  `, [IDS.patent, ORG_ID]);
  console.log('✓ Customs patent (3782)');

  // ── 5. Shipments ──────────────────────────────────────────────────────────
  const shipments = [
    {
      id: IDS.ship1, type: 'IMPORT', status: 'AT_CUSTOMS', tracking: 'MSC-2024-001847',
      client: 'EXPORTADORA DEL NORTE SA DE CV', clientTaxId: 'EXNO830512AAA',
      goods: 'Componentes electrónicos y partes para manufactura',
      origin: 'CN', dest: 'MX', transport: 4 /* Air */,
      carrier: 'DHL Express', bol: 'MAWB-73128400012',
      packages: 48, weightKg: '1240.500', valueUsd: '85400.00',
      eta: '2026-05-10', vessel: null,
    },
    {
      id: IDS.ship2, type: 'EXPORT', status: 'IN_TRANSIT', tracking: 'BIMEX-EXP-00391',
      client: 'Grupo Logístico Monterrey', clientTaxId: 'GLMR920730BBB',
      goods: 'Autopartes metálicas estampadas',
      origin: 'MX', dest: 'US', transport: 3 /* Road */,
      carrier: 'Transportes TMX', bol: 'CARTA-PORTE-2024-00391',
      packages: 12, weightKg: '5600.000', valueUsd: '32000.00',
      eta: '2026-05-08', vessel: null,
    },
    {
      id: IDS.ship3, type: 'IMPORT', status: 'PENDING', tracking: 'MAEU-2024-00927',
      client: 'Uriel Ramos', clientTaxId: 'GARB9703155ZA',
      goods: 'Maquinaria industrial CNC',
      origin: 'DE', dest: 'MX', transport: 1 /* Maritime */,
      carrier: 'Maersk Line', bol: 'MAEU783910472',
      packages: 3, weightKg: '12800.000', valueUsd: '210000.00',
      eta: '2026-05-25', vessel: 'MSC ELOANE',
    },
  ];

  for (const s of shipments) {
    await q(`
      INSERT INTO shipments (
        id, organization_id, type, status, tracking_number,
        client_name, client_tax_id, goods_description,
        origin_country, destination_country, transport_mode,
        carrier_name, bill_of_lading, vessel_name,
        total_packages, total_gross_weight_kg, declared_value_usd,
        estimated_arrival_date, created_by_id, created_at, updated_at
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,NOW(),NOW()
      ) ON CONFLICT (id) DO NOTHING
    `, [
      s.id, ORG_ID, s.type, s.status, s.tracking,
      s.client, s.clientTaxId, s.goods,
      s.origin, s.dest, s.transport,
      s.carrier, s.bol, s.vessel,
      s.packages, s.weightKg, s.valueUsd,
      s.eta, USER_ID,
    ]);
  }
  console.log('✓ Shipments (3)');

  // ── 6. Customs entries ────────────────────────────────────────────────────
  await q(`
    INSERT INTO customs_entries (
      id, organization_id, customs_office_id, patent_id,
      entry_number, entry_key, regime, status, operation_type,
      entry_date, transport_mode, carrier_name,
      transport_document_number, origin_country, exchange_rate,
      invoice_currency, total_commercial_value_usd, total_commercial_value_mxn,
      total_customs_value_mxn, total_duties, total_vat, grand_total,
      gross_weight_kg, package_count, incoterm,
      created_by_id, created_at, updated_at
    ) VALUES (
      $1,$2,$3,$4,
      '24  3782  A1  1004836','A1','IMP_DEFINITIVA','VALIDATED',1,
      '2026-04-22',4,'DHL Express',
      'MAWB-73128400012','CN','17.1200',
      'USD','85400.00','1461048.00',
      '1461048.00','29220.96','233767.68','263000.00',
      '1240.500',48,'CIF',
      $5,NOW(),NOW()
    ) ON CONFLICT (id) DO NOTHING
  `, [IDS.entry1, ORG_ID, IDS.office, IDS.patent, USER_ID]);

  await q(`
    INSERT INTO customs_entries (
      id, organization_id, customs_office_id, patent_id,
      entry_number, entry_key, regime, status, operation_type,
      entry_date, transport_mode, carrier_name,
      transport_document_number, origin_country, exchange_rate,
      invoice_currency, total_commercial_value_usd, total_commercial_value_mxn,
      total_customs_value_mxn, total_duties, total_vat, grand_total,
      gross_weight_kg, package_count, incoterm,
      created_by_id, created_at, updated_at
    ) VALUES (
      $1,$2,$3,$4,
      '24  3782  A1  1004837','A1','IMP_DEFINITIVA','DRAFT',1,
      '2026-05-02',1,'Maersk Line',
      'MAEU783910472','DE','17.1200',
      'EUR','210000.00','3595200.00',
      '3595200.00','0.00','575232.00','575232.00',
      '12800.000',3,'CIF',
      $5,NOW(),NOW()
    ) ON CONFLICT (id) DO NOTHING
  `, [IDS.entry2, ORG_ID, IDS.office, IDS.patent, USER_ID]);
  console.log('✓ Customs entries (2 pedimentos)');

  // ── 7. Customs previo ─────────────────────────────────────────────────────
  await q(`
    INSERT INTO customs_previos (
      id, organization_id, entry_id, shipment_id,
      previo_number, type, status,
      warehouse_name, warehouse_address, customs_office_id,
      scheduled_at, inspector_name, supervisor_name,
      declared_packages, found_packages, package_discrepancy,
      declared_gross_weight_kg, found_gross_weight_kg,
      discrepancies_found, photographs_taken, photograph_count,
      created_by_id, created_at, updated_at
    ) VALUES (
      $1,$2,$3,$4,
      'PREV-2026-00048','FULL','COMPLETED',
      'Recinto Fiscalizado Nuevo Laredo I',
      'Km 303 Autopista Monterrey-Nuevo Laredo',
      $5,
      '2026-04-22 09:00:00+00','Lic. Martínez Garza','Ing. Rodríguez López',
      48,48,false,
      '1240.500','1240.500',
      false,true,24,
      $6,NOW(),NOW()
    ) ON CONFLICT (id) DO NOTHING
  `, [IDS.previo1, ORG_ID, IDS.entry1, IDS.ship1, IDS.office, USER_ID]);

  await q(`
    INSERT INTO customs_previo_items (id, previo_id, sequence_number, tariff_fraction, description, brand, model, declared_quantity, found_quantity, unit_of_measure, good_condition, country_of_origin, created_at)
    VALUES ($1,$2,1,'8542.31.01','Circuitos integrados monolíticos digitales','Samsung','K4F6E3S4HM-MGCJ','2400','2400','PZA',true,'CN',NOW())
    ON CONFLICT (id) DO NOTHING
  `, [IDS.previoItem1, IDS.previo1]);

  await q(`
    INSERT INTO customs_previo_items (id, previo_id, sequence_number, tariff_fraction, description, brand, declared_quantity, found_quantity, unit_of_measure, good_condition, country_of_origin, created_at)
    VALUES ($1,$2,2,'8473.30.01','Partes y accesorios para computadoras','Various','150','150','KG',true,'CN',NOW())
    ON CONFLICT (id) DO NOTHING
  `, [IDS.previoItem2, IDS.previo1]);
  console.log('✓ Customs previo + items');

  // ── 8. Customs inspection ─────────────────────────────────────────────────
  await q(`
    INSERT INTO customs_inspections (
      id, organization_id, entry_id, shipment_id,
      semaphore_color, modulation_date, inspection_type, inspection_result,
      inspector_name, inspector_badge, inspection_location,
      started_at, completed_at,
      packages_inspected, discrepancies_found,
      samples_taken, acta_number,
      created_by_id, created_at, updated_at
    ) VALUES (
      $1,$2,$3,$4,
      'GREEN','2026-04-22 08:15:00+00','DOCUMENTAL','PASSED',
      'Lic. Hernández Torres','SAT-48291','Módulo 4 Nuevo Laredo I',
      '2026-04-22 08:15:00+00','2026-04-22 10:30:00+00',
      48,false,
      0,'',
      $5,NOW(),NOW()
    ) ON CONFLICT (id) DO NOTHING
  `, [IDS.inspection1, ORG_ID, IDS.entry1, IDS.ship1, USER_ID]);
  console.log('✓ Customs inspection');

  // ── 9. Operations ─────────────────────────────────────────────────────────
  const ops = [
    {
      id: IDS.op1, clientId: IDS.client2, ref: 'OP-2026-0041', title: 'Importación componentes electrónicos Samsung',
      type: 'IMPORT', status: 'IN_PROGRESS', priority: 'HIGH',
      openedAt: '2026-04-20T10:00:00Z', dueAt: '2026-05-15T23:59:59Z',
    },
    {
      id: IDS.op2, clientId: IDS.client3, ref: 'OP-2026-0042', title: 'Exportación autopartes lote TMX-391',
      type: 'EXPORT', status: 'OPEN', priority: 'MEDIUM',
      openedAt: '2026-04-25T09:00:00Z', dueAt: '2026-05-10T23:59:59Z',
    },
    {
      id: IDS.op3, clientId: CLIENT_ID, ref: 'OP-2026-0043', title: 'Importación maquinaria CNC Alemania',
      type: 'IMPORT', status: 'OPEN', priority: 'URGENT',
      openedAt: '2026-05-01T08:00:00Z', dueAt: '2026-06-01T23:59:59Z',
    },
    {
      id: IDS.op4, clientId: IDS.client2, ref: 'OP-2026-0039', title: 'Consolidado Asia Q1 2026',
      type: 'IMPORT', status: 'COMPLETED', priority: 'MEDIUM',
      openedAt: '2026-03-01T08:00:00Z', dueAt: '2026-04-15T23:59:59Z',
    },
  ];

  for (const op of ops) {
    await q(`
      INSERT INTO operations (id, organization_id, client_id, reference, title, type, status, priority, assigned_user_id, created_by_id, opened_at, due_at, created_at, updated_at)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,NOW(),NOW())
      ON CONFLICT (id) DO NOTHING
    `, [op.id, ORG_ID, op.clientId, op.ref, op.title, op.type, op.status, op.priority, USER_ID, USER_ID, op.openedAt, op.dueAt]);
  }
  console.log('✓ Operations (4)');

  // ── 10. Warehouse + zones + inventory ─────────────────────────────────────
  await q(`
    INSERT INTO warehouses (id, organization_id, type, name, code, address, city, state, zip_code, country, contact_name, contact_phone, is_active, created_by_id, created_at, updated_at)
    VALUES ($1,$2,'BONDED','Bodega Fiscal NL-1','BF-NL-01','Km 303 Autopista Monterrey-Nuevo Laredo','Nuevo Laredo','Tamaulipas','88000','MX','Carlos Méndez','+52 867 123 4567',true,$3,NOW(),NOW())
    ON CONFLICT (id) DO NOTHING
  `, [IDS.warehouse1, ORG_ID, USER_ID]);

  await q(`
    INSERT INTO warehouse_zones (id, warehouse_id, type, name, code, capacity_units, capacity_unit_type, is_active, created_at, updated_at)
    VALUES ($1,$2,'RECEIVING','Área de Recepción','REC-A',500,'PALLET',true,NOW(),NOW())
    ON CONFLICT (id) DO NOTHING
  `, [IDS.zone1, IDS.warehouse1]);

  await q(`
    INSERT INTO warehouse_zones (id, warehouse_id, type, name, code, capacity_units, capacity_unit_type, is_active, created_at, updated_at)
    VALUES ($1,$2,'STORAGE','Almacén General A','ALM-A',2000,'PALLET',true,NOW(),NOW())
    ON CONFLICT (id) DO NOTHING
  `, [IDS.zone2, IDS.warehouse1]);

  const inventoryItems = [
    [IDS.inv1, ORG_ID, IDS.warehouse1, IDS.zone2, IDS.client2, 'SAMSUNG-K4F6E3', 'Circuitos integrados Samsung K4F6E3S4HM', '8542.31.01', '2400', 'PZA', '85.00', 'IN_STOCK', 'CN'],
    [IDS.inv2, ORG_ID, IDS.warehouse1, IDS.zone2, IDS.client3, 'AUTOPARTE-TMX-A48', 'Autopartes metálicas estampadas Lote TMX-391', '8708.99.99', '150', 'KG', '213.33', 'RESERVED', 'MX'],
    [IDS.inv3, ORG_ID, IDS.warehouse1, IDS.zone1, CLIENT_ID, null, 'Maquinaria CNC pendiente desaduanamiento', '8457.10.01', '1', 'PZA', '210000.00', 'PENDING_INSPECTION', 'DE'],
  ];

  for (const [id, orgId, wId, zId, cId, sku, desc, frac, qty, uom, val, status, coo] of inventoryItems) {
    await q(`
      INSERT INTO warehouse_inventory (id, organization_id, warehouse_id, zone_id, client_id, sku, product_description, tariff_fraction, quantity, unit_of_measure, declared_value_usd, country_of_origin, status, created_by_id, created_at, updated_at)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,NOW(),NOW())
      ON CONFLICT (id) DO NOTHING
    `, [id, orgId, wId, zId, cId, sku, desc, frac, qty, uom, val, coo, status, USER_ID]);
  }
  console.log('✓ Warehouse + 2 zones + 3 inventory items');

  // ── 11. IMMEX program + products + machinery + movements ──────────────────
  await q(`
    INSERT INTO immex_programs (id, organization_id, client_id, program_number, program_type, status, rfc, business_name, authorization_date, expiration_date, next_renovation_date, annual_export_commitment_usd, renovation_alert_days, created_by_id, created_at, updated_at)
    VALUES ($1,$2,$3,'IMMEX-MFG-2018-09347','MANUFACTURERA','ACTIVE','EXNO830512AAA','EXPORTADORA DEL NORTE SA DE CV','2018-06-01','2027-06-01','2026-12-01','5000000.00',90,$4,NOW(),NOW())
    ON CONFLICT (id) DO NOTHING
  `, [IDS.immex1, ORG_ID, IDS.client2, USER_ID]);

  const immexProducts = [
    [IDS.immexProd1, IDS.immex1, '8542.31.01', 'Circuitos integrados monolíticos digitales', 'PZA', '50000', '4000000.00'],
    [IDS.immexProd2, IDS.immex1, '8473.30.01', 'Partes y accesorios para equipos de cómputo', 'KG', '20000', '1500000.00'],
  ];
  for (const [id, progId, frac, desc, uom, qty, val] of immexProducts) {
    await q(`
      INSERT INTO immex_authorized_products (id, program_id, tariff_fraction, description, unit_of_measure, authorized_quantity, authorized_value_usd, is_active, created_at, updated_at)
      VALUES ($1,$2,$3,$4,$5,$6,$7,true,NOW(),NOW())
      ON CONFLICT (id) DO NOTHING
    `, [id, progId, frac, desc, uom, qty, val]);
  }

  await q(`
    INSERT INTO immex_machinery (id, program_id, tariff_fraction, description, brand, model, serial_number, quantity, entry_number, import_date, return_deadline, is_returned, is_active, created_at, updated_at)
    VALUES ($1,$2,'8457.10.01','Fresadora CNC de 5 ejes','Haas','VF-4','HAS-2019-00481',1,'23  3782  A1  9901234','2023-03-15','2028-03-15',false,true,NOW(),NOW())
    ON CONFLICT (id) DO NOTHING
  `, [IDS.immexMach1, IDS.immex1]);

  const immexMovements = [
    [IDS.immexMov1, ORG_ID, IDS.immex1, 'IMPORT_TEMP', '8542.31.01', 'Circuitos integrados Samsung', '2400', 'PZA', '85.00', '17.12', '24  3782  A1  1004836', '2026-04-22'],
    [IDS.immexMov2, ORG_ID, IDS.immex1, 'DEFINITIVE_EXPORT', '8542.31.01', 'PCBs terminados exportación virtual', '1200', 'PZA', '180.00', '17.12', null, null],
  ];
  for (const [id, orgId, progId, type, frac, desc, qty, uom, val, rate, pedimento, date] of immexMovements) {
    await q(`
      INSERT INTO immex_inventory_movements (id, organization_id, program_id, movement_type, tariff_fraction, description, quantity, unit_of_measure, value_usd, exchange_rate, pedimento_number, pedimento_date, created_by_id, created_at, updated_at)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,NOW(),NOW())
      ON CONFLICT (id) DO NOTHING
    `, [id, orgId, progId, type, frac, desc, qty, uom, val, rate, pedimento, date, USER_ID]);
  }
  console.log('✓ IMMEX program + 2 products + 1 machinery + 2 movements');

  // ── 12. E-document (COVE) ─────────────────────────────────────────────────
  await q(`
    INSERT INTO e_documents (id, organization_id, entry_id, type, status, cove_number, document_number, document_date, seller_name, seller_tax_id, seller_address, seller_country, buyer_name, buyer_tax_id, buyer_address, buyer_country, invoice_number, invoice_date, invoice_currency, total_invoice_value, is_subdivided, transmitted_at, created_by_id, created_at, updated_at)
    VALUES ($1,$2,$3,'COVE_IMPORT','ACCEPTED','COVE2026847291','COVE-BDI-2026-00001','2026-04-21','Samsung Electronics Co. Ltd','KR-4563892','Samsung-ro 129, Yeongtong-gu, Suwon','KR','EXPORTADORA DEL NORTE SA DE CV','EXNO830512AAA','Km 303 Autopista MTY-NL','MX','INV-2026-SEL-48291','2026-04-20','USD','85400.00',false,'2026-04-21 12:00:00+00',$4,NOW(),NOW())
    ON CONFLICT (id) DO NOTHING
  `, [IDS.edoc1, ORG_ID, IDS.entry1, USER_ID]);
  console.log('✓ E-document (COVE aceptado)');

  // ── 13. Invoice + items ───────────────────────────────────────────────────
  await q(`
    INSERT INTO invoices (id, organization_id, client_id, type, status, invoice_number, invoice_series, issue_date, due_date, currency, exchange_rate, subtotal, tax_amount, total_amount, paid_amount, balance_due, cfdi_usage, payment_method, payment_form, shipment_id, entry_id, total_items, created_by_id, created_at, updated_at)
    VALUES ($1,$2,$3,'SERVICE','ISSUED','00001','A','2026-04-23','2026-05-23','MXN','17.1200','18000.00','2880.00','20880.00','0.00','20880.00','G03','PUE','03',$4,$5,2,$6,NOW(),NOW())
    ON CONFLICT (id) DO NOTHING
  `, [IDS.invoice1, ORG_ID, IDS.client2, IDS.ship1, IDS.entry1, USER_ID]);

  await q(`
    INSERT INTO invoice_items (id, invoice_id, item_number, category, description, quantity, unit_price, subtotal, tax_rate, tax_amount, total, created_at, updated_at)
    VALUES ($1,$2,1,'SERVICE_FEE','Honorarios agencia aduanal - despacho importación','1.00','12000.00','12000.00','0.16','1920.00','13920.00',NOW(),NOW())
    ON CONFLICT (id) DO NOTHING
  `, [IDS.invItem1, IDS.invoice1]);

  await q(`
    INSERT INTO invoice_items (id, invoice_id, item_number, category, description, quantity, unit_price, subtotal, tax_rate, tax_amount, total, created_at, updated_at)
    VALUES ($1,$2,2,'SERVICE_FEE','Gestión de previo y reconocimiento aduanero','1.00','6000.00','6000.00','0.16','960.00','6960.00',NOW(),NOW())
    ON CONFLICT (id) DO NOTHING
  `, [IDS.invItem2, IDS.invoice1]);
  console.log('✓ Invoice + 2 items');

  // ── 14. Bank account ──────────────────────────────────────────────────────
  await q(`
    INSERT INTO bank_accounts (id, organization_id, type, bank_name, account_name, account_number, clabe, currency, current_balance, is_active, created_by_id, created_at, updated_at)
    VALUES ($1,$2,'CHECKING','BBVA México','Cuenta Operativa Principal','1234567890','012345678901234567','MXN','485000.00',true,$3,NOW(),NOW())
    ON CONFLICT (id) DO NOTHING
  `, [IDS.bank1, ORG_ID, USER_ID]);
  console.log('✓ Bank account (BBVA)');

  // ── 15. Cupo letter ───────────────────────────────────────────────────────
  await q(`
    INSERT INTO cupo_letters (id, organization_id, type, status, letter_number, folio, client_id, importer_rfc, importer_name, tariff_fraction, product_description, country_of_origin, trade_agreement, authorized_quantity, used_quantity, remaining_quantity, unit_of_measure, preferential_tariff_rate, normal_tariff_rate, issuing_authority, effective_date, expiration_date, se_reference_number, created_by_id, created_at, updated_at)
    VALUES ($1,$2,'TRADE_AGREEMENT','PARTIALLY_USED','CUPO-T-MEC-2026-00128','SE-2026-4872',$3,'EXNO830512AAA','EXPORTADORA DEL NORTE SA DE CV','8542.31.01','Circuitos integrados monolíticos','CN','T-MEC','100000','2400','97600','PZA','0.00','20.00','Secretaría de Economía','2026-01-01T00:00:00Z','2026-12-31T23:59:59Z','SE-REF-2026-00128',$4,NOW(),NOW())
    ON CONFLICT (id) DO NOTHING
  `, [IDS.cupo1, ORG_ID, IDS.client2, USER_ID]);
  console.log('✓ Cupo letter (T-MEC parcialmente usado)');

  // ── 16. Importer registry ─────────────────────────────────────────────────
  await q(`
    INSERT INTO importer_registry (id, organization_id, client_id, registry_type, status, rfc, business_name, inscription_date, expiration_date, last_verification_date, internal_notes, created_by_id, created_at, updated_at)
    VALUES ($1,$2,$3,'SECTORIAL','ACTIVE','EXNO830512AAA','EXPORTADORA DEL NORTE SA DE CV','2020-03-15','2027-03-15','2026-01-10','Padrón sectorial sector electrónica (01)',$4,NOW(),NOW())
    ON CONFLICT (id) DO NOTHING
  `, [IDS.reg1, ORG_ID, IDS.client2, USER_ID]);

  await q(`
    INSERT INTO importer_registry_sectors (id, registry_id, sector_code, sector_name, inscription_date, expiration_date, status, created_at)
    VALUES ('seed-reg-sector-001-0000000',$1,'01','Electrónica y telecomunicaciones','2020-03-15','2027-03-15','ACTIVE',NOW())
    ON CONFLICT (id) DO NOTHING
  `, [IDS.reg1]);
  console.log('✓ Importer registry (padrón sectorial)');

  // ── 17. Notifications ─────────────────────────────────────────────────────
  const notifications = [
    [IDS.notif1, ORG_ID, USER_ID, 'COMPLIANCE', 'HIGH', 'Renovación IMMEX próxima', 'El programa IMMEX-MFG-2018-09347 vence el 01/06/2027. Inicia el proceso de renovación a tiempo.', 'immex_program', IDS.immex1],
    [IDS.notif2, ORG_ID, USER_ID, 'SHIPMENT', 'NORMAL', 'Embarque AT_CUSTOMS actualizado', 'El embarque MSC-2024-001847 ha llegado a aduana. Pedimento listo para validación.', 'shipment', IDS.ship1],
    [IDS.notif3, ORG_ID, USER_ID, 'BILLING', 'NORMAL', 'Factura pendiente de cobro', 'La factura A-00001 por $20,880 MXN a Exportadora del Norte vence el 23/05/2026.', 'invoice', IDS.invoice1],
  ];

  for (const [id, orgId, uid, type, priority, title, body, resType, resId] of notifications) {
    await q(`
      INSERT INTO notifications (id, organization_id, recipient_user_id, type, channel, priority, title, body, resource_type, resource_id, is_read, is_sent, created_at)
      VALUES ($1,$2,$3,$4,'IN_APP',$5,$6,$7,$8,$9,false,true,NOW())
      ON CONFLICT (id) DO NOTHING
    `, [id, orgId, uid, type, priority, title, body, resType, resId]);
  }
  console.log('✓ Notifications (3)');

  console.log('\n✅ Seed completado exitosamente para Brandon Imports.\n');
  console.log('Resumen:');
  console.log('  • 1 org subscription (PRO)');
  console.log('  • 2 clientes adicionales');
  console.log('  • 1 aduana + 1 patente');
  console.log('  • 3 embarques');
  console.log('  • 2 pedimentos');
  console.log('  • 1 previo + 2 items');
  console.log('  • 1 inspección');
  console.log('  • 4 operaciones');
  console.log('  • 1 bodega + 2 zonas + 3 items de inventario');
  console.log('  • 1 programa IMMEX + 2 productos + 1 maquinaria + 2 movimientos');
  console.log('  • 1 COVE/e-documento');
  console.log('  • 1 factura + 2 partidas');
  console.log('  • 1 cuenta bancaria');
  console.log('  • 1 carta cupo T-MEC');
  console.log('  • 1 padrón de importadores');
  console.log('  • 3 notificaciones');
}

seed()
  .catch((err) => { console.error('❌ Seed failed:', err.message); process.exit(1); })
  .finally(() => pool.end());
