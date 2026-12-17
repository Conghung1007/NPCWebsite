import type { ReactNode } from "react";
import { Link } from "wouter";
import { Facebook, Youtube, Linkedin } from "lucide-react";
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
      className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-[#00A651] sm:h-10 sm:w-10"
    >
      {children}
    </a>
  );
}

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

  return (
    <footer
      className="w-full max-w-full py-12 text-white sm:py-16"
      style={{ backgroundColor: TNJS.charcoal }}
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          <div className="md:col-span-2 lg:col-span-1">
            <div className="mb-4">
              <TriNhanBrand
                size="md"
                tone="onDark"
                subtitle={portal === "group" ? undefined : meta.label}
              />
            </div>
            <div className="space-y-2 text-sm leading-relaxed text-white/70">
              <p>
                Website do {LEGAL_ENTITY.companyName} sở hữu và vận hành.
              </p>
              <p>
                Mã số doanh nghiệp/Mã số thuế:{" "}
                <span className="text-white/90">{LEGAL_ENTITY.taxCode}</span>
              </p>
              <p>Địa chỉ trụ sở: {LEGAL_ENTITY.address}</p>
              <p>
                Người đại diện theo pháp luật: {LEGAL_ENTITY.representative}
              </p>
              <p>
                Điện thoại/Zalo:{" "}
                <a
                  href={`tel:${LEGAL_ENTITY.phoneTel}`}
                  className="text-white/90 hover:text-white"
                >
                  {LEGAL_ENTITY.phone}
                </a>
                {" · "}
                Email:{" "}
                <a
                  href={`mailto:${LEGAL_ENTITY.email}`}
                  className="text-white/90 hover:text-white"
                >
                  {LEGAL_ENTITY.email}
                </a>
              </p>
              <p>Giờ hỗ trợ: {LEGAL_ENTITY.supportHours}</p>
              <p>
                Website:{" "}
                <a
                  href={LEGAL_ENTITY.website}
                  className="text-white/90 hover:text-white"
                >
                  {LEGAL_ENTITY.website.replace(/\/$/, "")}
                </a>
              </p>
            </div>
            <div className="mt-5 flex justify-center space-x-3 sm:justify-start">
              <SocialIcon href={facebookHref} label="Facebook">
                <Facebook className="h-4 w-4 sm:h-5 sm:w-5" />
              </SocialIcon>
              <SocialIcon href={settings?.youtubeUrl || ""} label="YouTube">
                <Youtube className="h-4 w-4 sm:h-5 sm:w-5" />
              </SocialIcon>
              <SocialIcon href={settings?.linkedinUrl || ""} label="LinkedIn">
                <Linkedin className="h-4 w-4 sm:h-5 sm:w-5" />
              </SocialIcon>
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-center text-base font-semibold sm:text-left sm:text-lg">
              {portal === "group" ? "Cổng dịch vụ" : "Liên kết"}
            </h3>
            <ul className="space-y-2 text-center text-white/60 sm:text-left">
              <li>
                <Link
                  href="/gioi-thieu"
                  className="transition-colors hover:text-white"
                >
                  Giới thiệu
                </Link>
              </li>
              {services.map((service) => (
                <li key={`${service.href}-${service.name}`}>
                  {service.external ||
                  service.href.includes("?") ||
                  service.href.includes("#") ? (
                    <a
                      href={service.href}
                      className="transition-colors hover:text-white"
                      rel={service.external ? "noopener noreferrer" : undefined}
                    >
                      {service.name}
                    </a>
                  ) : (
                    <Link
                      href={service.href}
                      className="transition-colors hover:text-white"
                    >
                      {service.name}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-center text-base font-semibold sm:text-left sm:text-lg">
              Hỗ trợ khách hàng
            </h3>
            <ul className="space-y-2 text-center text-sm text-white/60 sm:text-left">
              {FOOTER_SUPPORT_LINKS.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={item.path}
                    className="transition-colors hover:text-white"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-center text-base font-semibold sm:text-left sm:text-lg">
              Pháp lý
            </h3>
            <ul className="space-y-2 text-center text-sm text-white/60 sm:text-left">
              {FOOTER_LEGAL_LINKS.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={item.path}
                    className="transition-colors hover:text-white"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div
        className="mt-10 px-4 py-5 sm:px-6 lg:px-8"
        style={{ backgroundColor: TNJS.orange }}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center md:flex-row md:text-left">
          <div className="text-sm font-medium text-white">
            © {new Date().getFullYear()} {LEGAL_ENTITY.companyName}. Bảo lưu mọi
            quyền.
          </div>
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-white/90">
            <Link href="/chinh-sach-bao-mat" className="hover:text-white">
              Chính sách bảo mật
            </Link>
            <Link href="/dieu-khoan-dich-vu" className="hover:text-white">
              Điều khoản dịch vụ
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
