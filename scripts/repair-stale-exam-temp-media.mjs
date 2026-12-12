/**
 * Clear stale temp-* media URLs from exam.sections when the R2 object is gone.
 * Dry-run by default. Pass --apply to write DB updates.
 *
 * Usage:
 *   node --env-file=backend/.env scripts/repair-stale-exam-temp-media.mjs
 *   node --env-file=backend/.env scripts/repair-stale-exam-temp-media.mjs --apply
 */
import pg from "pg";
import {
  S3Client,
  HeadObjectCommand,
  CopyObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";

const APPLY = process.argv.includes("--apply");

const accountId = process.env.R2_PRIMARY_ACCOUNT_ID;
const accessKeyId = process.env.R2_PRIMARY_ACCESS_KEY_ID;
const secretAccessKey = process.env.R2_PRIMARY_SECRET_ACCESS_KEY;
const bucket = process.env.R2_PRIMARY_BUCKET_NAME;

if (!accountId || !accessKeyId || !secretAccessKey || !bucket) {
  console.error("Missing R2_PRIMARY_* env");
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("Missing DATABASE_URL");
  process.exit(1);
}

const client = new S3Client({
  region: "auto",
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId, secretAccessKey },
});

async function exists(key) {
  try {
    await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    return true;
  } catch {
    return false;
  }
}

async function promote(tempKey, finalKey) {
  if (await exists(finalKey)) {
    if (await exists(tempKey)) {
      try {
        await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: tempKey }));
      } catch {
        /* ignore */
      }
    }
    return true;
  }
  if (!(await exists(tempKey))) return false;
  const encoded = `${bucket}/${tempKey.split("/").map(encodeURIComponent).join("/")}`;
  await client.send(
    new CopyObjectCommand({ Bucket: bucket, CopySource: encoded, Key: finalKey }),
  );
  try {
    await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: tempKey }));
  } catch {
    /* ignore */
  }
  return true;
}

function tempToFinal(url) {
  const m = url.match(/^\/api\/((?:qbank-|exam-)?)temp-([^/]+)\/(.+)$/);
  if (!m) return null;
  const [, ctx, kind, file] = m;
  return {
    tempKey: `${ctx}temp-${kind}/${file}`,
    finalKey: `${ctx}${kind}/${file}`,
    finalUrl: `/api/${ctx}${kind}/${file}`,
  };
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const { rows } = await pool.query(
  `select id, title, sections from exams where sections::text like '%temp-%'`,
);

let promoted = 0;
let cleared = 0;
let examsUpdated = 0;

for (const row of rows) {
  const sections = row.sections;
  let changed = false;

  for (const section of sections || []) {
    const audio = section.descriptionAudioUrl;
    if (typeof audio === "string" && audio.includes("temp-")) {
      const mapped = tempToFinal(audio);
      if (!mapped) continue;
      if (await promote(mapped.tempKey, mapped.finalKey)) {
        section.descriptionAudioUrl = mapped.finalUrl;
        promoted += 1;
        changed = true;
      } else {
        section.descriptionAudioUrl = "";
        cleared += 1;
        changed = true;
        console.log(`clear audio ${row.title}: ${audio}`);
      }
    }

    if (Array.isArray(section.descriptionImageUrls)) {
      const next = [];
      for (const url of section.descriptionImageUrls) {
        if (typeof url !== "string" || !url.includes("temp-")) {
          next.push(url);
          continue;
        }
        const mapped = tempToFinal(url);
        if (mapped && (await promote(mapped.tempKey, mapped.finalKey))) {
          next.push(mapped.finalUrl);
          promoted += 1;
          changed = true;
        } else {
          cleared += 1;
          changed = true;
          console.log(`clear image ${row.title}: ${url}`);
        }
      }
      section.descriptionImageUrls = next;
    }
  }

  if (changed) {
    examsUpdated += 1;
    if (APPLY) {
      await pool.query(`update exams set sections = $1::jsonb where id = $2`, [
        JSON.stringify(sections),
        row.id,
      ]);
    }
  }
}

console.log(
  JSON.stringify(
    {
      apply: APPLY,
      examsScanned: rows.length,
      examsUpdated,
      promoted,
      cleared,
    },
    null,
    2,
  ),
);

await pool.end();
