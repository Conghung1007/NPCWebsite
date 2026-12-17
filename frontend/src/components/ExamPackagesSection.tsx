import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { useToast } from "@/hooks/use-toast";
import { BookOpen, Check, Clock } from "lucide-react";
import { Link } from "wouter";
import { cn } from "@/lib/utils";
import { TNJS } from "@/lib/tnjsTheme";
import { TnjsPillTitle } from "@/components/TnjsUi";
import { ExamPackageDetailDialog } from "@/components/ExamPackageDetailDialog";
import {
  buildPackageCardBullets,
  formatExamCountShort,
  formatVnd as formatPackageVnd,
  getEffectiveExamCount,
  getPackageSaleInfo,
  packageLevelBanner,
} from "@/lib/examPackageDisplay";

type StorePackage = {
  id: string;
  name: string;
  description: string | null;
  level: string | null;
  examCount: number;
  priceVnd: number;
  compareAtPriceVnd?: number | null;
  linkedExamCount?: number;
  displayExamCount?: number;
};

type Entitlement = {
  id: string;
  level: string;
  packageId: string | null;
  status: string;
  amountVnd: number;
};

type MeResponse = {
  entitlements: Entitlement[];
  activeLevels: string[];
  activePackageIds: string[];
};

const LEVEL_ORDER = ["N5", "N4", "N3", "N2", "N1"];

function formatVnd(n: number) {
  return formatPackageVnd(n);
}

function PackageCardPrice({
  pkg,
  active,
  comingSoon = false,
}: {
  pkg: StorePackage;
  active: boolean;
  comingSoon?: boolean;
}) {
  const sale = getPackageSaleInfo(pkg);

  if (active) {
    return (
      <p className="mb-3 text-center text-sm font-bold" style={{ color: TNJS.green }}>
        Đã có quyền thi đầy đủ
      </p>
    );
  }

  if (comingSoon) {
    return (
      <p className="mb-3 text-center text-sm font-semibold text-neutral-500">
        Sắp ra mắt
      </p>
    );
  }

  if (sale.onSale) {
    return (
      <div
        className="mb-3 overflow-hidden rounded-lg border-2 text-center"
        style={{ borderColor: TNJS.orange, backgroundColor: `${TNJS.orange}10` }}
      >
        <div
          className="px-3 py-1.5 text-xs font-black uppercase tracking-[0.2em] text-white"
          style={{ backgroundColor: TNJS.orange }}
        >
          Sale off −{sale.discountPercent}%
        </div>
        <div className="px-3 py-2.5">
          <p className="text-sm font-semibold text-neutral-500 line-through tabular-nums">
            {formatVnd(sale.compareAtPriceVnd!)}
          </p>
          <p
            className="mt-0.5 text-[1.35rem] sm:text-[1.75rem] font-black tabular-nums leading-none break-words"
            style={{ color: TNJS.orange }}
          >
            {formatVnd(sale.salePriceVnd)}
          </p>
        </div>
      </div>
    );
  }

  return (
    <p className="mb-3 text-center text-xl font-extrabold tabular-nums text-neutral-900">
      {formatVnd(pkg.priceVnd)}
    </p>
  );
}

function sortPackages(list: StorePackage[]) {
  return [...list].sort((a, b) => {
    const ia = a.level ? LEVEL_ORDER.indexOf(a.level.toUpperCase()) : 99;
    const ib = b.level ? LEVEL_ORDER.indexOf(b.level.toUpperCase()) : 99;
    if (ia !== ib) return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    return a.name.localeCompare(b.name, "vi");
  });
}

function PackageCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-md animate-pulse">
      <div className="h-28 bg-white/30" style={{ backgroundColor: TNJS.green }} />
      <div className="h-10 bg-amber-200/80" />
      <div className="space-y-3 p-4" style={{ backgroundColor: TNJS.cream }}>
        <div className="h-4 bg-black/10 rounded w-4/5" />
        <div className="h-4 bg-black/10 rounded w-3/5" />
        <div className="h-4 bg-black/10 rounded w-2/3" />
      </div>
      <div className="h-20 bg-white p-4">
        <div className="h-8 bg-black/10 rounded" />
      </div>
    </div>
  );
}

