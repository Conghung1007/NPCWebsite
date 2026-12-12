import { useMemo, useState } from "react";
import { Link, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { CheckoutFlowShell } from "@/components/CheckoutFlowShell";
import { TNJS } from "@/lib/tnjsTheme";

export default function CheckoutCancelPage() {
  const search = useSearch();
  const { toast } = useToast();
  const [cancelling, setCancelling] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const { orderCode, orderType } = useMemo(() => {
    const params = new URLSearchParams(search);
    return {
      orderCode: params.get("order") || "",
      orderType: params.get("type") || "class",
    };
  }, [search]);

  const isExamPackage = orderType === "exam-package";

  const handleCancel = async () => {
    if (!orderCode || cancelling) return;
    setCancelling(true);
    try {
      const path = isExamPackage
        ? `/api/exam-package-orders/${encodeURIComponent(orderCode)}/cancel`
        : `/api/orders/${encodeURIComponent(orderCode)}/cancel`;
      await apiRequest("POST", path);
      setCancelled(true);
      toast({ title: "Đã hủy đơn chờ thanh toán" });
    } catch (err: any) {
      toast({
        title: "Không hủy được đơn",
        description: err?.message || "Thử lại từ giỏ hàng.",
        variant: "destructive",
      });
    } finally {
      setCancelling(false);
    }
  };

  return (
    <CheckoutFlowShell
      step="pay"
      title={cancelled ? "Đã hủy thanh toán" : "Hủy thanh toán?"}
      subtitle={
        cancelled
          ? "Bạn có thể quay lại giỏ hàng và thử thanh toán lại bất cứ lúc nào."
          : "Xác nhận hủy đơn chờ QR. Nếu bạn đã chuyển khoản, đừng hủy — giữ biên lai và liên hệ hỗ trợ."
      }
      maxWidth="lg"
      showTrust={false}
    >
      <div className="mx-auto max-w-md text-center">
        <div
          className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full"
          style={{
            backgroundColor: cancelled
              ? `${TNJS.green}18`
              : `${TNJS.orange}22`,
          }}
        >
          {cancelled ? (
            <CheckCircle2
              className="h-9 w-9"
              style={{ color: TNJS.green }}
            />
          ) : (
            <XCircle className="h-9 w-9" style={{ color: TNJS.orange }} />
          )}
        </div>

        {orderCode ? (
          <p className="mb-4 break-all rounded-xl border border-neutral-100 bg-white px-3 py-2 font-mono text-sm text-neutral-700 shadow-sm">
            Đơn: {orderCode}
          </p>
        ) : null}

        {!cancelled ? (
          <div className="mb-6 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-left text-sm text-amber-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>
              Hủy đơn chỉ áp dụng khi chưa chuyển khoản. Nếu tiền đã gửi, hệ
              thống vẫn có thể nhận và hỗ trợ đối soát theo biên lai.
            </p>
          </div>
        ) : null}

        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          {!cancelled && orderCode ? (
            <Button onClick={handleCancel} disabled={cancelling}>
              {cancelling ? "Đang hủy…" : "Xác nhận hủy đơn"}
            </Button>
          ) : null}
          <Link href="/cart">
            <Button variant={cancelled || !orderCode ? "default" : "outline"}>
              Về giỏ hàng
            </Button>
          </Link>
          <Link href={isExamPackage ? "/" : "/classes"}>
            <Button variant="outline">
              {isExamPackage ? "Xem gói đề" : "Xem lớp học"}
            </Button>
          </Link>
        </div>
      </div>
    </CheckoutFlowShell>
  );
}
