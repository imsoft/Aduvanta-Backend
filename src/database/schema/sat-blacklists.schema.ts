import { pgTable, text, timestamp, pgEnum, date } from 'drizzle-orm/pg-core';

export const satBlacklistTypeEnum = pgEnum('sat_blacklist_type', [
  'ARTICLE_69B',       // Contribuyentes con operaciones inexistentes (EFOS) — Art. 69-B CFF
  'DEFINITIVE_69B',    // Contribuyentes definitivos Art. 69-B
  'FAVORABLE_69B',     // Con resolución favorable Art. 69-B
  'PRESUMED_EDOS',     // EDOS (quienes dedujeron operaciones de EFOS) — presuntos
  'DEFINITIVE_EDOS',   // EDOS definitivos
  'ARTICLE_69',        // Lista negra general Art. 69 CFF (condonaciones, cancelaciones)
  'CANCELED_SEAL',     // CSD cancelado
  'RESTRICTED_SEAL',   // CSD restringido
]);

export type SatBlacklistType = (typeof satBlacklistTypeEnum.enumValues)[number];

export const satBlacklistEntries = pgTable('sat_blacklist_entries', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  taxId: text('tax_id').notNull(),           // RFC
  taxpayerName: text('taxpayer_name'),       // Nombre / Razón social
  listType: satBlacklistTypeEnum('list_type').notNull(),
  publicationDate: date('publication_date'), // Fecha publicación DOF/SAT
  definitivoDate: date('definitivo_date'),   // Fecha en que se volvió definitivo (si aplica)
  notes: text('notes'),
  sourceUrl: text('source_url'),             // URL del DOF o SAT donde aparece
  importedAt: timestamp('imported_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});
