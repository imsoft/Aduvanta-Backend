import { Inject, Injectable } from '@nestjs/common';
import { eq, and, desc, ilike, or } from 'drizzle-orm';
import { DATABASE, type Database } from '../../database/database.module.js';
import { customsPatents } from '../../database/schema/index.js';

export type CustomsPatentRecord = typeof customsPatents.$inferSelect;

@Injectable()
export class CustomsPatentsRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async findByOrganization(organizationId: string): Promise<CustomsPatentRecord[]> {
    return this.db
      .select()
      .from(customsPatents)
      .where(eq(customsPatents.organizationId, organizationId))
      .orderBy(desc(customsPatents.createdAt));
  }

  async findById(id: string): Promise<CustomsPatentRecord | undefined> {
    const result = await this.db
      .select()
      .from(customsPatents)
      .where(eq(customsPatents.id, id))
      .limit(1);
    return result[0];
  }

  async findByPatentNumberAndOrg(
    patentNumber: string,
    organizationId: string,
  ): Promise<CustomsPatentRecord | undefined> {
    const result = await this.db
      .select()
      .from(customsPatents)
      .where(
        and(
          eq(customsPatents.patentNumber, patentNumber),
          eq(customsPatents.organizationId, organizationId),
        ),
      )
      .limit(1);
    return result[0];
  }

  async insert(
    data: typeof customsPatents.$inferInsert,
  ): Promise<CustomsPatentRecord> {
    const [created] = await this.db
      .insert(customsPatents)
      .values(data)
      .returning();
    return created;
  }

  async update(
    id: string,
    organizationId: string,
    data: Partial<typeof customsPatents.$inferInsert>,
  ): Promise<CustomsPatentRecord | undefined> {
    const result = await this.db
      .update(customsPatents)
      .set(data)
      .where(
        and(
          eq(customsPatents.id, id),
          eq(customsPatents.organizationId, organizationId),
        ),
      )
      .returning();
    return result[0];
  }

  async delete(id: string, organizationId: string): Promise<boolean> {
    const result = await this.db
      .delete(customsPatents)
      .where(
        and(
          eq(customsPatents.id, id),
          eq(customsPatents.organizationId, organizationId),
        ),
      )
      .returning({ id: customsPatents.id });
    return result.length > 0;
  }
}
