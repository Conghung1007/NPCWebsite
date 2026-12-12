import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
  useCart,
  formatVnd,
  isClassCartItem,
  isExamPackageCartItem,
} from "@/hooks/useCart";
import {
  getEffectiveExamCount,
  formatExamCountShort,
  getPackageSaleInfo,
} from "@/lib/examPackageDisplay";
import { ExamPackagesSection } from "@/components/ExamPackagesSection";
import { CheckoutFlowShell } from "@/components/CheckoutFlowShell";
import { TNJS } from "@/lib/tnjsTheme";
import { useToast } from "@/hooks/use-toast";
import {
  Trash2,
  ShoppingBag,
  ArrowRight,
  BookOpen,
  Clock,
  ShieldCheck,
} from "lucide-react";

export default function CartPage() {
  const [, setLocation] = useLocation();
  const { cart, isLoading, removeItem, cancelPendingOrder } = useCart();
  const { toast } = useToast();
  const items = cart?.items ?? [];
  const pending = cart?.pendingOrder ?? null;

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <>
      <CheckoutFlowShell
        step="cart"
        title="Giỏ hàng"
        subtitle="Kiểm tra đơn trước khi thanh toán. Giỏ được giữ đến khi bạn hoàn tất hoặc hủy đơn chờ."
        maxWidth="3xl"
      >
        {pending ? (
          <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50/95 p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <div
                className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                style={{ backgroundColor: `${TNJS.orange}22` }}
              >
                <Clock className="h-4 w-4 text-amber-700" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-amber-950">
                  Đơn đang chờ thanh toán
                </p>
                <p className="mt-1 break-all text-sm text-amber-900/85">
                  Mã {pending.code} · {formatVnd(pending.totalVnd)}
                  {pending.expiresAt
                    ? ` · hết hạn ${new Date(pending.expiresAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}`
                    : ""}
                </p>
                <p className="mt-1 text-sm text-amber-900/70">
                  Giỏ vẫn giữ các mục này. Tiếp tục quét QR để hoàn tất. Sửa giỏ
                  (xóa/thêm) sẽ hủy QR hiện tại.
                </p>
                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <Button
                    className="w-full sm:w-auto"
                    onClick={() =>
                      setLocation(
                        `/checkout/success?order=${encodeURIComponent(pending.code)}`,
                      )
                    }
                  >
                    Tiếp tục thanh toán
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full sm:w-auto"
                    disabled={cancelPendingOrder.isPending}
                    onClick={async () => {
                      try {
                        await cancelPendingOrder.mutateAsync(pending.code);
                        toast({
                          title: "Đã hủy đơn chờ",
                          description: "Bạn có thể sửa giỏ và thanh toán lại.",
                        });
                      } catch (err: any) {
                        toast({
                          title: "Không hủy được đơn",
                          description: err?.message || "Thử lại sau",
                          variant: "destructive",
                        });
                      }
                    }}
                  >
                    {cancelPendingOrder.isPending
                      ? "Đang hủy..."
                      : "Hủy đơn chờ"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-emerald-200/80 bg-white/90 px-4 py-12 text-center sm:py-16">
            <div
              className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full"
              style={{ backgroundColor: `${TNJS.green}14` }}
            >
              <ShoppingBag
                className="h-7 w-7"
                style={{ color: TNJS.green }}
              />
            </div>
            <p className="mb-2 text-lg font-semibold text-neutral-900">
              Giỏ hàng trống
            </p>
            <p className="mx-auto max-w-md text-sm text-neutral-600">
              Chọn gói đề bên dưới để thêm vào giỏ, hoặc xem lớp đang mở.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a href="#cart-package-suggestions">
                <Button>Chọn gói đề</Button>
              </a>
              <Link href="/classes">
                <Button variant="outline">Xem lớp đang mở</Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <ul className="space-y-3">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-emerald-100/80 bg-white p-4 shadow-sm"
                >
                  <div className="min-w-0">
                    {isClassCartItem(item) ? (
                      <>
                        <Link
                          href={`/classes/${item.classSessionId}`}
                          className="font-semibold text-neutral-900 hover:text-primary"
                        >
                          {item.classSession.title}
                        </Link>
                        {item.classSession.scheduleText ? (
                          <p className="mt-1 text-sm text-neutral-500">
                            {item.classSession.scheduleText}
                          </p>
                        ) : null}
                        <p
                          className="mt-2 font-bold"
                          style={{ color: TNJS.greenDeep }}
                        >
                          {formatVnd(item.classSession.priceVnd)}
                        </p>
                      </>
                    ) : isExamPackageCartItem(item) ? (
                      <>
                        <div className="flex items-center gap-2 font-semibold text-neutral-900">
                          <BookOpen
                            className="h-4 w-4 shrink-0"
                            style={{ color: TNJS.green }}
                          />
                          <span>{item.examPackage.name}</span>
                        </div>
                        <p className="mt-1 text-sm text-neutral-500">
                          {formatExamCountShort(
                            getEffectiveExamCount(item.examPackage),
                          )}
                          {item.examPackage.level
                            ? ` · JLPT ${item.examPackage.level.toUpperCase()}`
                            : ""}
                          {" · "}
                          Mở quyền thi ngay sau thanh toán
                        </p>
                        <p
                          className="mt-2 font-bold"
                          style={{ color: TNJS.greenDeep }}
                        >
                          {(() => {
                            const sale = getPackageSaleInfo(item.examPackage);
                            return sale.onSale ? (
                              <>
                                <span className="mr-2 text-sm font-normal text-neutral-400 line-through">
                                  {formatVnd(sale.compareAtPriceVnd!)}
                                </span>
                                {formatVnd(sale.salePriceVnd)}
                              </>
                            ) : (
                              formatVnd(item.examPackage.priceVnd)
                            );
                          })()}
                        </p>
                      </>
                    ) : null}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0 text-red-600 hover:bg-red-50 hover:text-red-700"
                    onClick={() => removeItem.mutate(item.id)}
                    disabled={removeItem.isPending}
                    aria-label="Xóa khỏi giỏ"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </li>
              ))}
            </ul>

            {cart?.hasExamPackages ? (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/90 px-3 py-2.5 text-sm text-emerald-900">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                <p>
                  Gói đề là sản phẩm số: sau khi chuyển khoản thành công, quyền
                  thi được mở trên tài khoản của bạn. Cần đăng nhập trước khi
                  tạo đơn.
                </p>
              </div>
            ) : null}

            <div className="sticky bottom-3 z-10 rounded-2xl border border-emerald-100 bg-white/95 p-4 shadow-lg backdrop-blur sm:static sm:shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm text-neutral-500">Tổng thanh toán</p>
                  <p
                    className="break-words text-xl font-bold sm:text-2xl"
                    style={{ color: TNJS.greenDeep }}
                  >
                    {formatVnd(cart?.totalVnd || 0)}
                  </p>
                  <p className="mt-0.5 text-[11px] text-neutral-500">
                    Giá đã gồm toàn bộ — không phát sinh phí ẩn khi chuyển khoản
                  </p>
                </div>
                <Button
                  size="lg"
                  className="w-full shrink-0 sm:w-auto"
                  onClick={() =>
                    pending
                      ? setLocation(
                          `/checkout/success?order=${encodeURIComponent(pending.code)}`,
                        )
                      : setLocation("/checkout")
                  }
                >
                  {pending ? "Tiếp tục thanh toán" : "Thanh toán"}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </CheckoutFlowShell>

      <section
        id="cart-package-suggestions"
        className="py-14 sm:py-16"
        style={{ backgroundColor: TNJS.green }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ExamPackagesSection
            title={
              items.length === 0 ? "Gợi ý gói đề cho bạn" : "Thêm gói đề khác"
            }
            description={
              items.length === 0
                ? "Chọn gói theo trình độ JLPT — thêm vào giỏ rồi thanh toán để mở quyền thi."
                : "Bổ sung gói đề khác vào giỏ nếu cần luyện thêm cấp độ."
            }
            stayOnPage
            hideCartLink
          />
        </div>
      </section>
    </>
  );
}
