import { Inject, Injectable } from '@nestjs/common';
import { eq, and, desc, ilike, or, sql, type SQL } from 'drizzle-orm';
import { DATABASE, type Database } from '../../database/database.module.js';
import {
  noms,
  nomFractionLinks,
  type NomApplication,
} from '../../database/schema/noms.schema.js';

export type NomRecord = typeof noms.$inferSelect;
export type NomFractionLinkRecord = typeof nomFractionLinks.$inferSelect;

@Injectable()
export class NomsRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async findAll(
    limit: number,
    offset: number,
    filters: { application?: NomApplication; status?: string; q?: string } = {},
  ): Promise<{ noms: NomRecord[]; total: number }> {
    const conditions: SQL[] = [];

    if (filters.application) {
      conditions.push(eq(noms.application, filters.application));
    }

    if (filters.status) {
      conditions.push(eq(noms.status, filters.status));
    }

    if (filters.q) {
      const pattern = `%${filters.q}%`;
      conditions.push(
        or(
          ilike(noms.nomKey, pattern),
          ilike(noms.title, pattern),
          ilike(noms.issuingAuthority, pattern),
        )!,
      );
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, countResult] = await Promise.all([
      this.db
        .select()
        .from(noms)
        .where(where)
        .orderBy(desc(noms.createdAt))
        .limit(limit)
        .offset(offset),
      this.db
        .select({ count: sql<number>`count(*)::int` })
        .from(noms)
        .where(where),
    ]);

    return { noms: rows, total: countResult[0].count };
  }

  async findById(id: string): Promise<NomRecord | undefined> {
    const [row] = await this.db
      .select()
      .from(noms)
      .where(eq(noms.id, id));
    return row;
  }

  async findLinksByNom(nomId: string): Promise<NomFractionLinkRecord[]> {
    return this.db
      .select()
      .from(nomFractionLinks)
      .where(eq(nomFractionLinks.nomId, nomId));
  }

  async findByFraction(fractionId: string): Promise<NomRecord[]> {
    const links = await this.db
      .select({ nomId: nomFractionLinks.nomId })
      .from(nomFractionLinks)
      .where(eq(nomFractionLinks.fractionId, fractionId));

    if (links.length === 0) {
      return [];
    }

    const nomIds = links.map((l) => l.nomId);
    return this.db
      .select()
      .from(noms)
      .where(sql`${noms.id} = ANY(${sql.raw(`ARRAY['${nomIds.join("','")}']::text[]`)})`)
  }

  async insert(data: typeof noms.$inferInsert): Promise<NomRecord> {
    const [created] = await this.db.insert(noms).values(data).returning();
    return created;
  }

  async update(
    id: string,
    data: Partial<typeof noms.$inferInsert>,
  ): Promise<NomRecord> {
    const [updated] = await this.db
      .update(noms)
      .set(data)
      .where(eq(noms.id, id))
      .returning();
    return updated;
  }

  async deleteById(id: string): Promise<void> {
    await this.db.delete(noms).where(eq(noms.id, id));
  }

  async insertFractionLink(
    data: typeof nomFractionLinks.$inferInsert,
  ): Promise<NomFractionLinkRecord> {
    const [created] = await this.db
      .insert(nomFractionLinks)
      .values(data)
      .returning();
    return created;
  }

  async deleteFractionLink(linkId: string): Promise<void> {
    await this.db
      .delete(nomFractionLinks)
      .where(eq(nomFractionLinks.id, linkId));
  }

  async findLinkById(linkId: string): Promise<NomFractionLinkRecord | undefined> {
    const [row] = await this.db
      .select()
      .from(nomFractionLinks)
      .where(eq(nomFractionLinks.id, linkId));
    return row;
  }
}
