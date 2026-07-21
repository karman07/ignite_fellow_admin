import type { ReactNode } from "react";

const TONE_CLASSES: Record<string, string> = {
  success: "text-emerald-600",
  warning: "text-brand-orange",
  info: "text-brand-accent",
  neutral: "text-slate-400",
};

export default function StatusText({
  tone = "neutral",
  children,
  className = "",
}: {
  tone?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`text-[11px] font-black uppercase tracking-wide ${TONE_CLASSES[tone] || TONE_CLASSES.neutral} ${className}`}
    >
      {children}
    </span>
  );
}
