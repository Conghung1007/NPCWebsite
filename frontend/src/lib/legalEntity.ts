/** Pháp nhân & liên hệ chính thức — TMĐT / footer / chính sách (17/12/2026). */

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
