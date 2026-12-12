/**
 * Lightweight HTML sanitizer for article bodies (TipTap + legacy HTML).
 * Strips scripts/iframes/handlers and blocks javascript: URLs. No DOM deps.
 */

const DANGEROUS_TAG_RE =
  /<\/?(?:script|style|iframe|object|embed|form|input|button|textarea|select|option|link|meta|base|svg|math|frame|frameset|applet|noscript)(?:\s[^>]*)?>/gi;

const EVENT_HANDLER_RE =
  /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;

const DANGEROUS_URL_ATTR_RE =
  /(\s(?:href|src|xlink:href|action|formaction)\s*=\s*)(["'])\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^"']*\2/gi;

const SRCDOC_RE = /\s+srcdoc\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;

export function sanitizeArticleHtml(html: string): string {
  if (!html) return "";
  let s = String(html);
  s = s.replace(/<!--[\s\S]*?-->/g, "");
  // Drop paired dangerous blocks (best-effort for script/style bodies)
  s = s.replace(
    /<(script|style|iframe|object|embed|form|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,
    "",
  );
  s = s.replace(DANGEROUS_TAG_RE, "");
  s = s.replace(EVENT_HANDLER_RE, "");
  s = s.replace(DANGEROUS_URL_ATTR_RE, "$1$2#$2");
  s = s.replace(SRCDOC_RE, "");
  return s;
}

const EMBED_HOSTS = new Set([
  "youtube.com",
  "youtube-nocookie.com",
  "youtu.be",
  "player.vimeo.com",
  "vimeo.com",
]);

/** Allow only common https embed hosts; otherwise null. */
export function sanitizeEmbedVideoUrl(
  url: string | null | undefined,
): string | null {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
    const ok = Array.from(EMBED_HOSTS).some(
      (allowed) => host === allowed || host.endsWith(`.${allowed}`),
    );
    if (!ok) return null;
    parsed.protocol = "https:";
    return parsed.toString();
  } catch {
    return null;
  }
}
