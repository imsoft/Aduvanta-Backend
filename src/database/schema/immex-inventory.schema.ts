import {
  pgTable,
  text,
  numeric,
  timestamp,
  date,
  pgEnum,
} from 'drizzle-orm/pg-core';
import { organizations } from './organizations.schema.js';
import { immexPrograms } from './immex-programs.schema.js';

export const immexMovementTypeEnum = pgEnum('immex_movement_type', [
  'IMPORT_TEMP',       // Temporary import (entry to inventory)
  'EXPORT_VIRTUAL',    // Virtual export to another IMMEX
  'DEFINITIVE_EXPORT', // Definitive export (exits inventory)
  'RETURN',            // Return to origin country
  'DEFINITIVE_CHANGE', // Change from temporary to definitive import
  'SCRAP',             // Merchandise destroyed/scrapped
  'ADJUSTMENT',        // Manual inventory adjustment
]);

// immex_inventory_movements — Anexo 24 movement ledger
// Each row records one movement in or out of IMMEX inventory
export const immexInventoryMovements = pgTable('immex_inventory_movements', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  organizationId: text('organization_id')
    .notNull()
    .references(() => organizations.id),
  programId: text('program_id')
    .notNull()
    .references(() => immexPrograms.id, { onDelete: 'restrict' }),

  movementType: immexMovementTypeEnum('movement_type').notNull(),

  // Goods info
  tariffFraction: text('tariff_fraction').notNull(),
  description: text('description').notNull(),
  quantity: numeric('quantity', { precision: 18, scale: 4 }).notNull(),
  unitOfMeasure: text('unit_of_measure').notNull(),

  // Valuation
  valueUsd: numeric('value_usd', { precision: 18, scale: 2 }),
  exchangeRate: numeric('exchange_rate', { precision: 18, scale: 6 }),

  // Pedimento linkage
  pedimentoNumber: text('pedimento_number'),
  pedimentoDate: date('pedimento_date'),

  // Link imports to their exports (for balance tracking)
  relatedMovementId: text('related_movement_id'),

  // Notes
  notes: text('notes'),

  createdById: text('created_by_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});
