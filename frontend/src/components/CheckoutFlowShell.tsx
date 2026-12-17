import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { TNJS } from "@/lib/tnjsTheme";
import { LEGAL_PATHS } from "@/lib/legalEntity";
import { Link } from "wouter";

export type CheckoutStep = "cart" | "info" | "pay" | "done";

const STEPS: Array<{ id: CheckoutStep; label: string }> = [
  { id: "cart", label: "Giỏ hàng" },
  { id: "info", label: "Thông tin" },
  { id: "pay", label: "Thanh toán" },
  { id: "done", label: "Hoàn tất" },
];

function stepIndex(step: CheckoutStep) {
  return STEPS.findIndex((s) => s.id === step);
}

export function CheckoutFlowShell({
  step,
  title,
  subtitle,
  children,
  maxWidth = "3xl",
  showSteps = true,
  showTrust = true,
}: {
  step: CheckoutStep;
  title?: string;
  subtitle?: ReactNode;
  children: ReactNode;
  maxWidth?: "lg" | "3xl" | "4xl" | "5xl";
  showSteps?: boolean;
  showTrust?: boolean;
}) {
  const current = stepIndex(step);
  const maxW =
    maxWidth === "lg"
      ? "max-w-lg"
      : maxWidth === "4xl"
        ? "max-w-4xl"
        : maxWidth === "5xl"
          ? "max-w-5xl"
          : "max-w-3xl";

  return (
    <div
      className="min-h-screen overflow-x-hidden"
      style={{
        background: `linear-gradient(180deg, ${TNJS.cream} 0%, #ffffff 42%, #ffffff 100%)`,
      }}
    >
      <div className={cn("mx-auto px-4 py-8 sm:py-12", maxW)}>
        {showSteps ? (
          <nav aria-label="Tiến trình thanh toán" className="mb-8 sm:mb-10">
            <ol className="flex items-center justify-between gap-1 sm:gap-2">
              {STEPS.map((s, i) => {
                const done = i < current;
                const active = i === current;
                return (
                  <li
                    key={s.id}
                    className={cn(
                      "flex min-w-0 flex-1 flex-col items-center gap-1.5",
                      i < STEPS.length - 1 && "relative",
                    )}
                  >
                    {i < STEPS.length - 1 ? (
                      <span
                        className="pointer-events-none absolute left-[calc(50%+14px)] right-[calc(-50%+14px)] top-3.5 h-0.5 sm:top-4"
                        style={{
                          backgroundColor:
                            i < current ? TNJS.green : "#d4d4d4",
                        }}
                        aria-hidden
                      />
                    ) : null}
                    <span
                      className={cn(
                        "relative z-[1] flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold sm:h-8 sm:w-8 sm:text-sm",
                        done || active
                          ? "text-white"
                          : "bg-white text-neutral-400 ring-1 ring-neutral-200",
                      )}
                      style={
                        done || active
                          ? { backgroundColor: TNJS.green }
                          : undefined
                      }
                      aria-current={active ? "step" : undefined}
                    >
                      {done ? <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : i + 1}
                    </span>
                    <span
                      className={cn(
                        "max-w-full truncate text-[10px] font-medium sm:text-xs",
                        active
                          ? "text-neutral-900"
                          : done
                            ? "text-neutral-600"
                            : "text-neutral-400",
                      )}
                    >
                      {s.label}
                    </span>
                  </li>
                );
              })}
            </ol>
          </nav>
        ) : null}

        {title ? (
          <header className="mb-6 text-center sm:mb-8 sm:text-left">
            <h1 className="font-serif text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
              {title}
            </h1>
            {subtitle ? (
              <div className="mt-2 text-sm leading-relaxed text-neutral-600 sm:text-[15px]">
                {subtitle}
              </div>
            ) : null}
          </header>
        ) : null}

        {children}

        {showTrust ? (
          <aside className="mt-10 space-y-3 border-t border-neutral-200/80 pt-6 text-center sm:text-left">
            <p className="text-xs leading-relaxed text-neutral-500 sm:text-sm">
              Thanh toán qua chuyển khoản ngân hàng (VietQR). Số tiền và nội dung
              chuyển khoản phải khớp đơn — hệ thống tự xác nhận khi tiền vào tài
              khoản. Xem{" "}
              <Link
                href={LEGAL_PATHS.buyGuide}
                className="underline underline-offset-2 hover:text-neutral-800"
              >
                hướng dẫn mua hàng
              </Link>
              ,{" "}
              <Link
                href={LEGAL_PATHS.payment}
                className="underline underline-offset-2 hover:text-neutral-800"
              >
                chính sách thanh toán
              </Link>
              ,{" "}
              <Link
                href={LEGAL_PATHS.refund}
                className="underline underline-offset-2 hover:text-neutral-800"
              >
                chính sách hoàn tiền
              </Link>
              ,{" "}
              <Link
                href={LEGAL_PATHS.terms}
                className="underline underline-offset-2 hover:text-neutral-800"
              >
                điều khoản dịch vụ
              </Link>{" "}
              và{" "}
              <Link
                href={LEGAL_PATHS.privacy}
                className="underline underline-offset-2 hover:text-neutral-800"
              >
                chính sách bảo mật
              </Link>
              .
            </p>
            <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-neutral-500 sm:justify-start sm:text-xs">
              <li>Không thu phí giao dịch thêm</li>
              <li aria-hidden>·</li>
              <li>Giữ biên lai đến khi đơn xác nhận</li>
              <li aria-hidden>·</li>
              <li>Sản phẩm số mở quyền sau khi thanh toán thành công</li>
            </ul>
          </aside>
        ) : null}
      </div>
    </div>
  );
}
