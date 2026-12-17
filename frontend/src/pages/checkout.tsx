import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  useCart,
  cartKeys,
  formatVnd,
  isClassCartItem,
  isExamPackageCartItem,
  type CartItemView,
} from "@/hooks/useCart";
import { getPackageSaleInfo } from "@/lib/examPackageDisplay";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useQueryClient } from "@tanstack/react-query";
import { CheckoutFlowShell } from "@/components/CheckoutFlowShell";
import { TNJS } from "@/lib/tnjsTheme";
import { LEGAL_PATHS } from "@/lib/legalEntity";
import { Lock, QrCode, UserRound } from "lucide-react";

const CHECKOUT_REDIRECT = "/checkout";

function linePriceVnd(item: CartItemView) {
  if (isClassCartItem(item)) return item.classSession.priceVnd;
  if (isExamPackageCartItem(item)) {
    const sale = getPackageSaleInfo(item.examPackage);
    return sale.onSale ? sale.salePriceVnd : item.examPackage.priceVnd;
  }
  return 0;
}

export default function CheckoutPage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { cart, isLoading } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [agreePolicy, setAgreePolicy] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    note: "",
  });

  const needsLogin = !!cart?.hasExamPackages;
  const items = cart?.items ?? [];
  const loginHref = `/login?redirect=${encodeURIComponent(CHECKOUT_REDIRECT)}`;
  const registerHref = `/register?redirect=${encodeURIComponent(CHECKOUT_REDIRECT)}`;

  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      fullName: prev.fullName || user.fullName || "",
      phone: prev.phone || user.phone || "",
      email: prev.email || user.email || "",
    }));
  }, [user]);

  useEffect(() => {
    if (isLoading) return;
    const code = cart?.pendingOrder?.code;
    if (code) {
      setLocation(`/checkout/success?order=${encodeURIComponent(code)}`);
    }
  }, [isLoading, cart?.pendingOrder?.code, setLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      toast({ title: "Giỏ hàng trống", variant: "destructive" });
      return;
    }
    if (needsLogin && !isAuthenticated) {
      toast({
        title: "Cần tài khoản",
        description: "Đăng ký hoặc đăng nhập để mở quyền thi gói đề.",
        variant: "destructive",
      });
      return;
    }
    if (!agreePolicy) {
      toast({
        title: "Cần đồng ý điều khoản",
        description:
          "Vui lòng xác nhận điều khoản dịch vụ và chính sách bảo mật trước khi tạo đơn.",
        variant: "destructive",
      });
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiRequest("POST", "/api/checkout", form);
      const data = await res.json();
      const orderCode = data.order?.code as string | undefined;
      if (!orderCode) {
        throw new Error(data.message || "Không nhận được mã đơn");
      }
      if (data.message && !data.payment?.qrImageUrl) {
        toast({
          title: "Đơn đã tạo",
          description: data.message,
        });
      }
      await queryClient.invalidateQueries({ queryKey: cartKeys.all });
      setLocation(`/checkout/success?order=${encodeURIComponent(orderCode)}`);
    } catch (err: any) {
      toast({
        title: "Không thanh toán được",
        description: err?.message || "Thử lại sau",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading || cart?.pendingOrder?.code) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-primary" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <CheckoutFlowShell
        step="info"
        title="Giỏ hàng trống"
        subtitle="Thêm sản phẩm vào giỏ trước khi thanh toán."
        maxWidth="lg"
        showTrust={false}
      >
        <div className="text-center">
          <Link href="/cart">
            <Button>Quay lại giỏ hàng</Button>
          </Link>
        </div>
      </CheckoutFlowShell>
    );
  }

  const orderSummary = (
    <aside className="h-fit rounded-2xl border border-emerald-100/80 bg-white p-4 shadow-sm sm:p-5">
      <h2 className="mb-4 font-semibold text-neutral-900">Đơn hàng của bạn</h2>
      <ul className="mb-4 space-y-3">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex min-w-0 justify-between gap-2 text-sm"
          >
            <span className="min-w-0 break-words line-clamp-2 text-neutral-700">
              {isClassCartItem(item)
                ? item.classSession.title
                : isExamPackageCartItem(item)
                  ? item.examPackage.name
                  : "—"}
            </span>
            <span className="shrink-0 font-medium text-neutral-900">
              {formatVnd(linePriceVnd(item))}
            </span>
          </li>
        ))}
      </ul>
      <div className="flex justify-between gap-2 border-t border-neutral-100 pt-3 font-bold">
        <span>Tổng thanh toán</span>
        <span className="break-words text-right" style={{ color: TNJS.greenDeep }}>
          {formatVnd(cart?.totalVnd || 0)}
        </span>
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-neutral-500">
        Thanh toán một lần bằng chuyển khoản VietQR. Không thu phí giao dịch
        thêm trên hệ thống.
      </p>
      <Link
        href="/cart"
        className="mt-4 inline-block text-sm font-medium hover:underline"
        style={{ color: TNJS.greenDeep }}
      >
        Sửa giỏ hàng
      </Link>
    </aside>
  );

  if (needsLogin && !isAuthenticated) {
    return (
      <CheckoutFlowShell
        step="info"
        title="Đăng nhập để mở quyền thi"
        subtitle="Gói đề gắn với tài khoản của bạn. Đăng ký nhanh (~1 phút) hoặc đăng nhập, rồi tiếp tục quét QR."
        maxWidth="lg"
      >
        <div className="mb-6">{orderSummary}</div>

        <div className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-100 bg-white p-4 text-sm text-neutral-700 shadow-sm">
          <UserRound
            className="mt-0.5 h-5 w-5 shrink-0"
            style={{ color: TNJS.green }}
          />
          <p>
            Sau thanh toán, quyền làm đề được mở ngay trên tài khoản đã đăng
            nhập — không cần gửi thêm giấy tờ.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <Link href={registerHref}>
            <Button size="lg" className="w-full">
              Đăng ký nhanh & tiếp tục
            </Button>
          </Link>
          <Link href={loginHref}>
            <Button size="lg" variant="outline" className="w-full">
              Đã có tài khoản — Đăng nhập
            </Button>
          </Link>
          <Link
            href="/cart"
            className="mt-1 text-center text-sm font-medium hover:underline"
            style={{ color: TNJS.greenDeep }}
          >
            Sửa giỏ hàng
          </Link>
        </div>
      </CheckoutFlowShell>
    );
  }

  return (
    <CheckoutFlowShell
      step="info"
      title="Thông tin thanh toán"
      subtitle={
        needsLogin
          ? "Xác nhận thông tin liên hệ, đồng ý điều khoản, rồi tạo mã QR chuyển khoản."
          : "Không bắt buộc tài khoản — nhập thông tin liên hệ để chúng tôi xác nhận đơn."
      }
      maxWidth="4xl"
    >
      <div className="grid gap-8 lg:grid-cols-5 lg:gap-10">
        <div className="lg:col-span-2 lg:order-2">{orderSummary}</div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-emerald-100/80 bg-white p-4 shadow-sm sm:p-6 lg:col-span-3 lg:order-1"
        >
          <div className="mb-2 flex items-start gap-3 rounded-xl border border-neutral-100 bg-neutral-50/80 px-3 py-3 text-sm text-neutral-700">
            <QrCode
              className="mt-0.5 h-5 w-5 shrink-0"
              style={{ color: TNJS.green }}
            />
            <div>
              <p className="font-medium text-neutral-900">
                Phương thức: chuyển khoản VietQR
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-neutral-500 sm:text-sm">
                Bước tiếp theo hiện mã QR và thông tin tài khoản nhận. Đơn tự
                xác nhận khi ngân hàng báo có tiền đúng số và đúng nội dung.
              </p>
            </div>
          </div>

          <div>
            <Label htmlFor="fullName">Họ và tên</Label>
            <Input
              id="fullName"
              required
              autoComplete="name"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="phone">Số điện thoại</Label>
            <Input
              id="phone"
              required
              inputMode="numeric"
              autoComplete="tel"
              pattern="[0-9]{10,11}"
              title="Nhập 10–11 chữ số"
              value={form.phone}
              onChange={(e) =>
                setForm({
                  ...form,
                  phone: e.target.value.replace(/[^\d]/g, "").slice(0, 11),
                })
              }
              className="mt-1.5"
            />
            <p className="mt-1 text-[11px] text-neutral-500">
              Dùng để liên hệ xác nhận đơn khi cần
            </p>
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1.5"
            />
            <p className="mt-1 text-[11px] text-neutral-500">
              Nhận thông tin đơn và hỗ trợ sau bán hàng
            </p>
          </div>
          <div>
            <Label htmlFor="note">Ghi chú (tuỳ chọn)</Label>
            <Textarea
              id="note"
              rows={3}
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              className="mt-1.5"
              placeholder="Ví dụ: lịch học mong muốn, ghi chú cho tư vấn viên…"
            />
          </div>

          <div className="rounded-xl border border-neutral-100 bg-neutral-50/60 px-3 py-3 text-sm leading-relaxed text-neutral-700">
            <p className="mb-3">
              Xem trước khi thanh toán:{" "}
              <Link
                href={LEGAL_PATHS.buyGuide}
                className="font-medium underline underline-offset-2"
                style={{ color: TNJS.greenDeep }}
              >
                Hướng dẫn mua hàng
              </Link>
              {" · "}
              <Link
                href={LEGAL_PATHS.payment}
                className="font-medium underline underline-offset-2"
                style={{ color: TNJS.greenDeep }}
              >
                Chính sách thanh toán
              </Link>
              {" · "}
              <Link
                href={LEGAL_PATHS.refund}
                className="font-medium underline underline-offset-2"
                style={{ color: TNJS.greenDeep }}
              >
                Chính sách hoàn tiền
              </Link>
            </p>
            <div className="flex items-start gap-3">
              <Checkbox
                id="agreePolicy"
                checked={agreePolicy}
                onCheckedChange={(v) => setAgreePolicy(v === true)}
                className="mt-0.5"
              />
              <label
                htmlFor="agreePolicy"
                className="text-sm leading-relaxed text-neutral-700"
              >
                Bằng việc bấm thanh toán, bạn xác nhận đã kiểm tra đúng gói/lớp,
                tài khoản nhận dịch vụ và tổng số tiền, đồng thời đồng ý với{" "}
                <Link
                  href={LEGAL_PATHS.terms}
                  className="font-medium underline underline-offset-2"
                  style={{ color: TNJS.greenDeep }}
                >
                  Điều khoản dịch vụ
                </Link>
                ,{" "}
                <Link
                  href={LEGAL_PATHS.payment}
                  className="font-medium underline underline-offset-2"
                  style={{ color: TNJS.greenDeep }}
                >
                  Chính sách thanh toán
                </Link>{" "}
                và{" "}
                <Link
                  href={LEGAL_PATHS.refund}
                  className="font-medium underline underline-offset-2"
                  style={{ color: TNJS.greenDeep }}
                >
                  Chính sách đổi trả, hoàn tiền
                </Link>
                .
              </label>
            </div>
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={submitting || !agreePolicy}
          >
            <Lock className="mr-2 h-4 w-4" />
            {submitting ? "Đang tạo đơn..." : "Tạo đơn & hiện QR chuyển khoản"}
          </Button>
          <p className="text-center text-[11px] leading-relaxed text-neutral-500">
            Bằng việc tạo đơn, bạn chưa bị trừ tiền — chỉ thanh toán khi bạn
            chủ động chuyển khoản qua QR. Tổng tiền cuối cùng đã hiển thị ở cột
            đơn hàng.
          </p>
        </form>
      </div>
    </CheckoutFlowShell>
  );
}
