/**
 * Seed script for initial subscription plans.
 * Run with: npx tsx src/database/seed-plans.ts
 *
 * Safe to re-run — uses ON CONFLICT DO NOTHING on the `code` unique key.
 */
import 'dotenv/config';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { sql } from 'drizzle-orm';
import * as schema from './schema/index.js';

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is required');
}

const pool = new Pool({ connectionString: DATABASE_URL, ssl: true, max: 1 });
const db = drizzle(pool, { schema });

const PLANS = [
  {
    code: 'STARTER',
    name: 'Starter',
    status: 'ACTIVE' as const,
    maxUsers: 3,
    maxClients: 20,
    maxOperations: 100,
    maxStorageBytes: 536_870_912, // 512 MB (fits in integer column)
    maxIntegrations: 1,
    priceMonthly: '799.00',
    priceYearly: '7990.00',
    trialDays: 14,
    sortOrder: 1,
  },
  {
    code: 'PRO',
    name: 'Pro',
    status: 'ACTIVE' as const,
    maxUsers: 10,
    maxClients: 100,
    maxOperations: 1000,
    maxStorageBytes: 2_000_000_000, // ~2 GB (integer column max is 2,147,483,647)
    maxIntegrations: 5,
    priceMonthly: '1999.00',
    priceYearly: '19990.00',
    trialDays: 14,
    sortOrder: 2,
  },
  {
    code: 'ENTERPRISE',
    name: 'Enterprise',
    status: 'ACTIVE' as const,
    maxUsers: 50,
    maxClients: 9999,
    maxOperations: 99999,
    maxStorageBytes: 2_100_000_000, // ~2 GB (integer column max — upgrade schema to bigint to raise this)
    maxIntegrations: 20,
    priceMonthly: '4999.00',
    priceYearly: '49990.00',
    trialDays: 30,
    sortOrder: 3,
  },
];

async function seed() {
  console.log('Seeding plans…');

  for (const plan of PLANS) {
    await db.execute(
      sql`
        INSERT INTO plans (
          id, code, name, status,
          max_users, max_clients, max_operations, max_storage_bytes, max_integrations,
          price_monthly, price_yearly, trial_days, sort_order
        ) VALUES (
          ${crypto.randomUUID()}, ${plan.code}, ${plan.name}, ${plan.status},
          ${plan.maxUsers}, ${plan.maxClients}, ${plan.maxOperations},
          ${plan.maxStorageBytes}, ${plan.maxIntegrations},
          ${plan.priceMonthly}, ${plan.priceYearly},
          ${plan.trialDays}, ${plan.sortOrder}
        )
        ON CONFLICT (code) DO NOTHING
      `,
    );
    console.log(`  ${plan.code} — OK`);
  }

  console.log('Done.');
  await pool.end();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
