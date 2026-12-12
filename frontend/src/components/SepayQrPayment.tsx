import { formatVnd } from "@/hooks/useCart";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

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
  onCopy,
}: {
  label: string;
  value: string;
  mono?: boolean;
  emphasize?: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="flex items-start gap-2 min-w-0">
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
        <p
          className={[
            "text-sm font-medium break-words",
            mono ? "font-mono break-all" : "",
            emphasize ? "font-semibold text-emerald-700" : "text-neutral-900",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {value || "—"}
        </p>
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
      <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
        Chưa cấu hình tài khoản nhận tiền. Liên hệ quản trị viên.
      </p>
    );
  }

  return (
    <div className="w-full max-w-full overflow-hidden rounded-xl border border-emerald-100 bg-white p-4 sm:p-5 text-left space-y-4">
      <div className="text-center space-y-2">
        <p className="text-sm text-muted-foreground mb-1">Số tiền cần chuyển</p>
        <p className="text-xl sm:text-2xl font-bold text-primary break-words">
          {formatVnd(payment.amountVnd)}
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="mx-auto"
          onClick={() =>
            copy("số tiền", String(Math.floor(payment.amountVnd || 0)))
          }
        >
          <Copy className="h-3.5 w-3.5 mr-1.5" />
          Sao chép số tiền
        </Button>
      </div>

      {payment.qrImageUrl ? (
        <div className="flex justify-center px-2">
          <img
            src={payment.qrImageUrl}
            alt="QR chuyển khoản SePay"
            className="w-full max-w-[14rem] aspect-square object-contain rounded-lg border bg-white"
          />
        </div>
      ) : null}

      <p className="text-center text-sm text-muted-foreground leading-relaxed">
        Mở app ngân hàng → Quét QR → Xác nhận. Đơn tự mở khóa sau khi tiền vào.
      </p>

      <div className="space-y-3 rounded-lg bg-neutral-50 border border-neutral-100 p-3 sm:p-4">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground mb-0.5">Ngân hàng</p>
          <p className="text-sm font-medium break-words">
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
          <p className="text-xs text-muted-foreground mb-0.5">Chủ tài khoản</p>
          <p className="text-sm font-medium break-words">
            {payment.accountName || "—"}
          </p>
        </div>
        <CopyRow
          label="Nội dung chuyển khoản"
          value={content}
          mono
          emphasize
          onCopy={() => copy("nội dung", content)}
        />
      </div>

      <p className="text-xs text-muted-foreground text-center leading-relaxed">
        Giữ nguyên nội dung chuyển khoản để hệ thống tự xác nhận đơn.
      </p>
    </div>
  );
}
