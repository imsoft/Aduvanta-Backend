import { Inject, Injectable } from '@nestjs/common';
import { eq, and, desc, ilike, or, sql, inArray } from 'drizzle-orm';
import { DATABASE, type Database } from '../../database/database.module.js';
import {
  shipments,
  shipmentStages,
  shipmentEntries,
  shipmentComments,
} from '../../database/schema/index.js';

export type ShipmentRecord = typeof shipments.$inferSelect;
export type ShipmentStageRecord = typeof shipmentStages.$inferSelect;
export type ShipmentEntryRecord = typeof shipmentEntries.$inferSelect;
export type ShipmentCommentRecord = typeof shipmentComments.$inferSelect;

@Injectable()
export class ShipmentsRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async findByOrganization(
    organizationId: string,
    limit: number,
    offset: number,
    filters: { q?: string; status?: string; type?: string } = {},
  ): Promise<{ shipments: ShipmentRecord[]; total: number }> {
    const conditions = [eq(shipments.organizationId, organizationId)];

    if (filters.status) {
      conditions.push(
        eq(shipments.status, filters.status as ShipmentRecord['status']),
      );
    }

    if (filters.type) {
      conditions.push(
        eq(shipments.type, filters.type as ShipmentRecord['type']),
      );
    }

    if (filters.q) {
      const pattern = `%${filters.q}%`;
      conditions.push(
        or(
          ilike(shipments.trackingNumber, pattern),
          ilike(shipments.clientReference, pattern),
          ilike(shipments.clientName, pattern),
          ilike(shipments.billOfLading, pattern),
        )!,
      );
    }

    const where = and(...conditions);

    const [rows, countResult] = await Promise.all([
      this.db
        .select()
        .from(shipments)
        .where(where)
        .orderBy(desc(shipments.createdAt))
        .limit(limit)
        .offset(offset),
      this.db
        .select({ count: sql<number>`count(*)::int` })
        .from(shipments)
        .where(where),
    ]);

    return { shipments: rows, total: countResult[0].count };
  }

  async search(
    organizationId: string,
    q: string,
    limit: number,
  ): Promise<ShipmentRecord[]> {
    const pattern = `%${q}%`;
    return this.db
      .select()
      .from(shipments)
      .where(
        and(
          eq(shipments.organizationId, organizationId),
          or(
            ilike(shipments.trackingNumber, pattern),
            ilike(shipments.clientReference, pattern),
            ilike(shipments.billOfLading, pattern),
          )!,
        ),
      )
      .orderBy(desc(shipments.createdAt))
      .limit(limit);
  }

  async findByOrganizationAndId(
    id: string,
    organizationId: string,
  ): Promise<ShipmentRecord | undefined> {
    const [row] = await this.db
      .select()
      .from(shipments)
      .where(
        and(
          eq(shipments.id, id),
          eq(shipments.organizationId, organizationId),
        ),
      );
    return row;
  }

  async findStagesByShipment(shipmentId: string): Promise<ShipmentStageRecord[]> {
    return this.db
      .select()
      .from(shipmentStages)
      .where(eq(shipmentStages.shipmentId, shipmentId))
      .orderBy(shipmentStages.startedAt);
  }

  async findEntriesByShipment(shipmentId: string): Promise<ShipmentEntryRecord[]> {
    return this.db
      .select()
      .from(shipmentEntries)
      .where(eq(shipmentEntries.shipmentId, shipmentId));
  }

  async findCommentsByShipment(shipmentId: string): Promise<ShipmentCommentRecord[]> {
    return this.db
      .select()
      .from(shipmentComments)
      .where(eq(shipmentComments.shipmentId, shipmentId))
      .orderBy(desc(shipmentComments.createdAt));
  }

  async findEntryLink(
    shipmentId: string,
    entryId: string,
  ): Promise<ShipmentEntryRecord | undefined> {
    const [row] = await this.db
      .select()
      .from(shipmentEntries)
      .where(
        and(
          eq(shipmentEntries.shipmentId, shipmentId),
          eq(shipmentEntries.entryId, entryId),
        ),
      );
    return row;
  }

  async findEntryLinkById(id: string): Promise<ShipmentEntryRecord | undefined> {
    const [row] = await this.db
      .select()
      .from(shipmentEntries)
      .where(eq(shipmentEntries.id, id));
    return row;
  }

  async findStageById(id: string): Promise<ShipmentStageRecord | undefined> {
    const [row] = await this.db
      .select()
      .from(shipmentStages)
      .where(eq(shipmentStages.id, id));
    return row;
  }

  async insert(
    data: typeof shipments.$inferInsert,
  ): Promise<ShipmentRecord> {
    const [created] = await this.db
      .insert(shipments)
      .values(data)
      .returning();
    return created;
  }

  async update(
    id: string,
    data: Partial<typeof shipments.$inferInsert>,
  ): Promise<ShipmentRecord> {
    const [updated] = await this.db
      .update(shipments)
      .set(data)
      .where(eq(shipments.id, id))
      .returning();
    return updated;
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(shipments).where(eq(shipments.id, id));
  }

  async insertStage(
    data: typeof shipmentStages.$inferInsert,
  ): Promise<ShipmentStageRecord> {
    const [created] = await this.db
      .insert(shipmentStages)
      .values(data)
      .returning();
    return created;
  }

  async updateStage(
    id: string,
    data: Partial<typeof shipmentStages.$inferInsert>,
  ): Promise<ShipmentStageRecord> {
    const [updated] = await this.db
      .update(shipmentStages)
      .set(data)
      .where(eq(shipmentStages.id, id))
      .returning();
    return updated;
  }

  async insertComment(
    data: typeof shipmentComments.$inferInsert,
  ): Promise<ShipmentCommentRecord> {
    const [created] = await this.db
      .insert(shipmentComments)
      .values(data)
      .returning();
    return created;
  }

  async insertEntry(
    data: typeof shipmentEntries.$inferInsert,
  ): Promise<ShipmentEntryRecord> {
    const [created] = await this.db
      .insert(shipmentEntries)
      .values(data)
      .returning();
    return created;
  }

  async deleteEntry(id: string): Promise<void> {
    await this.db
      .delete(shipmentEntries)
      .where(eq(shipmentEntries.id, id));
  }
}
