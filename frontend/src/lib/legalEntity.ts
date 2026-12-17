/** Pháp nhân & liên hệ chính thức — TMĐT / footer / chính sách (17/12/2026).
 *  Defaults when Cpanel site_settings fields are empty. */

export const LEGAL_ENTITY = {
  brandName: "Trí Nhân Academy",
  companyName: "CÔNG TY TNHH THƯƠNG MẠI N & P",
  taxCode: "0314484288",
  address:
    "354 Lê Quang Định, Phường Bình Lợi Trung, Thành phố Hồ Chí Minh, Việt Nam",
  representative: "Phan Thế Tài",
  phone: "0964 885 053",
  phoneTel: "0964885053",
  email: "info@np-company.vn",
  supportHours: "08:00–20:00, thứ Hai–thứ Bảy",
  website: "https://trinhanacademy.com/",
  policiesUpdatedAt: "17/12/2026",
} as const;

export type LegalEntityInfo = {
  brandName: string;
  companyName: string;
  taxCode: string;
  address: string;
  representative: string;
  phone: string;
  phoneTel: string;
  email: string;
  supportHours: string;
  website: string;
  policiesUpdatedAt: string;
};

/** Overlay from Cpanel → site_settings (group hub). Empty → LEGAL_ENTITY. */
export type LegalEntitySettingsOverlay = {
  companyName?: string | null;
  taxCode?: string | null;
  representative?: string | null;
  supportHours?: string | null;
  hotline?: string | null;
  email?: string | null;
  address?: string | null;
};

function digitsOnly(value: string): string {
  return (value || "").replace(/\D/g, "");
}

const PLACEHOLDER_PHONES = new Set([
  "02812345678",
  "0909123456",
  "0123456789",
  "0987654321",
]);

function pickPhone(raw: string | null | undefined): string {
  const v = (raw || "").trim();
  if (!v) return LEGAL_ENTITY.phone;
  const d = digitsOnly(v);
  if (
    !d ||
    PLACEHOLDER_PHONES.has(d) ||
    /^0281234/.test(d) ||
    /^0909123/.test(d)
  ) {
    return LEGAL_ENTITY.phone;
  }
  return v;
}

function pickText(
  raw: string | null | undefined,
  fallback: string,
): string {
  const v = (raw || "").trim();
  return v || fallback;
}

/** Resolve footer / legal disclosure from Cpanel settings with code defaults. */
export function resolveLegalEntity(
  settings?: LegalEntitySettingsOverlay | null,
): LegalEntityInfo {
  const phone = pickPhone(settings?.hotline);
  const phoneTel = digitsOnly(phone) || LEGAL_ENTITY.phoneTel;
  return {
    brandName: LEGAL_ENTITY.brandName,
    companyName: pickText(settings?.companyName, LEGAL_ENTITY.companyName),
    taxCode: pickText(settings?.taxCode, LEGAL_ENTITY.taxCode),
    address: pickText(settings?.address, LEGAL_ENTITY.address),
    representative: pickText(
      settings?.representative,
      LEGAL_ENTITY.representative,
    ),
    phone,
    phoneTel,
    email: pickText(settings?.email, LEGAL_ENTITY.email),
    supportHours: pickText(settings?.supportHours, LEGAL_ENTITY.supportHours),
    website: LEGAL_ENTITY.website,
    policiesUpdatedAt: LEGAL_ENTITY.policiesUpdatedAt,
  };
}

export const LEGAL_PATHS = {
  terms: "/dieu-khoan-dich-vu",
  privacy: "/chinh-sach-bao-mat",
  buyGuide: "/huong-dan-mua-hang",
  payment: "/chinh-sach-thanh-toan",
  delivery: "/chinh-sach-cung-cap-dich-vu",
  refund: "/chinh-sach-hoan-tien",
  complaint: "/giai-quyet-khieu-nai",
  about: "/gioi-thieu",
} as const;

export type LegalPathSlug = keyof typeof LEGAL_PATHS;

/** Absolute site paths — keep outside portal prefixes. */
export const LEGAL_SHARED_PATHS: string[] = Object.values(LEGAL_PATHS);