export function ExamPackagesSection({
  title = "Gói đề luyện thi",
  description,
  showAccessGuide = false,
  align = "center",
  /** When true, stay on current page after add (e.g. cart suggestions). */
  stayOnPage = false,
  hideCartLink = false,
  titleVariant = "onGreen",
}: {
  title?: string;
  description?: string;
  showAccessGuide?: boolean;
  align?: "left" | "center" | "right";
  stayOnPage?: boolean;
  hideCartLink?: boolean;
  titleVariant?: "onGreen" | "onLight" | "onDark";
} = {}) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const { addPackage, cart } = useCart();
  const [detailPkg, setDetailPkg] = useState<StorePackage | null>(null);

  const { data: packages = [], isLoading } = useQuery<StorePackage[]>({
    queryKey: ["/api/exam-packages"],
    retry: false,
    staleTime: 0,
    refetchOnMount: "always",
  });

  const { data: me } = useQuery<MeResponse>({
    queryKey: ["/api/exam-packages/me"],
    enabled: isAuthenticated,
    retry: false,
  });

  const byPackageId = useMemo(() => {
    const map = new Map<string, Entitlement>();
    for (const row of me?.entitlements || []) {
      if (row.packageId) map.set(row.packageId, row);
    }
    return map;
  }, [me]);

  const cartPackageIds = useMemo(() => {
    const ids = new Set<string>();
    for (const item of cart?.items || []) {
      if (item.itemType === "exam_package" && item.packageId) {
        ids.add(item.packageId);
      }
    }
    return ids;
  }, [cart?.items]);

  const sorted = useMemo(() => {
    const list = sortPackages(packages);
    // On cart upsell only: hide packages already in cart. Storefront keeps them so users can open detail.
    if (stayOnPage && cartPackageIds.size > 0) {
      return list.filter((pkg) => !cartPackageIds.has(pkg.id));
    }
    return list;
  }, [packages, cartPackageIds, stayOnPage]);

  const detailEnt = detailPkg ? byPackageId.get(detailPkg.id) : undefined;
  const detailActive =
    !!detailPkg &&
    (detailEnt?.status === "active" ||
      (!!detailPkg.level && me?.activeLevels?.includes(detailPkg.level)));
  const detailPending = detailEnt?.status === "pending";
  const detailInCart = !!detailPkg && cartPackageIds.has(detailPkg.id);

  const handleAddToCart = (pkg: StorePackage) => {
    addPackage.mutate(pkg.id, {
      onSuccess: () => {
        toast({ title: "Đã thêm vào giỏ", description: pkg.name });
        setDetailPkg(null);
        if (!stayOnPage) {
          window.location.href = "/cart";
        }
      },
      onError: (err: Error) => {
        toast({
          title: "Không thêm được vào giỏ",
          description: err.message || "Thử lại sau.",
          variant: "destructive",
        });
      },
    });
  };

  const descTone =
    titleVariant === "onLight"
      ? "text-neutral-600"
      : titleVariant === "onDark"
        ? "text-white/70"
        : "text-white/85";

  return (
    <>
    <section aria-labelledby="exam-packages-heading">
      <TnjsPillTitle
        id="exam-packages-heading"
        variant={titleVariant}
        align={align}
        className="mb-4"
      >
        {title}
      </TnjsPillTitle>
      {description ? (
        <p
          className={cn(
            "mb-10 max-w-2xl text-sm sm:text-base",
            descTone,
            align === "center" && "mx-auto text-center",
            align === "left" && "mr-auto text-left",
            align === "right" && "ml-auto text-right",
          )}
        >
          {description}
        </p>
      ) : (
        <div className="mb-10" />
      )}

      {isLoading ? (
        <div className="grid gap-5 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <PackageCardSkeleton key={i} />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <div
          className={cn(
            "rounded-xl border-2 border-dashed px-6 py-14 text-center",
            titleVariant === "onLight"
              ? "border-neutral-300 bg-neutral-50 text-neutral-600"
              : "border-white/40 bg-white/10 text-white",
          )}
        >
          <BookOpen className="mx-auto mb-3 h-10 w-10 opacity-70" />
          <p className="text-sm opacity-90">
            {stayOnPage && cartPackageIds.size > 0 && packages.length > 0
              ? "Các gói đang bán đã có trong giỏ hoặc bạn đã sở hữu quyền thi."
              : "Chưa có gói đề đang bán. Admin tạo gói trong Cpanel → Quản lý gói đề."}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {sorted.map((pkg) => {
            const ent = byPackageId.get(pkg.id);
            const active =
              ent?.status === "active" ||
              (pkg.level && me?.activeLevels?.includes(pkg.level));
            const pending = ent?.status === "pending";
            const examCount = getEffectiveExamCount(pkg);
            const banner = packageLevelBanner(pkg);
            const bullets = buildPackageCardBullets(pkg, {
              active: !!active,
              pending: !!pending,
            });
            const comingSoon = examCount === 0 && !active;
            const inCart = cartPackageIds.has(pkg.id);

            return (
              <button
                key={pkg.id}
                type="button"
                onClick={() => setDetailPkg(pkg)}
                disabled={comingSoon}
                className={cn(
                  "group flex flex-col overflow-hidden rounded-xl bg-white text-left shadow-lg",
                  "transition-transform duration-300 hover:-translate-y-1.5 focus:outline-none",
                  "focus-visible:ring-2 focus-visible:ring-offset-2",
                  comingSoon && "cursor-not-allowed opacity-80",
                  titleVariant === "onLight"
                    ? "focus-visible:ring-emerald-600 focus-visible:ring-offset-white"
                    : "focus-visible:ring-white focus-visible:ring-offset-[color:var(--tnjs-green)]",
                )}
                style={{ ["--tnjs-green" as string]: TNJS.green }}
              >
                {/* Ảnh / banner cấp độ — tương tự khối ảnh khóa học tnjs.vn */}
                <div
                  className="relative flex h-32 flex-col items-center justify-center text-white"
                  style={{
                    background: `linear-gradient(160deg, ${TNJS.greenDeep} 0%, ${TNJS.greenBright} 100%)`,
                  }}
                >
                  <span className="text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-white/80">
                    {banner.subtitle}
                  </span>
                  <span className="mt-1 text-5xl font-black leading-none tracking-tight drop-shadow-sm">
                    {banner.title}
                  </span>
                  <span className="mt-2 rounded-full bg-white/20 px-3 py-0.5 text-xs font-semibold text-white">
                    {formatExamCountShort(examCount)}
                  </span>
                  {active ? (
                    <span className="absolute right-2 top-2 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[color:var(--tnjs-green)]">
                      Đã mở
                    </span>
                  ) : pending ? (
                    <span
                      className="absolute right-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                      style={{ backgroundColor: TNJS.orange }}
                    >
                      Chờ duyệt
                    </span>
                  ) : inCart ? (
                    <span className="absolute right-2 top-2 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-sky-700">
                      Trong giỏ
                    </span>
                  ) : comingSoon ? (
                    <span className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-neutral-600">
                      Sắp ra mắt
                    </span>
                  ) : null}
                </div>

                {/* Ruy băng vàng tiêu đề — như thẻ khóa học tnjs.vn */}
                <div
                  className="relative z-[1] -mt-1 px-3 py-2.5 text-center shadow-sm"
                  style={{ backgroundColor: TNJS.yellow }}
                >
                  <p className="text-[13px] font-extrabold uppercase leading-snug text-neutral-900 line-clamp-2">
                    {pkg.name}
                  </p>
                </div>

                {/* Bullet cream */}
                <div
                  className="flex-1 space-y-2 px-4 py-4"
                  style={{ backgroundColor: TNJS.cream }}
                >
                  {bullets.map((line) => (
                    <p
                      key={line}
                      className="flex items-start gap-2 text-[13px] leading-snug text-neutral-800"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0"
                        style={{ color: TNJS.green }}
                        strokeWidth={3}
                      />
                      <span>{line}</span>
                    </p>
                  ))}
                  {pkg.description ? (
                    <p className="pt-1 text-xs leading-relaxed text-neutral-600 line-clamp-2 pl-6">
                      {pkg.description}
                    </p>
                  ) : null}
                </div>

                {/* Giá + CTA cam */}
                <div className="border-t border-black/5 bg-white px-4 py-4">
                  <PackageCardPrice
                    pkg={pkg}
                    active={!!active}
                    comingSoon={comingSoon}
                  />
                  <span
                    className={cn(
                      "inline-flex w-full items-center justify-center gap-1.5 rounded-md px-3 py-2.5 text-sm font-bold uppercase tracking-wide text-white transition-colors whitespace-normal text-center leading-snug",
                      active && "opacity-90",
                    )}
                    style={{
                      backgroundColor: active
                        ? TNJS.green
                        : pending
                          ? "#D97706"
                          : comingSoon
                            ? "#9CA3AF"
                            : inCart
                              ? "#0284C7"
                              : TNJS.orange,
                    }}
                  >
                    {comingSoon ? (
                      "Đang cập nhật"
                    ) : pending ? (
                      <>
                        <Clock className="h-4 w-4" />
                        Xem các đề trong gói
                      </>
                    ) : (
                      "Xem các đề trong gói"
                    )}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <ExamPackageDetailDialog
        pkg={detailPkg}
        open={!!detailPkg}
        onOpenChange={(open) => {
          if (!open) setDetailPkg(null);
        }}
        ownsPackage={!!detailActive}
        pending={!!detailPending}
        inCart={detailInCart}
        isAuthenticated={isAuthenticated}
        addPending={addPackage.isPending}
        onAddToCart={() => {
          if (detailPkg) handleAddToCart(detailPkg);
        }}
      />

      {sorted.length > 0 ? (
        <div
          className={cn(
            "mt-8 rounded-xl border px-4 py-3 text-sm leading-relaxed",
            titleVariant === "onLight"
              ? "border-emerald-200 bg-white/90 text-neutral-700"
              : "border-white/25 bg-white/10 text-white/90",
          )}
        >
          <p className="font-semibold">Điều kiện sử dụng gói đề</p>
          <p className="mt-1.5 opacity-90">
            Giá hiển thị là giá cuối cùng, đã gồm thuế và phí (nếu có). Gói đề
            được kích hoạt tự động vào tài khoản của bạn sau khi thanh toán
            thành công, thời hạn sử dụng 12 tháng kể từ ngày kích hoạt, làm lại
            không giới hạn số lần trong thời hạn. Mỗi gói chỉ dùng trên một tài
            khoản cá nhân, không chia sẻ/chuyển nhượng. Gói đề là tài liệu luyện
            tập theo định dạng JLPT, không phải đề thi chính thức và không cam
            kết kết quả đậu. Điều kiện hoàn tiền xem tại{" "}
            <Link
              href="/chinh-sach-hoan-tien"
              className={cn(
                "font-semibold underline underline-offset-2",
                titleVariant === "onLight"
                  ? "text-emerald-800"
                  : "text-white",
              )}
            >
              Chính sách đổi trả và hoàn tiền
            </Link>
            .
          </p>
        </div>
      ) : null}

      {!hideCartLink && sorted.length > 0 ? (
        <p
          className={cn(
            "mt-6 text-center text-sm",
            titleVariant === "onLight" ? "text-neutral-600" : "text-white/80",
          )}
        >
          <Link
            href="/cart"
            className={cn(
              "font-semibold underline underline-offset-2",
              titleVariant === "onLight"
                ? "hover:text-neutral-900"
                : "hover:text-white",
            )}
          >
            Xem giỏ hàng
          </Link>
        </p>
      ) : null}
    </section>
    {showAccessGuide ? <ExamAccessGuide /> : null}
    </>
  );
}

export function ExamAccessGuide() {
  const steps = [
    {
      step: "01",
      title: "Khách",
      body: (
        <>
          Chỉ thi các đề{" "}
          <strong className="text-white">miễn phí</strong>.
        </>
      ),
    },
    {
      step: "02",
      title: "Tài khoản",
      body: (
        <>
          Thi đề miễn phí +{" "}
          <strong className="text-white">thi thử đề số 1</strong> mỗi cấp (tối đa{" "}
          <strong className="text-white">10 câu</strong>).
        </>
      ),
    },
    {
      step: "03",
      title: "Mua gói",
      body: (
        <>Mở toàn bộ đề trong gói đã chọn — thi không giới hạn lượt.</>
      ),
    },
  ] as const;

  return (
    <section
      className="mt-0 py-12 sm:py-16"
      style={{ backgroundColor: TNJS.charcoal }}
      aria-labelledby="exam-access-guide"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-white/15 bg-white/[0.03] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-8 overflow-hidden">
          <TnjsPillTitle
            id="exam-access-guide"
            variant="onDark"
            className="mb-6 sm:mb-10"
          >
            Quy trình và quyền thi
          </TnjsPillTitle>
          <div className="grid gap-3 sm:gap-5 md:grid-cols-3">
            {steps.map((item) => (
              <div
                key={item.step}
                className="flex h-full flex-col rounded-xl border border-white/12 bg-black/25 px-4 py-5 sm:px-5 sm:py-6 text-left"
              >
                <p
                  className="mb-3 text-xs font-bold tracking-[0.2em]"
                  style={{ color: TNJS.green }}
                >
                  {item.step}
                </p>
                <h3 className="mb-3 text-lg font-bold text-white">{item.title}</h3>
                <p className="text-sm leading-relaxed text-white/70">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
