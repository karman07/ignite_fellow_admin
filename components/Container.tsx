import type { ReactNode } from "react";

export default function Container({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 ${className}`}>{children}</div>
  );
}
