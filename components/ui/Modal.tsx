"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

export default function Modal({
  onClose,
  children,
  maxWidth = "max-w-lg",
}: {
  onClose: () => void;
  children: ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-brand-primary/60 backdrop-blur-sm" onClick={onClose} />
      <div
        className={`relative w-full ${maxWidth} max-h-[90vh] overflow-y-auto bg-white rounded-[2rem] shadow-2xl p-6 sm:p-8 animate-fade-zoom-in`}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-6 right-6 w-9 h-9 flex items-center justify-center rounded-full bg-slate-100 text-brand-primary hover:bg-slate-200 transition-colors"
        >
          <X size={16} />
        </button>
        {children}
      </div>
    </div>
  );
}
