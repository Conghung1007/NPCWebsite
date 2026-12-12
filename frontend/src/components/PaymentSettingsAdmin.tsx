import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { VIETQR_BANKS } from "@shared/paymentSettings";
import { CreditCard, RefreshCw, ShieldCheck } from "lucide-react";

type PaymentSettingsRow = {
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  transferTemplate: string;
};

type ReceivingBank = {
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  source: "sepay" | "env" | "cpanel";
};

export function PaymentSettingsAdmin() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<PaymentSettingsRow>({
    bankCode: "VCB",
    bankName: "Vietcombank",
    accountNumber: "",
    accountName: "",
    transferTemplate: "LT {level} {username}",
  });
  const [showFallback, setShowFallback] = useState(false);

  const { data, isLoading, refetch, isFetching } = useQuery<{
    settings: PaymentSettingsRow | null;
    sepayConfigured: boolean;
    receivingBank: ReceivingBank | null;
    sepayAccessTokenConfigured: boolean;
    sepayAccounts?: ReceivingBank[];
    cpanelFallback?: boolean;
  }>({
    queryKey: ["/api/admin/payment-settings", "luyenthi"],
    queryFn: async () => {
      const res = await apiRequest(
        "GET",
        "/api/admin/payment-settings?portal=luyenthi",
      );
      return res.json();
    },
  });

  useEffect(() => {
    if (data?.settings) {
      setForm({
        bankCode: data.settings.bankCode || "VCB",
        bankName: data.settings.bankName || "",
        accountNumber: data.settings.accountNumber || "",
        accountName: data.settings.accountName || "",
        transferTemplate:
          data.settings.transferTemplate || "LT {level} {username}",
      });
    }
  }, [data?.settings]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PUT", "/api/admin/payment-settings", {
        portal: "luyenthi",
        ...form,
        bankName:
          form.bankName ||
          VIETQR_BANKS.find((b) => b.code === form.bankCode)?.name ||
          form.bankCode,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/admin/payment-settings"],
      });
      queryClient.invalidateQueries({ queryKey: ["/api/payment-display"] });
      toast({ title: "Đã lưu thông tin chuyển khoản (dự phòng)" });
    },
    onError: (err: Error) => {
      toast({
        title: "Không lưu được",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  const sepayOk = data?.sepayConfigured ?? false;
  const bank = data?.receivingBank ?? null;
  const usesSepayBank = bank?.source === "sepay" || bank?.source === "env";
  const accessOk = data?.sepayAccessTokenConfigured ?? false;

  const refreshFromSepay = async () => {
    try {
      const res = await apiRequest(
        "GET",
        "/api/admin/payment-settings?portal=luyenthi&refresh=1",
      );
      const json = await res.json();
      queryClient.setQueryData(
        ["/api/admin/payment-settings", "luyenthi"],
        json,
      );
      if (json.receivingBank?.source === "sepay") {
        toast({ title: "Đã lấy STK từ SePay" });
      } else if (!json.sepayAccessTokenConfigured) {
        toast({
          title: "Chưa có SEPAY_ACCESS_TOKEN",
          description:
            "Vào my.sepay.vn → Cấu hình công ty → API Access, tạo token rồi thêm vào Railway.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "SePay chưa trả về STK",
          description: "Kiểm tra đã liên kết tài khoản ngân hàng trên SePay.",
          variant: "destructive",
        });
      }
    } catch (err: any) {
      toast({
        title: "Không làm mới được",
        description: err?.message || "Thử lại sau",
        variant: "destructive",
      });
    } finally {
      refetch();
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Thanh toán luyện thi
        </CardTitle>
        <CardDescription>
          QR lấy STK từ tài khoản đã liên kết trên SePay. Không cần nhập lại
          trong Cpanel khi SePay đã cấu hình.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/40 px-4 py-3">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">Webhook SePay:</span>
          {sepayOk ? (
            <Badge className="bg-emerald-600">Đã có SEPAY_API_KEY</Badge>
          ) : (
            <Badge variant="secondary">Chưa cấu hình</Badge>
          )}
          <span className="text-sm font-medium ml-2">STK nhận tiền:</span>
          {usesSepayBank ? (
            <Badge className="bg-emerald-600">
              Từ {bank?.source === "env" ? "env" : "SePay"}
            </Badge>
          ) : bank?.source === "cpanel" ? (
            <Badge variant="secondary">Cpanel (dự phòng)</Badge>
          ) : (
            <Badge variant="destructive">Chưa có</Badge>
          )}
        </div>

        {bank ? (
          <div className="rounded-lg border border-emerald-100 bg-emerald-50/60 p-4 space-y-2">
            <p className="text-sm font-medium text-emerald-950">
              Tài khoản đang dùng trên QR
            </p>
            <p className="text-sm break-words">
              {bank.bankName} ({bank.bankCode})
            </p>
            <p className="font-mono text-sm break-all">{bank.accountNumber}</p>
            <p className="text-sm break-words">{bank.accountName}</p>
          </div>
        ) : (
          <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            Chưa có STK để tạo QR. Thêm{" "}
            <code className="text-xs">SEPAY_ACCESS_TOKEN</code> (API Access trên
            SePay) hoặc nhập STK dự phòng bên dưới.
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={refreshFromSepay}
            disabled={isFetching || isLoading}
          >
            <RefreshCw
              className={`h-4 w-4 mr-2 ${isFetching ? "animate-spin" : ""}`}
            />
            Làm mới từ SePay
          </Button>
          {usesSepayBank ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => setShowFallback((v) => !v)}
            >
              {showFallback ? "Ẩn STK dự phòng" : "STK dự phòng (Cpanel)"}
            </Button>
          ) : null}
        </div>

        <p className="text-xs text-muted-foreground leading-relaxed">
          Token lấy STK: my.sepay.vn → Cấu hình công ty → API Access → thêm{" "}
          <code className="text-[11px]">SEPAY_ACCESS_TOKEN</code> trên Railway.
          Key webhook <code className="text-[11px]">SEPAY_API_KEY</code>{" "}
          (spsk_…) chỉ dùng IPN, không lấy được danh sách STK.
          {!accessOk ? " Hiện chưa thấy access token trên server." : ""}
        </p>

        {(!usesSepayBank || showFallback) && (
          <div className="space-y-4 border-t pt-4">
            <p className="text-sm font-medium">
              {usesSepayBank
                ? "STK dự phòng (chỉ dùng khi SePay không trả tài khoản)"
                : "Nhập STK thủ công (dự phòng)"}
            </p>
            {isLoading ? (
              <p className="text-sm text-muted-foreground">Đang tải…</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="bankCode">Ngân hàng</Label>
                  <Select
                    value={form.bankCode}
                    onValueChange={(code) => {
                      const b = VIETQR_BANKS.find((x) => x.code === code);
                      setForm((f) => ({
                        ...f,
                        bankCode: code,
                        bankName: b?.name ?? code,
                      }));
                    }}
                  >
                    <SelectTrigger id="bankCode">
                      <SelectValue placeholder="Chọn ngân hàng" />
                    </SelectTrigger>
                    <SelectContent>
                      {VIETQR_BANKS.map((b) => (
                        <SelectItem key={b.code} value={b.code}>
                          {b.name} ({b.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="accountNumber">Số tài khoản</Label>
                  <Input
                    id="accountNumber"
                    value={form.accountNumber}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        accountNumber: e.target.value,
                      }))
                    }
                    placeholder="0123456789"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="accountName">
                    Tên chủ tài khoản (không dấu)
                  </Label>
                  <Input
                    id="accountName"
                    value={form.accountName}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, accountName: e.target.value }))
                    }
                    placeholder="NGUYEN VAN A"
                  />
                </div>
              </div>
            )}
            <Button
              className="w-full sm:w-auto"
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending || isLoading}
            >
              {saveMutation.isPending ? "Đang lưu…" : "Lưu STK dự phòng"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
