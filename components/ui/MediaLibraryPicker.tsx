"use client";

import { useEffect, useState } from "react";
import { ImageOff, Loader2 } from "lucide-react";
import Modal from "./Modal";
import EmptyState from "./EmptyState";
import { useAuth } from "../../context/AuthContext";
import { assetUrl } from "../../lib/api";
import * as api from "../../lib/api";

type LibraryItem = { url: string; caption: string };

export default function MediaLibraryPicker({
  onClose,
  onSelect,
}: {
  onClose: () => void;
  onSelect: (item: LibraryItem) => void;
}) {
  const { currentUser } = useAuth();
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const idToken = await currentUser!.getIdToken();
      const data = await api.fetchMediaLibrary(idToken);
      if (!cancelled) {
        setItems(data);
        setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  return (
    <Modal onClose={onClose} maxWidth="max-w-3xl">
      <h2 className="text-lg font-black text-brand-primary pr-10">Choose from Library</h2>
      <p className="mt-1 text-xs font-semibold text-slate-400">
        Reuse an image already uploaded for a story or the gallery.
      </p>

      {loading && (
        <div className="mt-8 flex items-center justify-center gap-2 text-sm font-semibold text-slate-400 py-12">
          <Loader2 size={18} className="animate-spin" /> Loading library...
        </div>
      )}

      {!loading && items.length === 0 && (
        <div className="mt-6">
          <EmptyState icon={ImageOff} title="Library is empty" description="Upload an image first — it'll show up here for reuse." />
        </div>
      )}

      {!loading && items.length > 0 && (
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 max-h-[60vh] overflow-y-auto pr-1">
          {items.map((item) => (
            <button
              key={item.url}
              type="button"
              onClick={() => onSelect(item)}
              className="group text-left rounded-2xl overflow-hidden border border-slate-200 hover:border-blue-500 transition-colors"
            >
              <div className="aspect-square w-full overflow-hidden bg-slate-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={assetUrl(item.url)}
                  alt={item.caption}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <p className="p-2 text-[10px] font-bold text-brand-primary truncate">{item.caption}</p>
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
}
