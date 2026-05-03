import { Inject, Injectable } from '@nestjs/common';
import { eq, and, desc, ilike, or, sql } from 'drizzle-orm';
import { DATABASE, type Database } from '../../database/database.module.js';
import {
  tradeAgreements,
  tariffAgreementPreferences,
} from '../../database/schema/index.js';

export type TradeAgreementRecord = typeof tradeAgreements.$inferSelect;
export type TariffAgreementPreferenceRecord =
  typeof tariffAgreementPreferences.$inferSelect;

@Injectable()
export class TradeAgreementsRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  // --- Trade Agreements (global catalog) ---

  async findAll(params: {
    q?: string;
    limit: number;
    offset: number;
  }): Promise<{ items: TradeAgreementRecord[]; total: number }> {
    const whereClause = params.q
      ? or(
          ilike(tradeAgreements.code, `%${params.q}%`),
          ilike(tradeAgreements.name, `%${params.q}%`),
          ilike(tradeAgreements.partnerCountries, `%${params.q}%`),
        )
      : undefined;

    const [items, countResult] = await Promise.all([
      this.db
        .select()
        .from(tradeAgreements)
        .where(whereClause)
        .orderBy(desc(tradeAgreements.createdAt))
        .limit(params.limit)
        .offset(params.offset),
      this.db
        .select({ count: sql<number>`count(*)::int` })
        .from(tradeAgreements)
        .where(whereClause),
    ]);

    return { items, total: countResult[0]?.count ?? 0 };
  }

  async findById(id: string): Promise<TradeAgreementRecord | undefined> {
    const result = await this.db
      .select()
      .from(tradeAgreements)
      .where(eq(tradeAgreements.id, id))
      .limit(1);
    return result[0];
  }

  async findByCode(code: string): Promise<TradeAgreementRecord | undefined> {
    const result = await this.db
      .select()
      .from(tradeAgreements)
      .where(eq(tradeAgreements.code, code))
      .limit(1);
    return result[0];
  }

  async insert(
    data: typeof tradeAgreements.$inferInsert,
  ): Promise<TradeAgreementRecord> {
    const [created] = await this.db
      .insert(tradeAgreements)
      .values(data)
      .returning();
    return created;
  }

  async update(
    id: string,
    data: Partial<typeof tradeAgreements.$inferInsert>,
  ): Promise<TradeAgreementRecord | undefined> {
    const result = await this.db
      .update(tradeAgreements)
      .set(data)
      .where(eq(tradeAgreements.id, id))
      .returning();
    return result[0];
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db
      .delete(tradeAgreements)
      .where(eq(tradeAgreements.id, id))
      .returning({ id: tradeAgreements.id });
    return result.length > 0;
  }

  // --- Tariff Agreement Preferences ---

  async findPreferencesByAgreement(
    agreementId: string,
  ): Promise<TariffAgreementPreferenceRecord[]> {
    return this.db
      .select()
      .from(tariffAgreementPreferences)
      .where(eq(tariffAgreementPreferences.agreementId, agreementId))
      .orderBy(desc(tariffAgreementPreferences.createdAt));
  }

  async findPreferencesByFraction(
    fractionId: string,
  ): Promise<TariffAgreementPreferenceRecord[]> {
    return this.db
      .select()
      .from(tariffAgreementPreferences)
      .where(eq(tariffAgreementPreferences.fractionId, fractionId))
      .orderBy(desc(tariffAgreementPreferences.createdAt));
  }

  async findPreferenceById(
    id: string,
  ): Promise<TariffAgreementPreferenceRecord | undefined> {
    const result = await this.db
      .select()
      .from(tariffAgreementPreferences)
      .where(eq(tariffAgreementPreferences.id, id))
      .limit(1);
    return result[0];
  }

  async findPreferenceByFractionAndAgreement(
    fractionId: string,
    agreementId: string,
  ): Promise<TariffAgreementPreferenceRecord | undefined> {
    const result = await this.db
      .select()
      .from(tariffAgreementPreferences)
      .where(
        and(
          eq(tariffAgreementPreferences.fractionId, fractionId),
          eq(tariffAgreementPreferences.agreementId, agreementId),
        ),
      )
      .limit(1);
    return result[0];
  }

  async insertPreference(
    data: typeof tariffAgreementPreferences.$inferInsert,
  ): Promise<TariffAgreementPreferenceRecord> {
    const [created] = await this.db
      .insert(tariffAgreementPreferences)
      .values(data)
      .returning();
    return created;
  }

  async deletePreference(id: string): Promise<boolean> {
    const result = await this.db
      .delete(tariffAgreementPreferences)
      .where(eq(tariffAgreementPreferences.id, id))
      .returning({ id: tariffAgreementPreferences.id });
    return result.length > 0;
  }
}
