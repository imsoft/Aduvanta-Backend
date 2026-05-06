import { Inject, Injectable } from '@nestjs/common';
import { eq, and, desc, sql } from 'drizzle-orm';
import { DATABASE, type Database } from '../../database/database.module.js';
import { immexInventoryMovements } from '../../database/schema/index.js';

export type ImmexInventoryMovementRecord = typeof immexInventoryMovements.$inferSelect;

@Injectable()
export class ImmexInventoryRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async insert(
    data: typeof immexInventoryMovements.$inferInsert,
  ): Promise<ImmexInventoryMovementRecord> {
    const [created] = await this.db
      .insert(immexInventoryMovements)
      .values(data)
      .returning();
    return created;
  }

  async findByProgram(
    programId: string,
    organizationId: string,
    limit = 50,
    offset = 0,
  ): Promise<{ movements: ImmexInventoryMovementRecord[]; total: number }> {
    const where = and(
      eq(immexInventoryMovements.programId, programId),
      eq(immexInventoryMovements.organizationId, organizationId),
    );

    const [movements, countResult] = await Promise.all([
      this.db
        .select()
        .from(immexInventoryMovements)
        .where(where)
        .orderBy(desc(immexInventoryMovements.createdAt))
        .limit(limit)
        .offset(offset),
      this.db
        .select({ count: sql<number>`count(*)::int` })
        .from(immexInventoryMovements)
        .where(where),
    ]);

    return { movements, total: countResult[0]?.count ?? 0 };
  }

  async getBalance(
    programId: string,
    organizationId: string,
  ): Promise<Array<{ tariffFraction: string; description: string; unitOfMeasure: string; totalIn: string; totalOut: string; balance: string }>> {
    const rows = await this.db.execute(sql`
      SELECT
        tariff_fraction AS "tariffFraction",
        MAX(description) AS description,
        unit_of_measure AS "unitOfMeasure",
        COALESCE(SUM(CASE WHEN movement_type = 'IMPORT_TEMP' OR movement_type = 'ADJUSTMENT' THEN quantity::numeric ELSE 0 END), 0)::text AS "totalIn",
        COALESCE(SUM(CASE WHEN movement_type IN ('EXPORT_VIRTUAL', 'DEFINITIVE_EXPORT', 'RETURN', 'DEFINITIVE_CHANGE', 'SCRAP') THEN quantity::numeric ELSE 0 END), 0)::text AS "totalOut",
        COALESCE(
          SUM(CASE WHEN movement_type = 'IMPORT_TEMP' OR movement_type = 'ADJUSTMENT' THEN quantity::numeric ELSE -quantity::numeric END),
          0
        )::text AS balance
      FROM immex_inventory_movements
      WHERE program_id = ${programId}
        AND organization_id = ${organizationId}
      GROUP BY tariff_fraction, unit_of_measure
      ORDER BY tariff_fraction
    `);
    return rows.rows as Array<{ tariffFraction: string; description: string; unitOfMeasure: string; totalIn: string; totalOut: string; balance: string }>;
  }

  async getPendingReturns(
    programId: string,
    organizationId: string,
  ): Promise<Array<{ tariffFraction: string; description: string; quantity: string; unitOfMeasure: string; pedimentoNumber: string | null; pedimentoDate: string | null }>> {
    const rows = await this.db.execute(sql`
      SELECT
        tariff_fraction AS "tariffFraction",
        description,
        SUM(CASE WHEN movement_type = 'IMPORT_TEMP' THEN quantity::numeric ELSE -quantity::numeric END)::text AS quantity,
        unit_of_measure AS "unitOfMeasure",
        MAX(pedimento_number) AS "pedimentoNumber",
        MAX(pedimento_date::text) AS "pedimentoDate"
      FROM immex_inventory_movements
      WHERE program_id = ${programId}
        AND organization_id = ${organizationId}
        AND movement_type IN ('IMPORT_TEMP', 'EXPORT_VIRTUAL', 'DEFINITIVE_EXPORT', 'RETURN', 'DEFINITIVE_CHANGE', 'SCRAP')
      GROUP BY tariff_fraction, unit_of_measure, description
      HAVING SUM(CASE WHEN movement_type = 'IMPORT_TEMP' THEN quantity::numeric ELSE -quantity::numeric END) > 0
      ORDER BY tariff_fraction
    `);
    return rows.rows as Array<{ tariffFraction: string; description: string; quantity: string; unitOfMeasure: string; pedimentoNumber: string | null; pedimentoDate: string | null }>;
  }
}
