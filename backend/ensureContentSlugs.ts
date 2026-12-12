import { pool } from "./db";
import { allocateUniqueSlug, slugifyTitle } from "@shared/contentSlug";
import { portalFromArticleCategory } from "@shared/articleCategories";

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
 * Ensure articles.slug / exams.slug exist, backfill slugs, and sync article.portal
 * from category so CMS blocks (portal + category) can list them.
 */
export async function ensureContentSlugs(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      if (!(await columnExists("articles", "slug"))) {
        await pool.query(`ALTER TABLE articles ADD COLUMN slug text`);
      }
      if (!(await columnExists("exams", "slug"))) {
        await pool.query(`ALTER TABLE exams ADD COLUMN slug text`);
      }

      const articleRows = await pool.query<{
        id: string;
        title: string;
        category: string;
        portal: string;
        slug: string | null;
      }>(`SELECT id, title, category, portal, slug FROM articles`);

      // Sync portal from category (fixes legacy group / mismatched rows)
      for (const row of articleRows.rows) {
        const expected = portalFromArticleCategory(row.category);
        if (row.portal === expected) continue;
        try {
          await pool.query(`UPDATE articles SET portal = $1 WHERE id = $2`, [
            expected,
            row.id,
          ]);
          row.portal = expected;
        } catch (err) {
          console.warn(
            `ensureContentSlugs: could not set portal=${expected} for article ${row.id}:`,
            err,
          );
        }
      }

      const usedArticle = new Set<string>();
      // Keep first occurrence of each portal::slug; reallocate collisions + missing
      for (const row of articleRows.rows) {
        if (!row.slug) continue;
        const key = `${row.portal}::${row.slug}`;
        if (usedArticle.has(key)) {
          row.slug = null;
          continue;
        }
        usedArticle.add(key);
      }

      for (const row of articleRows.rows) {
        if (row.slug) continue;
        const slug = await allocateUniqueSlug(row.title, async (s) =>
          usedArticle.has(`${row.portal}::${s}`),
        );
        usedArticle.add(`${row.portal}::${slug}`);
        row.slug = slug;
        await pool.query(`UPDATE articles SET slug = $1 WHERE id = $2`, [
          slug,
          row.id,
        ]);
      }

      const examRows = await pool.query<{
        id: string;
        title: string;
        slug: string | null;
      }>(`SELECT id, title, slug FROM exams`);

      const usedExam = new Set<string>();
      for (const row of examRows.rows) {
        if (!row.slug) continue;
        if (usedExam.has(row.slug)) {
          row.slug = null;
          continue;
        }
        usedExam.add(row.slug);
      }

      for (const row of examRows.rows) {
        if (row.slug) continue;
        const slug = await allocateUniqueSlug(row.title, async (s) =>
          usedExam.has(s),
        );
        usedExam.add(slug);
        row.slug = slug;
        await pool.query(`UPDATE exams SET slug = $1 WHERE id = $2`, [
          slug,
          row.id,
        ]);
      }

      // Create unique indexes only after collisions are repaired
      await pool.query(`
        CREATE UNIQUE INDEX IF NOT EXISTS articles_portal_slug_uidx
        ON articles (portal, slug) WHERE slug IS NOT NULL AND slug <> ''
      `);
      await pool.query(`
        CREATE UNIQUE INDEX IF NOT EXISTS exams_slug_uidx
        ON exams (slug) WHERE slug IS NOT NULL AND slug <> ''
      `);
    })().catch((err) => {
      ready = null;
      throw err;
    });
  }
  await ready;
}

export { slugifyTitle };
