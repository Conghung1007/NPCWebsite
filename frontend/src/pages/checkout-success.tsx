import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { cartKeys, formatVnd } from "@/hooks/useCart";
import { CheckCircle, Clock, XCircle } from "lucide-react";
import { apiFetch, apiRequest } from "@/lib/queryClient";
import { tnjsTrainingHref } from "@/lib/portal";
import { useToast } from "@/hooks/use-toast";
import {
  SepayQrPayment,
  type SepayPaymentInfo,
} from "@/components/SepayQrPayment";

function useCountdown(expiresAt?: string | null) {
  const [leftMs, setLeftMs] = useState<number | null>(null);
  useEffect(() => {
    if (!expiresAt) {
      setLeftMs(null);
      return;
    }
    const tick = () => {
      setLeftMs(Math.max(0, new Date(expiresAt).getTime() - Date.now()));
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [expiresAt]);
  if (leftMs == null) return null;
  const totalSec = Math.floor(leftMs / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return { leftMs, label: `${m}:${String(s).padStart(2, "0")}`, expired: leftMs <= 0 };
}

export default function CheckoutSuccessPage() {
  const search = useSearch();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [cancelling, setCancelling] = useState(false);
  const { orderCode, orderType } = useMemo(() => {
    const params = new URLSearchParams(search);
    return {
      orderCode: params.get("order") || "",
      orderType: params.get("type") || "class",
    };
  }, [search]);

  const isExamPackage = orderType === "exam-package";

  const apiPath = isExamPackage
    ? `/api/exam-package-orders/${encodeURIComponent(orderCode)}`
    : `/api/orders/${encodeURIComponent(orderCode)}`;

  const { data, refetch, isLoading } = useQuery({
    queryKey: [apiPath],
    enabled: !!orderCode,
    queryFn: async () => {
      const res = await apiFetch(apiPath);
      if (!res.ok) throw new Error("Không tìm thấy đơn");
      return res.json();
    },
    refetchInterval: (q) => {
      const status = (q.state.data as { status?: string })?.status;
      return status === "pending" ? 3000 : false;
    },
  });

  useEffect(() => {
    if (orderCode) refetch();
  }, [orderCode, refetch]);

  useEffect(() => {
    if (data?.status === "paid") {
      queryClient.invalidateQueries({ queryKey: cartKeys.all });
    }
  }, [data?.status, queryClient]);

  const countdown = useCountdown(
    data?.status === "pending" ? data?.expiresAt : null,
  );

  useEffect(() => {
    if (countdown?.expired) refetch();
  }, [countdown?.expired, refetch]);

  const handleCancelAndEditCart = async () => {
    if (!orderCode) {
      setLocation(isExamPackage ? "/" : "/cart");
      return;
    }
    setCancelling(true);
    try {
      const path = isExamPackage
        ? `/api/exam-package-orders/${encodeURIComponent(orderCode)}/cancel`
        : `/api/orders/${encodeURIComponent(orderCode)}/cancel`;
      await apiRequest("POST", path);
      await queryClient.invalidateQueries({ queryKey: cartKeys.all });
      toast({
        title: "Đã hủy đơn chờ",
        description: isExamPackage
          ? "Bạn có thể mua lại gói khi sẵn sàng."
          : "Giỏ hàng vẫn còn — bạn có thể sửa rồi thanh toán lại.",
      });
      setLocation(isExamPackage ? "/" : "/cart");
    } catch (err: any) {
      toast({
        title: "Không hủy được đơn",
        description: err?.message || "Thử lại sau.",
        variant: "destructive",
      });
      if (!isExamPackage) setLocation("/cart");
    } finally {
      setCancelling(false);
    }
  };

  if (!orderCode) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <p>Thiếu mã đơn hàng</p>
        <Link href={isExamPackage ? "/" : "/classes"}>
          <Button className="mt-4">Quay lại</Button>
        </Link>
      </div>
    );
  }

  const status = data?.status;
  const amount = isExamPackage ? data?.amountVnd : data?.totalVnd;
  const orderItems = (data?.items || []) as Array<{
    itemType?: string;
    title: string;
  }>;
  const hasExamInOrder =
    isExamPackage || orderItems.some((i) => i.itemType === "exam_package");
  const hasClassInOrder = orderItems.some(
    (i) => !i.itemType || i.itemType === "class",
  );
  const paidMessage =
    hasExamInOrder && hasClassInOrder
      ? "Thanh toán thành công. Quyền thi gói đề đã mở và đăng ký lớp học đã được ghi nhận."
      : hasExamInOrder
        ? "Quyền thi gói đề đã được mở. Bạn có thể làm đầy đủ các đề trong gói."
        : "Cảm ơn bạn đã đăng ký. Trí Nhân Academy sẽ liên hệ xác nhận lịch học.";

  const payment = data?.payment as SepayPaymentInfo | null | undefined;
  const qrExpired = !!countdown?.expired;
  const showQr = status === "pending" && !!payment && !qrExpired;

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/60 to-white">
      <div className="max-w-lg mx-auto px-4 py-10 sm:py-16 text-center overflow-x-hidden">
        {isLoading && !data ? (
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto" />
        ) : status === "paid" ? (
          <>
            <CheckCircle className="w-14 h-14 sm:w-16 sm:h-16 text-primary mx-auto mb-4" />
            <h1 className="font-serif text-2xl sm:text-3xl font-bold mb-2">
              Thanh toán thành công
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground mb-6 leading-relaxed">
              {paidMessage}
            </p>
          </>
        ) : status === "pending" && qrExpired ? (
          <>
            <XCircle className="w-14 h-14 sm:w-16 sm:h-16 text-red-500 mx-auto mb-4" />
            <h1 className="font-serif text-2xl sm:text-3xl font-bold mb-2">
              QR đã hết hạn
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground mb-6 leading-relaxed">
              Đừng chuyển khoản với mã cũ. Tạo lại đơn từ giỏ để nhận QR mới. Nếu
              đã chuyển nhầm, giữ biên lai và liên hệ hỗ trợ.
            </p>
          </>
        ) : status === "pending" ? (
          <>
            <Clock className="w-14 h-14 sm:w-16 sm:h-16 text-amber-500 mx-auto mb-4" />
            <h1 className="font-serif text-2xl sm:text-3xl font-bold mb-2">
              Quét QR để thanh toán
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground mb-6 leading-relaxed">
              Sau khi chuyển khoản đúng nội dung, đơn sẽ tự xác nhận trong vài
              giây.
              {countdown ? (
                <>
                  {" "}
                  Còn <span className="font-semibold text-amber-700">{countdown.label}</span>.
                </>
              ) : null}
            </p>
          </>
        ) : status === "expired" || status === "cancelled" ? (
          <>
            <XCircle className="w-14 h-14 sm:w-16 sm:h-16 text-red-500 mx-auto mb-4" />
            <h1 className="font-serif text-2xl sm:text-3xl font-bold mb-2">
              {status === "expired" ? "Đơn đã hết hạn" : "Đơn đã hủy"}
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground mb-6">
              {status === "expired"
                ? "QR không còn hiệu lực. Mở giỏ hàng và tạo lại đơn để nhận QR mới."
                : "Bạn có thể sửa giỏ rồi thanh toán lại."}
            </p>
          </>
        ) : (
          <>
            <XCircle className="w-14 h-14 sm:w-16 sm:h-16 text-red-500 mx-auto mb-4" />
            <h1 className="font-serif text-2xl sm:text-3xl font-bold mb-2">
              Đơn chưa hoàn tất
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground mb-6">
              Trạng thái: {status || "không xác định"}
            </p>
          </>
        )}

        {showQr ? (
          <div className="mb-6">
            <SepayQrPayment payment={payment!} />
          </div>
        ) : null}

        {data && (
          <div className="text-left border border-emerald-100 bg-white p-4 sm:p-5 mb-6 rounded-xl overflow-hidden">
            <p className="text-sm text-muted-foreground">Mã đơn</p>
            <p className="font-mono font-medium mb-3 break-all text-sm sm:text-base">
              {data.code}
            </p>
            {isExamPackage && data.packageName ? (
              <>
                <p className="text-sm text-muted-foreground">Gói đề</p>
                <p className="font-medium mb-3 break-words">{data.packageName}</p>
              </>
            ) : null}
            <p className="text-sm text-muted-foreground">Tổng</p>
            <p className="font-bold text-primary mb-3 break-words">
              {amount != null ? formatVnd(amount) : "—"}
            </p>
            {!isExamPackage ? (
              <ul className="text-sm space-y-1">
                {(data.items || []).map(
                  (i: { title: string }, idx: number) => (
                    <li key={idx} className="break-words">
                      • {i.title}
                    </li>
                  ),
                )}
              </ul>
            ) : null}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {status === "paid" && hasExamInOrder ? (
            <>
              <Link href="/#exam-list" className="w-full sm:w-auto">
                <Button className="w-full">Vào thi ngay</Button>
              </Link>
              <Link href="/" className="w-full sm:w-auto">
                <Button variant="outline" className="w-full">
                  Trang luyện thi
                </Button>
              </Link>
            </>
          ) : status === "paid" ? (
            <>
              <Link href="/classes" className="w-full sm:w-auto">
                <Button variant="outline" className="w-full">
                  Xem lớp khác
                </Button>
              </Link>
              <a href={tnjsTrainingHref()} className="w-full sm:w-auto">
                <Button className="w-full">Về trang tiếng Nhật (TNJS)</Button>
              </a>
            </>
          ) : status === "expired" || status === "cancelled" ? (
            <Link
              href={isExamPackage ? "/" : "/cart"}
              className="w-full sm:w-auto"
            >
              <Button className="w-full">
                {isExamPackage ? "Về trang luyện thi" : "Về giỏ hàng & tạo lại"}
              </Button>
            </Link>
          ) : (
            <>
              <Link
                href={isExamPackage ? "/" : "/cart"}
                className="w-full sm:w-auto"
              >
                <Button variant="outline" className="w-full">
                  {isExamPackage ? "Về trang luyện thi" : "Quay lại giỏ hàng"}
                </Button>
              </Link>
              <Button
                variant="ghost"
                className="w-full sm:w-auto text-muted-foreground"
                disabled={cancelling}
                onClick={handleCancelAndEditCart}
              >
                {cancelling
                  ? "Đang hủy..."
                  : isExamPackage
                    ? "Hủy đơn chờ"
                    : "Hủy đơn & sửa giỏ"}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
