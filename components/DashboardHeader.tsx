import type { ReactNode } from "react";
import Container from "./Container";

export default function DashboardHeader({
  eyebrow,
  title,
  description,
  actions,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div>
      <section className="relative overflow-hidden bg-white pt-10 pb-8 lg:pt-14 lg:pb-10 border-b border-slate-200">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1.5px 1.5px, #0B1F4D 1.5px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="pointer-events-none absolute -top-24 right-0 h-64 w-64 rounded-full bg-brand-orange/10 blur-3xl" />
        <div className="pointer-events-none absolute -top-16 right-40 h-48 w-48 rounded-full bg-brand-accent/10 blur-3xl" />

        <Container className="relative">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              {eyebrow && (
                <span className="block mb-4 text-xs font-black uppercase tracking-widest text-brand-orange">
                  {eyebrow}
                </span>
              )}
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-brand-primary leading-[1.15]">
                {title}
              </h1>
              {description && (
                <p className="mt-3 text-sm sm:text-base text-[#55708F] max-w-2xl font-semibold leading-relaxed">
                  {description}
                </p>
              )}
            </div>
            {actions && <div className="shrink-0">{actions}</div>}
          </div>
        </Container>
      </section>

      <section className="py-10">
        <Container>{children}</Container>
      </section>
    </div>
  );
}
