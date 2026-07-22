"use client";

import { useEffect, useState } from "react";
import { Camera, Check, X, Loader2, Video } from "lucide-react";
import DashboardHeader from "../../components/DashboardHeader";
import SectionCard from "../../components/ui/SectionCard";
import EmptyState from "../../components/ui/EmptyState";
import { SkeletonCard } from "../../components/ui/Skeleton";
import StatusText from "../../components/ui/StatusText";
import { useAuth } from "../../context/AuthContext";
import { assetUrl } from "../../lib/api";
import * as api from "../../lib/api";

const STATUS_TONE: Record<string, string> = {
  pending: "warning",
  approved: "success",
  rejected: "neutral",
};

const FILTERS = ["pending", "approved", "rejected", ""] as const;
const FILTER_LABEL: Record<string, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  "": "All",
};

type Submission = {
  id: string;
  type: "photo" | "video";
  url: string;
  caption: string;
  description?: string;
  status: "pending" | "approved" | "rejected";
  reviewNote?: string;
  submittedBy?: { name?: string; email?: string };
};

export default function MediaPage() {
  const { currentUser } = useAuth();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("pending");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async (status: string) => {
    setLoading(true);
    const idToken = await currentUser!.getIdToken();
    const data = await api.fetchMediaSubmissions(idToken, status || undefined);
    setSubmissions(data);
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(filter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, filter]);

  const review = async (id: string, status: "approved" | "rejected") => {
    setBusyId(id);
    try {
      const idToken = await currentUser!.getIdToken();
      const reviewNote =
        status === "rejected" ? window.prompt("Reason for rejecting (optional):") || undefined : undefined;
      const updated = await api.reviewMediaSubmission(idToken, id, { status, reviewNote });
      setSubmissions((prev) =>
        filter === "" ? prev.map((s) => (s.id === id ? updated : s)) : prev.filter((s) => s.id !== id),
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardHeader
      eyebrow="Media"
      title="Photos & Video Submissions"
      description="Approve submissions to feature them on the public Ignite website."
      actions={
        <div className="flex gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-xs font-black uppercase tracking-wider px-4 py-2 rounded-full transition-all ${
                filter === f
                  ? "bg-brand-primary text-white"
                  : "bg-white border border-slate-200 text-[#55708F] hover:border-brand-orange"
              }`}
            >
              {FILTER_LABEL[f]}
            </button>
          ))}
        </div>
      }
    >
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}
      {!loading && submissions.length === 0 && <EmptyState icon={Camera} title="No submissions" />}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {submissions.map((item) => (
          <SectionCard key={item.id} bodyClassName="space-y-3">
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 aspect-video relative">
              {item.type === "video" ? (
                <video src={assetUrl(item.url)} controls className="h-full w-full object-cover" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={assetUrl(item.url)} alt={item.caption} className="h-full w-full object-cover" />
              )}
              <span className="absolute top-2 left-2 inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wide text-white bg-black/50 px-2 py-1 rounded-full">
                {item.type === "video" ? <Video size={11} /> : <Camera size={11} />}
                {item.type}
              </span>
            </div>

            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-black text-brand-primary truncate">{item.caption}</p>
                <p className="text-[11px] font-semibold text-slate-400 truncate">
                  {item.submittedBy?.name || item.submittedBy?.email}
                </p>
                {item.description && (
                  <p className="mt-1 text-[11px] font-semibold text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                )}
              </div>
              <StatusText tone={STATUS_TONE[item.status]} className="shrink-0">
                {item.status}
              </StatusText>
            </div>

            {item.status === "pending" && (
              <div className="flex gap-2 border-t border-slate-100 pt-3">
                <button
                  onClick={() => review(item.id, "approved")}
                  disabled={busyId === item.id}
                  className="flex-1 inline-flex items-center justify-center gap-2 text-xs font-black text-white bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 rounded-full uppercase tracking-wider transition-all disabled:opacity-60"
                >
                  {busyId === item.id ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
                  Approve
                </button>
                <button
                  onClick={() => review(item.id, "rejected")}
                  disabled={busyId === item.id}
                  className="flex-1 inline-flex items-center justify-center gap-2 text-xs font-black text-[#55708F] bg-slate-100 hover:bg-slate-200 px-4 py-2.5 rounded-full uppercase tracking-wider transition-all disabled:opacity-60"
                >
                  <X size={13} /> Reject
                </button>
              </div>
            )}
            {item.status === "rejected" && item.reviewNote && (
              <p className="text-[11px] font-semibold text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
                {item.reviewNote}
              </p>
            )}
          </SectionCard>
        ))}
      </div>
    </DashboardHeader>
  );
}
