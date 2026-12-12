import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { TNJS, type TnjsPillVariant } from "@/lib/tnjsTheme";

type TnjsPillTitleProps = {
  id?: string;
  children: ReactNode;
  variant?: TnjsPillVariant;
  /** Header alignment — default center (tnjs.vn style) */
  align?: "left" | "center" | "right";
  className?: string;
};

/** Section title style from tnjs.vn — pill outline + end dots */
export function TnjsPillTitle({
  id,
  children,
  variant = "onLight",
  align = "center",
  className,
}: TnjsPillTitleProps) {
  const onGreen = variant === "onGreen";

  return (
    <div
      className={cn(
        "mb-3 flex",
        align === "left" && "justify-start",
        align === "center" && "justify-center",
        align === "right" && "justify-end",
        className,
      )}
    >
      <h2
        id={id}
        className={cn(
          "inline-flex max-w-full items-center gap-2 sm:gap-3 rounded-full border-2 px-3 py-2",
          "text-center text-[0.7rem] font-bold uppercase tracking-[0.08em] leading-snug",
          "sm:px-8 sm:py-2.5 sm:text-base sm:tracking-[0.12em]",
          onGreen ? "border-white text-white" : "text-neutral-900",
          variant === "onDark" && "text-white",
        )}
        style={onGreen ? undefined : { borderColor: TNJS.green }}
      >
        <span
          className={cn("h-2 w-2 shrink-0 rounded-full", onGreen && "bg-white")}
          style={onGreen ? undefined : { backgroundColor: TNJS.green }}
          aria-hidden
        />
        <span className="min-w-0 break-words">{children}</span>
        <span
          className={cn("h-2 w-2 shrink-0 rounded-full", onGreen && "bg-white")}
          style={onGreen ? undefined : { backgroundColor: TNJS.green }}
          aria-hidden
        />
      </h2>
    </div>
  );
}

type TnjsOrangeButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

export function TnjsOrangeButton({
  className,
  style,
  type = "button",
  ...props
}: TnjsOrangeButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md px-6 py-3",
        "text-sm font-bold uppercase tracking-wide text-white shadow-md",
        "transition-opacity hover:opacity-95 disabled:opacity-60",
        className,
      )}
      style={{ backgroundColor: TNJS.orange, ...style }}
      {...props}
    />
  );
}
