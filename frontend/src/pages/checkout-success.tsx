import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { cartKeys, formatVnd } from "@/hooks/useCart";
import {
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { apiFetch, apiRequest } from "@/lib/queryClient";
import { tnjsTrainingHref } from "@/lib/portal";
import { useToast } from "@/hooks/use-toast";
import {
  SepayQrPayment,
  type SepayPaymentInfo,
} from "@/components/SepayQrPayment";
import { CheckoutFlowShell } from "@/components/CheckoutFlowShell";
import { TNJS } from "@/lib/tnjsTheme";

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
  return {
    leftMs,
    label: `${m}:${String(s).padStart(2, "0")}`,
    expired: leftMs <= 0,
  };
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

  const { data, refetch, isLoading, isFetching } = useQuery({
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
      <CheckoutFlowShell
        step="pay"
        title="Thiếu mã đơn hàng"
        subtitle="Mở lại từ giỏ hàng hoặc liên kết thanh toán hợp lệ."
        maxWidth="lg"
        showTrust={false}
      >
        <div className="text-center">
          <Link href={isExamPackage ? "/" : "/classes"}>
            <Button>Quay lại</Button>
          </Link>
        </div>
      </CheckoutFlowShell>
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
  const shellStep =
    status === "paid" ? "done" : status === "pending" ? "pay" : "pay";

  let heading = "Đơn chưa hoàn tất";
  let sub: ReactNode = `Trạng thái: ${status || "không xác định"}`;
  let Icon = XCircle;
  let iconColor = "#ef4444";

  if (isLoading && !data) {
    heading = "Đang tải đơn…";
    sub = "Vui lòng chờ trong giây lát.";
    Icon = Loader2;
    iconColor = TNJS.green;
  } else if (status === "paid") {
    heading = "Thanh toán thành công";
    sub = paidMessage;
    Icon = CheckCircle2;
    iconColor = TNJS.green;
  } else if (status === "pending" && qrExpired) {
    heading = "QR đã hết hạn";
    sub =
      "Đừng chuyển khoản với mã cũ. Tạo lại đơn từ giỏ để nhận QR mới. Nếu đã chuyển nhầm, giữ biên lai và liên hệ hỗ trợ kèm mã đơn.";
    Icon = XCircle;
    iconColor = "#ef4444";
  } else if (status === "pending") {
    heading = "Quét QR để thanh toán";
    sub = (
      <>
        Sau khi chuyển khoản đúng số tiền và nội dung, đơn sẽ tự xác nhận trong
        vài giây.
        {countdown ? (
          <>
            {" "}
            Còn{" "}
            <span className="font-semibold text-amber-700">
              {countdown.label}
            </span>
            .
          </>
        ) : null}
      </>
    );
    Icon = Clock;
    iconColor = TNJS.orange;
  } else if (status === "expired" || status === "cancelled") {
    heading = status === "expired" ? "Đơn đã hết hạn" : "Đơn đã hủy";
    sub =
      status === "expired"
        ? "QR không còn hiệu lực. Mở giỏ hàng và tạo lại đơn để nhận QR mới."
        : "Bạn có thể sửa giỏ rồi thanh toán lại.";
    Icon = XCircle;
    iconColor = "#ef4444";
  }

  return (
    <CheckoutFlowShell
      step={shellStep}
      title={heading}
      subtitle={sub}
      maxWidth="lg"
      showTrust={status === "pending"}
    >
      <div className="mx-auto max-w-lg text-center">
        <div
          className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full sm:h-[4.5rem] sm:w-[4.5rem]"
          style={{ backgroundColor: `${iconColor}18` }}
        >
          <Icon
            className={`h-9 w-9 sm:h-10 sm:w-10 ${Icon === Loader2 ? "animate-spin" : ""}`}
            style={{ color: iconColor }}
          />
        </div>

        {showQr ? (
          <div className="mb-6 text-left">
            <SepayQrPayment payment={payment!} />
            <div className="mt-3 flex items-center justify-center gap-2 text-xs text-neutral-500">
              <Loader2
                className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : "opacity-40"}`}
              />
              <span>Đang chờ xác nhận từ ngân hàng…</span>
              <button
                type="button"
                className="inline-flex items-center gap-1 font-medium hover:underline"
                style={{ color: TNJS.greenDeep }}
                onClick={() => refetch()}
              >
                <RefreshCw className="h-3 w-3" />
                Kiểm tra lại
              </button>
            </div>
          </div>
        ) : null}

        {data ? (
          <div className="mb-6 overflow-hidden rounded-2xl border border-emerald-100/80 bg-white p-4 text-left shadow-sm sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                Chi tiết đơn
              </p>
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide"
                style={{
                  backgroundColor:
                    status === "paid"
                      ? `${TNJS.green}18`
                      : status === "pending"
                        ? `${TNJS.orange}18`
                        : "#f3f4f6",
                  color:
                    status === "paid"
                      ? TNJS.greenDeep
                      : status === "pending"
                        ? TNJS.orangeHover
                        : "#525252",
                }}
              >
                {status === "paid"
                  ? "Đã thanh toán"
                  : status === "pending"
                    ? "Chờ thanh toán"
                    : status === "expired"
                      ? "Hết hạn"
                      : status === "cancelled"
                        ? "Đã hủy"
                        : status || "—"}
              </span>
            </div>
            <p className="text-sm text-neutral-500">Mã đơn</p>
            <p className="mb-3 break-all font-mono text-sm font-medium sm:text-base">
              {data.code}
            </p>
            {isExamPackage && data.packageName ? (
              <>
                <p className="text-sm text-neutral-500">Gói đề</p>
                <p className="mb-3 break-words font-medium">{data.packageName}</p>
              </>
            ) : null}
            <p className="text-sm text-neutral-500">Tổng thanh toán</p>
            <p
              className="mb-3 break-words text-lg font-bold"
              style={{ color: TNJS.greenDeep }}
            >
              {amount != null ? formatVnd(amount) : "—"}
            </p>
            {!isExamPackage ? (
              <ul className="space-y-1 text-sm text-neutral-700">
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
        ) : null}

        <div className="flex flex-col justify-center gap-3 sm:flex-row">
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
          ) : status === "expired" || status === "cancelled" || qrExpired ? (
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
                className="w-full text-neutral-500 sm:w-auto"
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
    </CheckoutFlowShell>
  );
}
