import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  useCart,
  cartKeys,
  formatVnd,
  isClassCartItem,
  isExamPackageCartItem,
} from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useQueryClient } from "@tanstack/react-query";

const CHECKOUT_REDIRECT = "/checkout";

export default function CheckoutPage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { cart, isLoading } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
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

  // Already have unpaid QR for this cart → resume instead of creating another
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
      // Cart stays until paid — refresh so pendingOrder banner is ready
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
      <div className="min-h-[40vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <h1 className="text-xl font-semibold mb-4">Giỏ hàng trống</h1>
        <Link href="/cart">
          <Button>Quay lại giỏ hàng</Button>
        </Link>
      </div>
    );
  }

  if (needsLogin && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-emerald-50/60 to-white">
        <div className="max-w-lg mx-auto px-4 py-16">
          <h1 className="font-serif text-2xl font-bold mb-2 text-center">
            Bước cuối — tài khoản để mở quyền thi
          </h1>
          <p className="text-sm text-muted-foreground text-center mb-8">
            Giỏ đã sẵn sàng. Đăng ký nhanh (~1 phút, xác minh email) hoặc đăng
            nhập rồi quét QR chuyển khoản.
          </p>

          <div className="border border-emerald-100 bg-white p-5 mb-6 space-y-3">
            <h2 className="font-semibold text-sm">Đơn của bạn</h2>
            {items.map((item) => (
              <div key={item.id} className="flex justify-between gap-2 text-sm">
                <span className="line-clamp-2">
                  {isClassCartItem(item)
                    ? item.classSession.title
                    : isExamPackageCartItem(item)
                      ? item.examPackage.name
                      : "—"}
                </span>
                <span className="shrink-0 font-medium">
                  {formatVnd(
                    isClassCartItem(item)
                      ? item.classSession.priceVnd
                      : isExamPackageCartItem(item)
                        ? item.examPackage.priceVnd
                        : 0,
                  )}
                </span>
              </div>
            ))}
            <div className="flex justify-between border-t pt-3 font-bold">
              <span>Tổng</span>
              <span className="text-primary">{formatVnd(cart?.totalVnd || 0)}</span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Link href={registerHref}>
              <Button size="lg" className="w-full">
                Đăng ký nhanh & thanh toán
              </Button>
            </Link>
            <Link href={loginHref}>
              <Button size="lg" variant="outline" className="w-full">
                Đã có tài khoản — Đăng nhập
              </Button>
            </Link>
            <Link href="/cart" className="text-center text-sm text-primary mt-2">
              Sửa giỏ hàng
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/60 to-white overflow-x-hidden">
      <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12 grid gap-8 lg:gap-10 lg:grid-cols-5">
        <aside className="lg:col-span-2 lg:order-2 border border-emerald-100 bg-white p-4 sm:p-5 h-fit rounded-xl">
          <h2 className="font-semibold mb-4">Đơn hàng</h2>
          <ul className="space-y-3 mb-4">
            {items.map((item) => (
              <li key={item.id} className="flex justify-between gap-2 text-sm min-w-0">
                <span className="line-clamp-2 min-w-0 break-words">
                  {isClassCartItem(item)
                    ? item.classSession.title
                    : isExamPackageCartItem(item)
                      ? item.examPackage.name
                      : "—"}
                </span>
                <span className="shrink-0 font-medium">
                  {formatVnd(
                    isClassCartItem(item)
                      ? item.classSession.priceVnd
                      : isExamPackageCartItem(item)
                        ? item.examPackage.priceVnd
                        : 0,
                  )}
                </span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between border-t pt-3 font-bold gap-2">
            <span>Tổng</span>
            <span className="text-primary break-words text-right">
              {formatVnd(cart?.totalVnd || 0)}
            </span>
          </div>
          <Link href="/cart" className="text-sm text-primary mt-4 inline-block">
            Sửa giỏ hàng
          </Link>
        </aside>

        <form onSubmit={handleSubmit} className="lg:col-span-3 lg:order-1 space-y-4">
          <h1 className="font-serif text-2xl sm:text-3xl font-bold mb-2">
            Thanh toán
          </h1>
          <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
            {needsLogin
              ? "Xác nhận thông tin rồi quét QR chuyển khoản — quyền thi mở ngay khi tiền vào."
              : "Không cần tài khoản — nhập thông tin liên hệ rồi quét QR để thanh toán."}
          </p>

          <div>
            <Label htmlFor="fullName">Họ và tên</Label>
            <Input
              id="fullName"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="phone">Số điện thoại</Label>
            <Input
              id="phone"
              required
              pattern="[0-9]{10,11}"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="note">Ghi chú (tuỳ chọn)</Label>
            <Textarea
              id="note"
              rows={3}
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? "Đang tạo đơn..." : "Tạo đơn & hiện QR chuyển khoản"}
          </Button>
        </form>
      </div>
    </div>
  );
}
