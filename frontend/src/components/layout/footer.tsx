import type { ReactNode } from "react";
import { Link } from "wouter";
import {
  Facebook,
  Youtube,
  Linkedin,
  Building2,
  User,
  Phone,
  Mail,
  Clock,
  MapPin,
  Hash,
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
  if (
    external ||
    href.includes("?") ||
    href.includes("#") ||
    /^https?:/i.test(href)
  ) {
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

const contactLabel = "text-sm leading-snug text-white/65";
const contactValue = "text-white";

function ContactItem({
  icon,
  children,
}: {
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <li className="flex items-start gap-2.5">
      <span className="mt-0.5 shrink-0 text-[#00A651]">{icon}</span>
      <div className="min-w-0">{children}</div>
    </li>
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
    formatTelHref(LEGAL_ENTITY.phone) ||
    `tel:+84${LEGAL_ENTITY.phoneTel.slice(1)}`;

  return (
    <footer
      className="w-full max-w-full overflow-x-hidden text-white"
      style={{ backgroundColor: TNJS.charcoal }}
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        {/* Brand row */}
        <div className="flex flex-col gap-6 border-b border-white/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 flex-1">
            <TriNhanBrand
              size="md"
              tone="onDark"
              subtitle={portal === "group" ? undefined : meta.label}
            />
            <p className="mt-3 text-sm leading-relaxed text-white/55 md:whitespace-nowrap">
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

        {/* Four columns · same heading row + type */}
        <div className="grid grid-cols-1 gap-8 py-10 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.15fr] lg:gap-x-6 lg:gap-y-8">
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

          <div>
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
          </div>

          <div className="lg:-ml-8 xl:-ml-14">
            <FooterHeading>Thông tin liên hệ</FooterHeading>
            <ul className="space-y-2.5">
              <ContactItem icon={<Building2 className="h-4 w-4" />}>
                <p className={contactLabel}>
                  Tên công ty:{" "}
                  <span className={contactValue}>
                    {LEGAL_ENTITY.companyName}
                  </span>
                </p>
              </ContactItem>
              <ContactItem icon={<User className="h-4 w-4" />}>
                <p className={contactLabel}>
                  Người đại diện:{" "}
                  <span className={contactValue}>
                    {LEGAL_ENTITY.representative}
                  </span>
                </p>
              </ContactItem>
              <ContactItem icon={<Phone className="h-4 w-4" />}>
                <p className={contactLabel}>
                  Số điện thoại:{" "}
                  <a
                    href={phoneHref}
                    className={`${contactValue} transition-colors hover:text-white`}
                  >
                    {LEGAL_ENTITY.phone}
                  </a>
                </p>
              </ContactItem>
              <ContactItem icon={<Mail className="h-4 w-4" />}>
                <p className={`${contactLabel} break-all`}>
                  Email:{" "}
                  <a
                    href={`mailto:${LEGAL_ENTITY.email}`}
                    className={`${contactValue} transition-colors hover:text-white`}
                  >
                    {LEGAL_ENTITY.email}
                  </a>
                </p>
              </ContactItem>
              <ContactItem icon={<Clock className="h-4 w-4" />}>
                <p className={contactLabel}>
                  Giờ hỗ trợ:{" "}
                  <span className={contactValue}>
                    {LEGAL_ENTITY.supportHours}
                  </span>
                </p>
              </ContactItem>
              <ContactItem icon={<MapPin className="h-4 w-4" />}>
                <p className={contactLabel}>
                  Địa chỉ:{" "}
                  <span className={contactValue}>{LEGAL_ENTITY.address}</span>
                </p>
              </ContactItem>
              <ContactItem icon={<Hash className="h-4 w-4" />}>
                <p className={contactLabel}>
                  Mã số thuế:{" "}
                  <span className={contactValue}>{LEGAL_ENTITY.taxCode}</span>
                </p>
              </ContactItem>
            </ul>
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
