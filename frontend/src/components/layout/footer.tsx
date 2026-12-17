import type { ReactNode } from "react";
import { Link } from "wouter";
import {
  Facebook,
  Youtube,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Clock,
} from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { usePortal } from "@/contexts/PortalContext";
import {
  getFooterServices,
  filterNavByHiddenPaths,
  hiddenPathsForPortal,
  applyNavLabelOverrides,
} from "@/lib/portal";
import { TNJS } from "@/lib/tnjsTheme";
import { TriNhanBrand } from "@/components/TriNhanBrand";
import { useHiddenCmsPages, useCmsPageLabels } from "@/hooks/useCmsPages";
import { LEGAL_ENTITY } from "@/lib/legalEntity";
import {
  FOOTER_LEGAL_LINKS,
  FOOTER_SUPPORT_LINKS,
} from "@/lib/legalPages";
import { formatTelHref } from "@/lib/floatContact";

function SocialIcon({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: ReactNode;
}) {
  if (!href || href === "#") return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/85 transition-colors hover:bg-[#00A651] hover:text-white"
    >
      {children}
    </a>
  );
}

function FooterHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="mb-4 text-[11px] font-bold uppercase tracking-[0.14em] text-white/45">
      {children}
    </h3>
  );
}

function FooterLink({
  href,
  external,
  children,
}: {
  href: string;
  external?: boolean;
  children: ReactNode;
}) {
  const className =
    "text-sm leading-snug text-white/65 transition-colors hover:text-white";
  if (external || href.includes("?") || href.includes("#") || /^https?:/i.test(href)) {
    return (
      <a
        href={href}
        className={className}
        rel={external ? "noopener noreferrer" : undefined}
        target={external || /^https?:/i.test(href) ? "_blank" : undefined}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

/** Shorter labels keep columns visually even; full titles stay on the policy pages. */
const SUPPORT_FOOTER_LABELS: Record<string, string> = {
  "huong-dan-mua-hang": "Hướng dẫn mua hàng",
  "chinh-sach-thanh-toan": "Chính sách thanh toán",
  "chinh-sach-cung-cap-dich-vu": "Cung cấp dịch vụ",
  "chinh-sach-hoan-tien": "Đổi trả & hoàn tiền",
  "giai-quyet-khieu-nai": "Khiếu nại & tranh chấp",
};

const LEGAL_FOOTER_LABELS: Record<string, string> = {
  "dieu-khoan-dich-vu": "Điều khoản dịch vụ",
  "chinh-sach-bao-mat": "Chính sách bảo mật",
};

export function Footer() {
  const { portal, meta } = usePortal();
  const { data: settings } = useSiteSettings(portal);
  const { data: groupSettings } = useSiteSettings("group");
  const { data: hidden } = useHiddenCmsPages();
  const { data: pageLabels } = useCmsPageLabels();
  const services = applyNavLabelOverrides(
    filterNavByHiddenPaths(
      getFooterServices(portal),
      hiddenPathsForPortal(hidden?.entries, portal),
    ),
    pageLabels?.entries,
    portal,
  );

  const facebookHref =
    groupSettings?.facebookUrl?.trim() ||
    settings?.facebookUrl?.trim() ||
    "";
  const phoneHref =
    formatTelHref(LEGAL_ENTITY.phone) || `tel:+84${LEGAL_ENTITY.phoneTel.slice(1)}`;

  return (
    <footer
      className="w-full max-w-full overflow-x-hidden text-white"
      style={{ backgroundColor: TNJS.charcoal }}
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        {/* Brand row */}
        <div className="flex flex-col gap-6 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 max-w-xl">
            <TriNhanBrand
              size="md"
              tone="onDark"
              subtitle={portal === "group" ? undefined : meta.label}
            />
            <p className="mt-3 text-sm leading-relaxed text-white/55">
              {meta.tagline}. Website do {LEGAL_ENTITY.companyName} sở hữu và
              vận hành.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            <SocialIcon href={facebookHref} label="Facebook">
              <Facebook className="h-4 w-4" />
            </SocialIcon>
            <SocialIcon href={settings?.youtubeUrl || ""} label="YouTube">
              <Youtube className="h-4 w-4" />
            </SocialIcon>
            <SocialIcon href={settings?.linkedinUrl || ""} label="LinkedIn">
              <Linkedin className="h-4 w-4" />
            </SocialIcon>
          </div>
        </div>

        {/* Link columns — equal visual weight */}
        <div className="grid grid-cols-1 gap-8 py-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-12">
          <div>
            <FooterHeading>
              {portal === "group" ? "Cổng dịch vụ" : "Liên kết"}
            </FooterHeading>
            <ul className="space-y-2.5">
              <li>
                <FooterLink href="/gioi-thieu">Giới thiệu</FooterLink>
              </li>
              {services.map((service) => (
                <li key={`${service.href}-${service.name}`}>
                  <FooterLink
                    href={service.href}
                    external={service.external}
                  >
                    {service.name}
                  </FooterLink>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <FooterHeading>Hỗ trợ khách hàng</FooterHeading>
            <ul className="space-y-2.5">
              {FOOTER_SUPPORT_LINKS.map((item) => (
                <li key={item.slug}>
                  <FooterLink href={item.path}>
                    {SUPPORT_FOOTER_LABELS[item.slug] || item.title}
                  </FooterLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            <FooterHeading>Pháp lý</FooterHeading>
            <ul className="space-y-2.5">
              {FOOTER_LEGAL_LINKS.map((item) => (
                <li key={item.slug}>
                  <FooterLink href={item.path}>
                    {LEGAL_FOOTER_LABELS[item.slug] || item.title}
                  </FooterLink>
                </li>
              ))}
            </ul>
            <div className="mt-6 space-y-2.5 text-sm text-white/65">
              <p className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#00A651]" />
                <span>
                  <a href={phoneHref} className="hover:text-white">
                    {LEGAL_ENTITY.phone}
                  </a>
                  <span className="text-white/40"> · </span>
                  Zalo cùng số
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#00A651]" />
                <a
                  href={`mailto:${LEGAL_ENTITY.email}`}
                  className="break-all hover:text-white"
                >
                  {LEGAL_ENTITY.email}
                </a>
              </p>
              <p className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#00A651]" />
                <span>{LEGAL_ENTITY.supportHours}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Legal entity band — required disclosure, calmer hierarchy */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-5 sm:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-8">
            <div className="flex min-w-0 flex-1 items-start gap-2.5 text-sm leading-relaxed text-white/60">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#00A651]" />
              <div>
                <p className="font-medium text-white/80">
                  {LEGAL_ENTITY.companyName}
                </p>
                <p className="mt-1">{LEGAL_ENTITY.address}</p>
              </div>
            </div>
            <dl className="grid shrink-0 grid-cols-1 gap-3 text-sm sm:grid-cols-2 lg:max-w-md">
              <div>
                <dt className="text-[11px] uppercase tracking-wide text-white/40">
                  Mã số thuế
                </dt>
                <dd className="mt-0.5 font-medium text-white/85">
                  {LEGAL_ENTITY.taxCode}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-wide text-white/40">
                  Người đại diện
                </dt>
                <dd className="mt-0.5 font-medium text-white/85">
                  {LEGAL_ENTITY.representative}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[11px] uppercase tracking-wide text-white/40">
                  Website
                </dt>
                <dd className="mt-0.5">
                  <a
                    href={LEGAL_ENTITY.website}
                    className="font-medium text-white/85 hover:text-white"
                  >
                    {LEGAL_ENTITY.website.replace(/\/$/, "")}
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      <div style={{ backgroundColor: TNJS.orange }}>
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-4 text-center sm:px-6 md:flex-row md:text-left lg:px-8">
          <p className="text-sm font-medium text-white/95">
            © {new Date().getFullYear()} {LEGAL_ENTITY.companyName}. Bảo lưu mọi
            quyền.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-sm text-white/90">
            <Link href="/chinh-sach-bao-mat" className="hover:text-white">
              Bảo mật
            </Link>
            <Link href="/dieu-khoan-dich-vu" className="hover:text-white">
              Điều khoản
            </Link>
            <Link href="/chinh-sach-hoan-tien" className="hover:text-white">
              Hoàn tiền
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
