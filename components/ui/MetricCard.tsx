import type { ComponentType } from "react";

export default function MetricCard({
  value,
  label,
  icon: Icon,
  color = "text-brand-accent bg-brand-accent-soft",
  className = "",
}: {
  value: string | number;
  label: string;
  icon?: ComponentType<{ size?: number }>;
  color?: string;
  className?: string;
}) {
  return (
    <div
      className={`bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex items-center gap-5 ${className}`}
    >
      {Icon && (
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${color}`}>
          <Icon size={24} />
        </div>
      )}
      <div>
        <p className="text-3xl font-black text-[#0B1F4D] tracking-tight tabular-nums">{value}</p>
        <p className="text-xs text-[#55708F] font-bold uppercase tracking-wider mt-1">{label}</p>
      </div>
    </div>
  );
}
