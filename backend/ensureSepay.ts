import { pool } from "./db";

let ready: Promise<void> | null = null;

async function columnExists(table: string, column: string): Promise<boolean> {
  const r = await pool.query(
    `SELECT 1 FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = $1 AND column_name = $2
     LIMIT 1`,
    [table, column],
  );
  return (r.rowCount ?? 0) > 0;
}

/**
 * Migrate orders / exam_package_orders off PayOS numeric codes onto sepay_code,
 * and create webhook idempotency log.
 */
export async function ensureSepaySchema(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      for (const table of ["orders", "exam_package_orders"] as const) {
        const tableCheck = await pool.query(
          `SELECT 1 FROM information_schema.tables
           WHERE table_schema = 'public' AND table_name = $1 LIMIT 1`,
          [table],
        );
        if ((tableCheck.rowCount ?? 0) === 0) continue;

        if (!(await columnExists(table, "sepay_code"))) {
          await pool.query(`ALTER TABLE ${table} ADD COLUMN sepay_code text`);
        }

        if (
          table === "orders" &&
          !(await columnExists(table, "source_cart_id"))
        ) {
          await pool.query(
            `ALTER TABLE orders ADD COLUMN source_cart_id varchar`,
          );
        }

        // Backfill from legacy human code (strip non-alnum) when missing
        await pool.query(`
          UPDATE ${table}
          SET sepay_code = UPPER(REGEXP_REPLACE(code, '[^A-Za-z0-9]', '', 'g'))
          WHERE sepay_code IS NULL OR sepay_code = ''
        `);

        // Resolve collisions by appending short id suffix
        const dups = await pool.query<{ sepay_code: string; cnt: number }>(`
          SELECT sepay_code, COUNT(*)::int AS cnt
          FROM ${table}
          WHERE sepay_code IS NOT NULL AND sepay_code <> ''
          GROUP BY sepay_code
          HAVING COUNT(*) > 1
        `);
        for (const dup of dups.rows) {
          const rows = await pool.query<{ id: string }>(
            `SELECT id FROM ${table} WHERE sepay_code = $1 ORDER BY created_at ASC`,
            [dup.sepay_code],
          );
          for (let i = 1; i < rows.rows.length; i++) {
            const suffix = rows.rows[i].id.replace(/-/g, "").slice(0, 6).toUpperCase();
            await pool.query(
              `UPDATE ${table} SET sepay_code = $1 WHERE id = $2`,
              [`${dup.sepay_code}${suffix}`.slice(0, 32), rows.rows[i].id],
            );
          }
        }

        await pool.query(`
          CREATE UNIQUE INDEX IF NOT EXISTS ${table}_sepay_code_uidx
          ON ${table} (sepay_code)
          WHERE sepay_code IS NOT NULL AND sepay_code <> ''
        `);

        // Relax legacy PayOS column so new inserts need not supply it
        if (await columnExists(table, "payos_order_code")) {
          try {
            await pool.query(
              `ALTER TABLE ${table} ALTER COLUMN payos_order_code DROP NOT NULL`,
            );
          } catch {
            // already nullable or constraint name differs
          }
        }
      }

      await pool.query(`
        CREATE TABLE IF NOT EXISTS payment_webhook_events (
          id varchar PRIMARY KEY DEFAULT gen_random_uuid(),
          provider text NOT NULL DEFAULT 'sepay',
          external_id text NOT NULL,
          sepay_code text,
          amount_vnd integer,
          order_kind text,
          order_id varchar,
          raw jsonb,
          created_at timestamp NOT NULL DEFAULT now()
        )
      `);
      await pool.query(`
        CREATE UNIQUE INDEX IF NOT EXISTS payment_webhook_events_provider_ext_uidx
        ON payment_webhook_events (provider, external_id)
      `);
    })().catch((err) => {
      ready = null;
      throw err;
    });
  }
  await ready;
}
