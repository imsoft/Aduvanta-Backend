import { Inject, Injectable } from '@nestjs/common';
import { eq, and, desc, ilike, or, sql, type SQL } from 'drizzle-orm';
import { DATABASE, type Database } from '../../database/database.module.js';
import {
  satBlacklistEntries,
  type SatBlacklistType,
} from '../../database/schema/sat-blacklists.schema.js';

export type SatBlacklistEntryRecord = typeof satBlacklistEntries.$inferSelect;

@Injectable()
export class SatBlacklistsRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async findAll(
    limit: number,
    offset: number,
    filters: { listType?: SatBlacklistType; q?: string } = {},
  ): Promise<{ entries: SatBlacklistEntryRecord[]; total: number }> {
    const conditions: SQL[] = [];

    if (filters.listType) {
      conditions.push(eq(satBlacklistEntries.listType, filters.listType));
    }

    if (filters.q) {
      const pattern = `%${filters.q}%`;
      conditions.push(
        or(
          ilike(satBlacklistEntries.taxId, pattern),
          ilike(satBlacklistEntries.taxpayerName, pattern),
        )!,
      );
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, countResult] = await Promise.all([
      this.db
        .select()
        .from(satBlacklistEntries)
        .where(where)
        .orderBy(desc(satBlacklistEntries.importedAt))
        .limit(limit)
        .offset(offset),
      this.db
        .select({ count: sql<number>`count(*)::int` })
        .from(satBlacklistEntries)
        .where(where),
    ]);

    return { entries: rows, total: countResult[0].count };
  }

  async findByTaxId(taxId: string): Promise<SatBlacklistEntryRecord[]> {
    return this.db
      .select()
      .from(satBlacklistEntries)
      .where(ilike(satBlacklistEntries.taxId, taxId))
      .orderBy(desc(satBlacklistEntries.importedAt));
  }

  async findById(id: string): Promise<SatBlacklistEntryRecord | undefined> {
    const [row] = await this.db
      .select()
      .from(satBlacklistEntries)
      .where(eq(satBlacklistEntries.id, id));
    return row;
  }

  async upsertBatch(
    data: (typeof satBlacklistEntries.$inferInsert)[],
  ): Promise<SatBlacklistEntryRecord[]> {
    return this.db
      .insert(satBlacklistEntries)
      .values(data)
      .onConflictDoUpdate({
        target: [satBlacklistEntries.taxId, satBlacklistEntries.listType],
        set: {
          taxpayerName: sql`excluded.taxpayer_name`,
          publicationDate: sql`excluded.publication_date`,
          definitivoDate: sql`excluded.definitivo_date`,
          notes: sql`excluded.notes`,
          sourceUrl: sql`excluded.source_url`,
          updatedAt: sql`now()`,
        },
      })
      .returning();
  }

  async deleteById(id: string): Promise<void> {
    await this.db
      .delete(satBlacklistEntries)
      .where(eq(satBlacklistEntries.id, id));
  }
}
