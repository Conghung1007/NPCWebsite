import { z } from "zod";
import type { PortalId } from "./portal";

export const siteSettingsInputSchema = z.object({
  siteName: z.string().max(200).optional().default(""),
  companyName: z.string().max(300).optional().default(""),
  taxCode: z.string().max(50).optional().default(""),
  representative: z.string().max(120).optional().default(""),
  supportHours: z.string().max(200).optional().default(""),
  hotline: z.string().max(50).optional().default(""),
  email: z.string().max(120).optional().default(""),
  address: z.string().max(500).optional().default(""),
  facebookUrl: z.string().max(500).optional().default(""),
  youtubeUrl: z.string().max(500).optional().default(""),
  zaloUrl: z.string().max(500).optional().default(""),
  linkedinUrl: z.string().max(500).optional().default(""),
  tiktokUrl: z.string().max(500).optional().default(""),
  logoUrl: z.string().max(500).optional().default(""),
  logoFooterUrl: z.string().max(500).optional().default(""),
  faviconUrl: z.string().max(500).optional().default(""),
  privacyUrl: z
    .string()
    .max(500)
    .optional()
    .default("/chinh-sach-bao-mat"),
  termsUrl: z
    .string()
    .max(500)
    .optional()
    .default("/dieu-khoan-dich-vu"),
  popupEnabled: z.boolean().optional().default(false),
  popupTitle: z.string().max(200).optional().default(""),
  popupBody: z.string().max(2000).optional().default(""),
  popupImageUrl: z.string().max(500).optional().default(""),
  popupLinkUrl: z.string().max(500).optional().default(""),
  popupDelayMs: z.number().int().min(0).max(60000).optional().default(1500),
  floatWidgetsEnabled: z.boolean().optional().default(true),
  floatCtaEnabled: z.boolean().optional().default(true),
  floatCtaLabel: z.string().max(80).optional().default("Tư vấn miễn phí"),
  floatCtaHref: z.string().max(500).optional().default("/#tu-van"),
  floatCtaImageUrl: z.string().max(500).optional().default(""),
  floatMessengerEnabled: z.boolean().optional().default(true),
  floatMessengerUrl: z.string().max(500).optional().default(""),
  floatZaloEnabled: z.boolean().optional().default(true),
  floatCallEnabled: z.boolean().optional().default(true),
});

export type SiteSettingsInput = z.infer<typeof siteSettingsInputSchema>;

export type PublicSiteSettings = SiteSettingsInput & { portal: PortalId };

export const DEFAULT_SITE_SETTINGS: SiteSettingsInput = {
  siteName: "Trí Nhân Academy",
  companyName: "CÔNG TY TNHH THƯƠNG MẠI N & P",
  taxCode: "0314484288",
  representative: "Phan Thế Tài",
  supportHours: "08:00–20:00, thứ Hai–thứ Bảy",
  hotline: "0964 885 053",
  email: "info@np-company.vn",
  address:
    "354 Lê Quang Định, Phường Bình Lợi Trung, Thành phố Hồ Chí Minh, Việt Nam",
  facebookUrl: "",
  youtubeUrl: "",
  zaloUrl: "",
  linkedinUrl: "",
  tiktokUrl: "",
  logoUrl: "",
  logoFooterUrl: "",
  faviconUrl: "",
  privacyUrl: "/chinh-sach-bao-mat",
  termsUrl: "/dieu-khoan-dich-vu",
  popupEnabled: false,
  popupTitle: "",
  popupBody: "",
  popupImageUrl: "",
  popupLinkUrl: "",
  popupDelayMs: 1500,
  floatWidgetsEnabled: true,
  floatCtaEnabled: true,
  floatCtaLabel: "Tư vấn miễn phí",
  floatCtaHref: "/#tu-van",
  floatCtaImageUrl: "",
  floatMessengerEnabled: true,
  floatMessengerUrl: "",
  floatZaloEnabled: true,
  floatCallEnabled: true,
};

export function mergeSiteSettings(
  row: Partial<SiteSettingsInput> | null | undefined,
): SiteSettingsInput {
  return { ...DEFAULT_SITE_SETTINGS, ...(row || {}) };
}
