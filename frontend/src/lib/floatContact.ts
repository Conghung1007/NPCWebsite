import type { SiteSettingsInput } from "@shared/siteSettings";
import { LEGAL_ENTITY } from "@/lib/legalEntity";

/** Keys owned by Cpanel → Thông tin liên hệ → Nút nổi (group hub). */
export const FLOAT_WIDGET_KEYS = [
  "floatWidgetsEnabled",
  "floatCtaEnabled",
  "floatCtaLabel",
  "floatCtaHref",
  "floatCtaImageUrl",
  "floatMessengerEnabled",
  "floatMessengerUrl",
  "floatZaloEnabled",
  "floatCallEnabled",
] as const satisfies ReadonlyArray<keyof SiteSettingsInput>;

export type FloatWidgetKey = (typeof FLOAT_WIDGET_KEYS)[number];

/** Brand defaults when Cpanel fields are empty or still hold placeholder numbers. */
export const DEFAULT_FLOAT_HOTLINE = LEGAL_ENTITY.phone;
export const DEFAULT_FLOAT_CALL = LEGAL_ENTITY.phone;
export const DEFAULT_FLOAT_ZALO = `https://zalo.me/${LEGAL_ENTITY.phoneTel}`;
export const DEFAULT_FLOAT_MESSENGER = "https://m.me/NgoaiNguTriNhan";
export const DEFAULT_FLOAT_FACEBOOK = "https://www.facebook.com/NgoaiNguTriNhan/";

/** Sample / placeholder numbers that must never show on the live site. */
const PLACEHOLDER_PHONE_DIGITS = new Set([
  "02812345678",
  "0909123456",
  "0123456789",
  "0987654321",
]);

export function pickFloatWidgetFields(
  source: Partial<SiteSettingsInput> | null | undefined,
): Pick<SiteSettingsInput, FloatWidgetKey> {
  const s = source || {};
  return {
    floatWidgetsEnabled: s.floatWidgetsEnabled ?? true,
    floatCtaEnabled: s.floatCtaEnabled ?? true,
    floatCtaLabel: s.floatCtaLabel || "Tư vấn miễn phí",
    floatCtaHref: s.floatCtaHref || "/#tu-van",
    floatCtaImageUrl: s.floatCtaImageUrl || "",
    floatMessengerEnabled: s.floatMessengerEnabled ?? true,
    floatMessengerUrl: s.floatMessengerUrl || "",
    floatZaloEnabled: s.floatZaloEnabled ?? true,
    floatCallEnabled: s.floatCallEnabled ?? true,
  };
}

/**
 * Contact fields edited under Thông tin liên hệ (nút nổi) — Cấu hình chung
 * must not overwrite these when saving.
 */
export const CONTACT_OWNED_SITE_KEYS = [
  "companyName",
  "taxCode",
  "representative",
  "supportHours",
  "hotline",
  "email",
  "address",
  "facebookUrl",
  "zaloUrl",
  ...FLOAT_WIDGET_KEYS,
] as const satisfies ReadonlyArray<keyof SiteSettingsInput>;

export type ContactOwnedSiteKey = (typeof CONTACT_OWNED_SITE_KEYS)[number];

export function pickContactOwnedSiteFields(
  source: Partial<SiteSettingsInput> | null | undefined,
): Pick<SiteSettingsInput, ContactOwnedSiteKey> {
  const s = source || {};
  return {
    companyName: s.companyName || "",
    taxCode: s.taxCode || "",
    representative: s.representative || "",
    supportHours: s.supportHours || "",
    hotline: s.hotline || "",
    email: s.email || "",
    address: s.address || "",
    facebookUrl: s.facebookUrl || "",
    zaloUrl: s.zaloUrl || "",
    ...pickFloatWidgetFields(s),
  };
}

/** Keys for Cpanel → Pháp nhân / footer (group hub). */
export const LEGAL_ENTITY_SITE_KEYS = [
  "companyName",
  "taxCode",
  "representative",
  "supportHours",
  "hotline",
  "email",
  "address",
] as const satisfies ReadonlyArray<keyof SiteSettingsInput>;

export type LegalEntitySiteKey = (typeof LEGAL_ENTITY_SITE_KEYS)[number];

export function pickLegalEntitySiteFields(
  source: Partial<SiteSettingsInput> | null | undefined,
): Pick<SiteSettingsInput, LegalEntitySiteKey> {
  const s = source || {};
  return {
    companyName: s.companyName || "",
    taxCode: s.taxCode || "",
    representative: s.representative || "",
    supportHours: s.supportHours || "",
    hotline: s.hotline || "",
    email: s.email || "",
    address: s.address || "",
  };
}

export function digitsOnly(value: string): string {
  return (value || "").replace(/\D/g, "");
}

