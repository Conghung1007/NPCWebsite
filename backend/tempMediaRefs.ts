import { pool } from "./db";

/** `/api/folder/file.ext` → `folder/file.ext` */
export function apiMediaUrlToObjectKey(
  url: string | null | undefined,
): string | null {
  if (!url || typeof url !== "string") return null;
  const match = url.match(/\/api\/([^/?#]+)\/([^/?#]+)/);
  if (!match) return null;
  return `${match[1]}/${match[2]}`;
}

/** Exam/qbank temp folders + article-temp-images. */
const TEMP_URL_RE =
  /\/api\/(?:(?:(?:qbank|exam)-)?temp-[a-z0-9-]+|article-temp-images)\/[A-Za-z0-9._-]+/g;

function collectTempUrlsFromText(text: string | null | undefined, out: Set<string>) {
  if (!text) return;
  TEMP_URL_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = TEMP_URL_RE.exec(text)) !== null) {
    const key = apiMediaUrlToObjectKey(match[0]);
    if (key) out.add(key);
  }
}

function collectAnyApiMediaFromText(
  text: string | null | undefined,
  out: Set<string>,
) {
  if (!text) return;
  const re = /\/api\/[A-Za-z0-9_-]+\/[A-Za-z0-9._-]+/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    const key = apiMediaUrlToObjectKey(match[0]);
    if (key) out.add(key);
  }
}

/**
 * Object keys still referenced by exams/questions/articles as temp media.
 * GC must not delete these even when older than maxAge.
 */
export async function loadReferencedTempObjectKeys(): Promise<Set<string>> {
  const keys = new Set<string>();

  const exams = await pool.query<{ s: string }>(
    `select sections::text as s from exams where sections::text like '%temp-%'`,
  );
  for (const row of exams.rows) collectTempUrlsFromText(row.s, keys);

  const questions = await pool.query<{ blob: string }>(
    `select concat_ws(' ',
        coalesce(audio_url, ''),
        coalesce(description_audio_url, ''),
        coalesce(image_url, ''),
        coalesce(description_image_url, ''),
        coalesce(image_urls::text, ''),
        coalesce(description_image_urls::text, ''),
        coalesce(options::text, '')
      ) as blob
     from questions
     where coalesce(audio_url, '') like '%temp-%'
        or coalesce(description_audio_url, '') like '%temp-%'
        or coalesce(image_url, '') like '%temp-%'
        or coalesce(description_image_url, '') like '%temp-%'
        or coalesce(image_urls::text, '') like '%temp-%'
        or coalesce(description_image_urls::text, '') like '%temp-%'
        or coalesce(options::text, '') like '%temp-%'`,
  );
  for (const row of questions.rows) collectTempUrlsFromText(row.blob, keys);

  try {
    const articles = await pool.query<{ blob: string }>(
      `select concat_ws(' ', coalesce(content, ''), coalesce(image_url, '')) as blob
       from articles
       where coalesce(content, '') like '%temp-%'
          or coalesce(image_url, '') like '%temp-%'`,
    );
    for (const row of articles.rows) collectTempUrlsFromText(row.blob, keys);
  } catch {
    // articles table may be unavailable — ignore
  }

  return keys;
}

/** All media object keys referenced in exam sections + question media fields. */
export async function loadReferencedMediaObjectKeys(): Promise<Set<string>> {
  const keys = new Set<string>();

  const exams = await pool.query<{ s: string }>(
    `select sections::text as s from exams where sections is not null`,
  );
  for (const row of exams.rows) collectAnyApiMediaFromText(row.s, keys);

  const questions = await pool.query<{ blob: string }>(
    `select concat_ws(' ',
        coalesce(audio_url, ''),
        coalesce(description_audio_url, ''),
        coalesce(image_url, ''),
        coalesce(description_image_url, ''),
        coalesce(image_urls::text, ''),
        coalesce(description_image_urls::text, ''),
        coalesce(options::text, '')
      ) as blob
     from questions
     where audio_url is not null
        or description_audio_url is not null
        or image_url is not null
        or description_image_url is not null
        or image_urls is not null
        or description_image_urls is not null
        or options is not null`,
  );
  for (const row of questions.rows) collectAnyApiMediaFromText(row.blob, keys);

  try {
    const articles = await pool.query<{ blob: string }>(
      `select concat_ws(' ', coalesce(content, ''), coalesce(image_url, '')) as blob
       from articles
       where coalesce(content, '') like '%/api/%'
          or coalesce(image_url, '') like '%/api/%'`,
    );
    for (const row of articles.rows) collectAnyApiMediaFromText(row.blob, keys);
  } catch {
    // articles table may be unavailable — ignore
  }

  return keys;
}

const SAFE_CLEANUP_PREFIXES = [
  "exam-description-audio/",
  "exam-description-images/",
  "exam-audio/",
  "exam-images/",
  "exam-answer-images/",
  "qbank-description-audio/",
  "qbank-description-images/",
  "qbank-audio/",
  "qbank-images/",
  "qbank-answer-images/",
  "description-audio/",
  "description-images/",
  "audio/",
  "article-images/",
] as const;

export function isSafeUnreferencedCleanupKey(key: string): boolean {
  return SAFE_CLEANUP_PREFIXES.some((p) => key.startsWith(p));
}
