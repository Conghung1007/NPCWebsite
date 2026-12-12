import { useMemo, useState } from "react";
import { Link, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { XCircle } from "lucide-react";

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
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/60 to-white">
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <XCircle className="w-16 h-16 text-amber-600 mx-auto mb-4" />
        <h1 className="font-serif text-3xl font-bold mb-2">
          {cancelled ? "Đã hủy thanh toán" : "Hủy thanh toán?"}
        </h1>
        <p className="text-muted-foreground mb-6">
          {cancelled
            ? "Bạn có thể quay lại giỏ hàng và thử thanh toán lại."
            : "Xác nhận hủy đơn chờ QR. Nếu đã chuyển khoản, đừng hủy — liên hệ hỗ trợ."}
          {orderCode ? (
            <span className="block mt-2 text-sm font-mono break-all">
              Đơn: {orderCode}
            </span>
          ) : null}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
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
    </div>
  );
}
