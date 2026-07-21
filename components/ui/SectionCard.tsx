import type { ReactNode } from "react";

export default function SectionCard({
  title,
  action,
  children,
  className = "",
  bodyClassName = "",
}: {
  title?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <div className={`bg-white border border-slate-200 rounded-[2rem] p-6 shadow-sm ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3 mb-4">
          {title && (
            <h2 className="text-xs font-black uppercase tracking-wider text-brand-primary">
              {title}
            </h2>
          )}
          {action}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </div>
  );
}
