import { pgTable, text, timestamp, pgEnum, date } from 'drizzle-orm/pg-core';
import { tariffFractions } from './tariff-fractions.schema.js';

export const nomApplicationEnum = pgEnum('nom_application', [
  'IMPORT',    // Aplica a importación
  'EXPORT',    // Aplica a exportación
  'BOTH',      // Aplica a ambas
]);

export type NomApplication = (typeof nomApplicationEnum.enumValues)[number];

// Catálogo de NOMs
export const noms = pgTable('noms', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  nomKey: text('nom_key').notNull().unique(),  // e.g., "NOM-024-SCFI-2013"
  title: text('title').notNull(),
  issuingAuthority: text('issuing_authority').notNull(), // SCFI, SSA, SEMARNAT, etc.
  application: nomApplicationEnum('application').notNull(),
  publicationDate: date('publication_date'),
  effectiveDate: date('effective_date'),
  status: text('status').notNull().default('ACTIVE'), // ACTIVE, SUPERSEDED, CANCELLED
  notes: text('notes'),
  doiUrl: text('doi_url'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

// Vinculación NOM ↔ Fracción arancelaria
export const nomFractionLinks = pgTable('nom_fraction_links', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  nomId: text('nom_id').notNull().references(() => noms.id, { onDelete: 'cascade' }),
  fractionId: text('fraction_id').notNull().references(() => tariffFractions.id, { onDelete: 'cascade' }),
  // Condiciones específicas para esta fracción (e.g., "Solo aplica a productos para uso doméstico")
  conditions: text('conditions'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
