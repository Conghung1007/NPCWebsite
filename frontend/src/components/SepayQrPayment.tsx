import { formatVnd } from "@/hooks/useCart";
import { AlertTriangle, CheckCircle2, Copy, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { TNJS } from "@/lib/tnjsTheme";

export type SepayPaymentInfo = {
  sepayCode: string;
  amountVnd: number;
  bankName?: string;
  bankCode?: string;
  accountNumber?: string;
  accountName?: string;
  transferContent?: string;
  qrImageUrl?: string | null;
  bankConfigured?: boolean;
};

function CopyRow({
  label,
  value,
  mono,
  emphasize,
  hint,
  onCopy,
}: {
  label: string;
  value: string;
  mono?: boolean;
  emphasize?: boolean;
  hint?: string;
  onCopy: () => void;
}) {
  return (
    <div className="flex items-start gap-2 min-w-0">
      <div className="min-w-0 flex-1">
        <p className="mb-0.5 text-xs text-neutral-500">{label}</p>
        <p
          className={[
            "break-words text-sm font-medium",
            mono ? "font-mono break-all tracking-wide" : "",
            emphasize ? "font-semibold" : "text-neutral-900",
          ]
            .filter(Boolean)
            .join(" ")}
          style={emphasize ? { color: TNJS.greenDeep } : undefined}
        >
          {value || "—"}
        </p>
        {hint ? (
          <p className="mt-0.5 text-[11px] leading-snug text-amber-700">{hint}</p>
        ) : null}
      </div>
      {value ? (
        <Button
          type="button"
          size="icon"
          variant="outline"
          className="h-9 w-9 shrink-0"
          onClick={onCopy}
          aria-label={`Sao chép ${label}`}
        >
          <Copy className="h-3.5 w-3.5" />
        </Button>
      ) : null}
    </div>
  );
}

export function SepayQrPayment({ payment }: { payment: SepayPaymentInfo }) {
  const { toast } = useToast();
  const content = payment.transferContent || payment.sepayCode;

  const copy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast({ title: `Đã sao chép ${label}` });
    } catch {
      toast({ title: "Không sao chép được", variant: "destructive" });
    }
  };

  if (!payment.qrImageUrl && !payment.accountNumber) {
    return (
      <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
        Chưa cấu hình tài khoản nhận tiền. Vui lòng liên hệ hỗ trợ để hoàn tất
        thanh toán.
      </p>
    );
  }

  return (
    <div className="w-full max-w-full space-y-4 overflow-hidden rounded-2xl border border-emerald-100/80 bg-white p-4 text-left shadow-sm sm:p-5">
      <div
        className="rounded-xl px-4 py-4 text-center"
        style={{ backgroundColor: `${TNJS.green}12` }}
      >
        <p className="mb-1 text-xs font-medium uppercase tracking-wide text-neutral-500">
          Số tiền cần chuyển
        </p>
        <p
          className="break-words text-2xl font-bold sm:text-3xl"
          style={{ color: TNJS.greenDeep }}
        >
          {formatVnd(payment.amountVnd)}
        </p>
        <p className="mt-1 text-[11px] text-neutral-500">
          Đúng số tiền · không làm tròn · không thêm phí
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="mt-3"
          onClick={() =>
            copy("số tiền", String(Math.floor(payment.amountVnd || 0)))
          }
        >
          <Copy className="mr-1.5 h-3.5 w-3.5" />
          Sao chép số tiền
        </Button>
      </div>

      {payment.qrImageUrl ? (
        <div className="flex flex-col items-center gap-2 px-2">
          <div className="rounded-2xl border border-neutral-100 bg-white p-3 shadow-sm">
            <img
              src={payment.qrImageUrl}
              alt="Mã QR VietQR chuyển khoản"
              className="aspect-square w-full max-w-[15rem] object-contain"
            />
          </div>
          <p className="text-center text-xs text-neutral-500">
            Quét bằng app ngân hàng hỗ trợ VietQR
          </p>
        </div>
      ) : null}

      <ol className="space-y-2 rounded-xl border border-neutral-100 bg-neutral-50/80 px-3 py-3 text-sm text-neutral-700 sm:px-4">
        <li className="flex gap-2">
          <span
            className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
            style={{ backgroundColor: TNJS.green }}
          >
            1
          </span>
          <span>Mở app ngân hàng → chọn Quét mã QR / VietQR</span>
        </li>
        <li className="flex gap-2">
          <span
            className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
            style={{ backgroundColor: TNJS.green }}
          >
            2
          </span>
          <span>Kiểm tra đúng số tiền và nội dung, rồi xác nhận chuyển</span>
        </li>
        <li className="flex gap-2">
          <span
            className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
            style={{ backgroundColor: TNJS.green }}
          >
            3
          </span>
          <span>Giữ trang này — đơn tự cập nhật trong vài giây</span>
        </li>
      </ol>

      <div className="space-y-3 rounded-xl border border-neutral-100 bg-white p-3 sm:p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
          Thông tin chuyển khoản thủ công
        </p>
        <div className="min-w-0">
          <p className="mb-0.5 text-xs text-neutral-500">Ngân hàng</p>
          <p className="break-words text-sm font-medium text-neutral-900">
            {payment.bankName || payment.bankCode || "—"}
          </p>
        </div>
        <CopyRow
          label="Số tài khoản"
          value={payment.accountNumber || ""}
          mono
          onCopy={() => copy("số TK", payment.accountNumber || "")}
        />
        <div className="min-w-0">
          <p className="mb-0.5 text-xs text-neutral-500">Chủ tài khoản</p>
          <p className="break-words text-sm font-medium text-neutral-900">
            {payment.accountName || "—"}
          </p>
        </div>
        <CopyRow
          label="Nội dung chuyển khoản"
          value={content}
          mono
          emphasize
          hint="Không sửa, thêm hoặc bớt ký tự — sai nội dung có thể chậm xác nhận đơn."
          onCopy={() => copy("nội dung", content)}
        />
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-amber-200/80 bg-amber-50/90 px-3 py-2.5 text-left">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p className="text-xs leading-relaxed text-amber-900 sm:text-[13px]">
          Chỉ chuyển đúng số tiền trên đơn. Nếu đã chuyển nhưng trang chưa cập
          nhật sau 2–3 phút, giữ biên lai / ảnh giao dịch và liên hệ hỗ trợ kèm
          mã đơn.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-neutral-500">
        <span className="inline-flex items-center gap-1">
          <Shield className="h-3.5 w-3.5" style={{ color: TNJS.green }} />
          VietQR chuẩn ngân hàng
        </span>
        <span className="inline-flex items-center gap-1">
          <CheckCircle2 className="h-3.5 w-3.5" style={{ color: TNJS.green }} />
          Tự xác nhận khi tiền vào
        </span>
      </div>
    </div>
  );
}
