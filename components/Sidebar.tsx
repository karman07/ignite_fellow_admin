"use client";

import { useState, type ComponentType } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  exact?: boolean;
};

export default function Sidebar({
  navItems,
  name,
  email,
  onLogout,
}: {
  navItems: NavItem[];
  name?: string | null;
  email?: string | null;
  onLogout: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const initials = (name || "Admin")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  const linkClass = (item: NavItem) =>
    `group flex items-center gap-3 rounded-2xl px-4 py-3 text-xs font-bold uppercase tracking-wide transition-all border-l-4 ${
      isActive(item)
        ? "bg-brand-primary text-white shadow-md shadow-brand-primary/20 border-brand-orange"
        : "text-[#55708F] border-transparent hover:bg-slate-100 hover:text-brand-primary hover:border-brand-orange/40"
    }`;

  const content = (
    <div className="flex h-full flex-col">
      <div className="px-6 pt-8 pb-6">
        <div className="flex items-center gap-1.5">
          <span className="text-brand-orange text-lg">✦</span>
          <span className="text-lg font-black text-brand-primary tracking-tight">Ignite</span>
        </div>
        <p className="mt-0.5 text-[9px] uppercase font-bold tracking-widest text-[#55708F]">
          Admin Dashboard
        </p>
      </div>

      <nav className="flex-1 space-y-1.5 px-4 overflow-y-auto">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={linkClass(item)}
            onClick={() => setIsOpen(false)}
          >
            <item.icon size={16} className="shrink-0" />
            <span className="truncate">{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="px-4 pb-6 pt-4 border-t border-slate-100">
        <div className="flex items-center gap-3 rounded-2xl bg-slate-50 border border-slate-200 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-orange text-white text-xs font-black">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-brand-primary">{name || "Admin"}</p>
            <p className="truncate text-[10px] font-semibold text-[#55708F]">{email}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="mt-3 flex w-full items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-[#55708F] hover:bg-slate-100 hover:text-brand-primary transition-all"
        >
          <LogOut size={14} />
          Log Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className="lg:hidden sticky top-0 z-40 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center gap-1.5">
          <span className="text-brand-orange text-base">✦</span>
          <span className="text-base font-black text-[#0B1F4D] tracking-tight">Ignite Admin</span>
        </div>
        <button onClick={() => setIsOpen(true)} className="p-2 text-[#0B1F4D]" aria-label="Open menu">
          <Menu size={22} />
        </button>
      </div>

      <aside className="hidden lg:block w-72 shrink-0 h-screen sticky top-0 border-r border-slate-200 bg-white overflow-y-auto">
        {content}
      </aside>

      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-[#0B1F4D]/60" onClick={() => setIsOpen(false)} />
          <div className="relative w-72 shrink-0 bg-white shadow-2xl animate-fade-slide-in">
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-6 right-4 p-1 text-[#0B1F4D]"
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
            {content}
          </div>
        </div>
      )}
    </>
  );
}