export function isPlaceholderPhone(value: string): boolean {
  const d = digitsOnly(value);
  if (!d) return true;
  if (PLACEHOLDER_PHONE_DIGITS.has(d)) return true;
  // Reject obvious templates like 028 1234 xxxx / 0909 123 xxx
  if (/^0281234/.test(d) || /^0909123/.test(d)) return true;
  return false;
}

/** Display label for hotline — falls back to official number. */
export function resolvePublicHotline(...candidates: Array<string | null | undefined>): string {
  for (const c of candidates) {
    const v = (c || "").trim();
    if (v && !isPlaceholderPhone(v)) return v;
  }
  return DEFAULT_FLOAT_HOTLINE;
}

/** tel:+84… href for Vietnamese numbers. */
export function formatTelHref(hotline: string): string | null {
  const digits = digitsOnly(hotline);
  if (!digits || isPlaceholderPhone(digits)) return null;
  if (digits.startsWith("84") && digits.length >= 11) return `tel:+${digits}`;
  if (digits.startsWith("0") && digits.length >= 9) {
    return `tel:+84${digits.slice(1)}`;
  }
  return `tel:+${digits}`;
}

/** Prefer explicit m.me URL; else derive from facebook.com/PageName. */
export function resolveMessengerUrl(
  messengerUrl: string,
  facebookUrl: string,
): string | null {
  const direct = (messengerUrl || "").trim();
  if (direct) {
    if (/^https?:\/\//i.test(direct)) return direct;
    if (direct.startsWith("m.me/")) return `https://${direct}`;
    return `https://m.me/${direct.replace(/^\/+/, "")}`;
  }
  const fb = (facebookUrl || "").trim();
  if (!fb) return null;
  try {
    const u = new URL(fb.startsWith("http") ? fb : `https://${fb}`);
    if (
      !/facebook\.com$/i.test(u.hostname) &&
      !/\.facebook\.com$/i.test(u.hostname)
    ) {
      return null;
    }
    const page = u.pathname.split("/").filter(Boolean)[0];
    if (
      !page ||
      page === "share" ||
      page === "profile.php" ||
      page === "people"
    ) {
      return null;
    }
    return `https://m.me/${decodeURIComponent(page)}`;
  } catch {
    return null;
  }
}

export function resolveZaloUrl(zaloUrl: string, hotline: string): string | null {
  const raw = (zaloUrl || "").trim();
  if (raw) {
    if (/^https?:\/\//i.test(raw) || raw.startsWith("//")) {
      return raw.startsWith("//") ? `https:${raw}` : raw;
    }
    if (raw.startsWith("zalo.me/")) return `https://${raw}`;
    const digits = digitsOnly(raw);
    if (digits) return `https://zalo.me/${digits}`;
    return null;
  }
  const phone = digitsOnly(hotline);
  return phone ? `https://zalo.me/${phone}` : null;
}

export function resolveTelHref(hotline: string): string | null {
  return formatTelHref(hotline);
}

export type FloatResolvedLinks = {
  messenger: string | null;
  zalo: string | null;
  call: string | null;
  callLabel: string;
  rightCount: number;
};

export type FloatResolveOptions = {
  /** First hotline line from contact_info when site_settings.hotline empty */
  contactHotline?: string | null;
};

/**
 * Resolve FAB hrefs. Empty Cpanel fields fall back to contact_info then brand defaults
 * so the right stack always shows like tnjs.vn out of the box.
 */
export function resolveFloatLinks(
  settings: Partial<SiteSettingsInput> | null | undefined,
  opts?: FloatResolveOptions,
): FloatResolvedLinks {
  const s = settings || {};
  const hotline = resolvePublicHotline(
    s.hotline,
    opts?.contactHotline,
    DEFAULT_FLOAT_CALL,
  );
  const zalo =
    s.floatZaloEnabled !== false
      ? resolveZaloUrl(s.zaloUrl || "", hotline) || DEFAULT_FLOAT_ZALO
      : null;
  const facebook = (s.facebookUrl || "").trim() || DEFAULT_FLOAT_FACEBOOK;
  const messengerDirect =
    (s.floatMessengerUrl || "").trim() || DEFAULT_FLOAT_MESSENGER;

  const messenger =
    s.floatMessengerEnabled !== false
      ? resolveMessengerUrl(messengerDirect, facebook) ||
        DEFAULT_FLOAT_MESSENGER
      : null;
  const call =
    s.floatCallEnabled !== false
      ? resolveTelHref(hotline) || formatTelHref(DEFAULT_FLOAT_CALL)
      : null;

  return {
    messenger,
    zalo,
    call,
    callLabel: hotline,
    rightCount: [messenger, zalo, call].filter(Boolean).length,
  };
}
