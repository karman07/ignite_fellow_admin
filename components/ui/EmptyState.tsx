import type { ComponentType } from "react";

export default function EmptyState({
  icon: Icon,
  title,
  description,
  className = "",
}: {
  icon?: ComponentType<{ size?: number }>;
  title?: string;
  description?: string;
  className?: string;
}) {
  return (
    <div
      className={`bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center space-y-3 ${className}`}
    >
      {Icon && (
        <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
          <Icon size={18} />
        </div>
      )}
      {title && <p className="text-xs font-black text-brand-primary uppercase tracking-wide">{title}</p>}
      {description && (
        <p className="text-xs font-bold text-[#55708F] max-w-sm mx-auto leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}
