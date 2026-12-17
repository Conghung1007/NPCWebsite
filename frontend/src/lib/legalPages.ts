import { LEGAL_BODIES } from "@/content/legalBodies";
import { LEGAL_PATHS } from "@/lib/legalEntity";

export type LegalPageMeta = {
  slug: string;
  path: string;
  title: string;
  description: string;
  group: "support" | "legal" | "about";
};

export const LEGAL_PAGES: LegalPageMeta[] = [
  {
    slug: "huong-dan-mua-hang",
    path: LEGAL_PATHS.buyGuide,
    title: "Hướng dẫn mua hàng và đăng ký",
    description:
      "Cách mua gói đề JLPT, đăng ký lớp học trực tuyến và lưu ý trước khi thanh toán.",
    group: "support",
  },
  {
    slug: "chinh-sach-thanh-toan",
    path: LEGAL_PATHS.payment,
    title: "Chính sách thanh toán",
    description:
      "Giá bán, phương thức VietQR, xác nhận thanh toán và chứng từ giao dịch.",
    group: "support",
  },
  {
    slug: "chinh-sach-cung-cap-dich-vu",
    path: LEGAL_PATHS.delivery,
    title: "Chính sách cung cấp dịch vụ",
    description:
      "Hình thức cung cấp dịch vụ số, thời gian kích hoạt và thời hạn sử dụng gói đề.",
    group: "support",
  },
  {
    slug: "chinh-sach-hoan-tien",
    path: LEGAL_PATHS.refund,
    title: "Chính sách đổi trả và hoàn tiền",
    description:
      "Điều kiện hoàn tiền 100%, hoàn một phần và cách gửi yêu cầu hoàn tiền.",
    group: "support",
  },
  {
    slug: "giai-quyet-khieu-nai",
    path: LEGAL_PATHS.complaint,
    title: "Cơ chế giải quyết khiếu nại và tranh chấp",
    description:
      "Kênh tiếp nhận khiếu nại, thời hạn xử lý và nguyên tắc giải quyết tranh chấp.",
    group: "support",
  },
  {
    slug: "dieu-khoan-dich-vu",
    path: LEGAL_PATHS.terms,
    title: "Điều khoản dịch vụ",
    description:
      "Điều khoản sử dụng website, tài khoản, đặt hàng và giới hạn trách nhiệm.",
    group: "legal",
  },
  {
    slug: "chinh-sach-bao-mat",
    path: LEGAL_PATHS.privacy,
    title: "Chính sách bảo mật thông tin cá nhân",
    description:
      "Dữ liệu thu thập, mục đích sử dụng, quyền của bạn và biện pháp bảo mật.",
    group: "legal",
  },
  {
    slug: "gioi-thieu",
    path: LEGAL_PATHS.about,
    title: "Giới thiệu Trí Nhân Academy",
    description:
      "Thông tin pháp nhân và phạm vi dịch vụ trên website Trí Nhân Academy.",
    group: "about",
  },
];

export function getLegalPage(slug: string): LegalPageMeta | undefined {
  return LEGAL_PAGES.find((p) => p.slug === slug);
}

export function getLegalBody(slug: string): string {
  return LEGAL_BODIES[slug] || "";
}

export const FOOTER_SUPPORT_LINKS = LEGAL_PAGES.filter(
  (p) => p.group === "support",
);
export const FOOTER_LEGAL_LINKS = LEGAL_PAGES.filter((p) => p.group === "legal");
