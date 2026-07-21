"use client";

import { useEffect, useState } from "react";
import { CalendarCheck, User, Building, Calendar, Star, Flag, CheckCheck, Loader2 } from "lucide-react";
import DashboardHeader from "../../components/DashboardHeader";
import EmptyState from "../../components/ui/EmptyState";
import { SkeletonCard } from "../../components/ui/Skeleton";
import WorkshopStatusText from "../../components/ui/WorkshopStatusText";
import { useAuth } from "../../context/AuthContext";
import { assetUrl } from "../../lib/api";
import * as api from "../../lib/api";

type Workshop = {
  id: string;
  status: string;
  proposedDate?: string;
  course?: { title?: string };
  instructor?: { name?: string };
  institution?: { name?: string; campus?: { institutionName?: string } };
  evidence?: { photos?: string[] };
  institutionReview?: { rating: number; comment?: string };
  adminReview?: { comment?: string };
};

function formatDate(value?: string) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AdminWorkshopsPage() {
  const { currentUser } = useAuth();
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async (status: string) => {
    setLoading(true);
    const idToken = await currentUser!.getIdToken();
    const data = await api.fetchAllWorkshops(idToken, status || undefined);
    setWorkshops(data);
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(filter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, filter]);

  const review = async (workshop: Workshop, status: "done" | "flagged") => {
    setBusyId(workshop.id);
    try {
      const idToken = await currentUser!.getIdToken();
      const comment =
        status === "flagged" ? window.prompt("Reason for flagging (optional):") || undefined : undefined;
      const updated = await api.adminReviewWorkshop(idToken, workshop.id, { status, comment });
      setWorkshops((prev) => prev.map((w) => (w.id === workshop.id ? updated : w)));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardHeader
      eyebrow="Workshops"
      title="Workshop Review Queue"
      description="Sign off on workshops institutions have confirmed, or flag ones that need attention."
      actions={
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-[#0B1F4D] focus:outline-none focus:border-blue-600"
        >
          <option value="">All statuses</option>
          <option value="institution_confirmed">Needs Review</option>
          <option value="admin_reviewed">Reviewed</option>
          <option value="evidence_submitted">Evidence Submitted</option>
          <option value="approved">Approved</option>
        </select>
      }
    >
      {loading && (
        <div className="space-y-5">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}
      {!loading && workshops.length === 0 && <EmptyState icon={CalendarCheck} title="No workshops found" />}

      <div className="space-y-5">
        {workshops.map((workshop) => (
          <div
            key={workshop.id}
            className="bg-white border border-slate-200 hover:border-blue-200 rounded-[2rem] p-6 shadow-sm space-y-4 transition-all"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-black text-brand-primary">{workshop.course?.title}</h3>
                <div className="mt-1.5 flex flex-wrap items-center gap-4 text-[11px] font-bold text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <User size={12} /> {workshop.instructor?.name}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Building size={12} /> {workshop.institution?.campus?.institutionName || workshop.institution?.name}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar size={12} /> {formatDate(workshop.proposedDate)}
                  </span>
                </div>
              </div>
              <WorkshopStatusText status={workshop.status} />
            </div>

            {workshop.evidence?.photos && workshop.evidence.photos.length > 0 && (
              <div className="border-t border-slate-100 pt-3 grid grid-cols-4 sm:grid-cols-6 gap-2">
                {workshop.evidence.photos.map((url) => (
                  <a key={url} href={assetUrl(url)} target="_blank" rel="noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={assetUrl(url)} alt="Evidence" className="w-full h-16 object-cover rounded-lg border border-slate-200" />
                  </a>
                ))}
              </div>
            )}

            {workshop.institutionReview && (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1.5">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={13}
                      className={i < workshop.institutionReview!.rating ? "text-amber-500 fill-amber-500" : "text-slate-200"}
                    />
                  ))}
                </div>
                {workshop.institutionReview.comment && (
                  <p className="text-xs font-semibold text-[#55708F]">{workshop.institutionReview.comment}</p>
                )}
              </div>
            )}

            {workshop.adminReview?.comment && (
              <p className="text-xs font-semibold text-[#55708F] border-t border-slate-100 pt-3">
                Admin note: {workshop.adminReview.comment}
              </p>
            )}

            {workshop.status === "institution_confirmed" && (
              <div className="flex gap-3 border-t border-slate-100 pt-3">
                <button
                  onClick={() => review(workshop, "done")}
                  disabled={busyId === workshop.id}
                  className="inline-flex items-center gap-2 text-xs font-black text-white bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 rounded-full uppercase tracking-wider transition-all disabled:opacity-60"
                >
                  {busyId === workshop.id ? <Loader2 size={13} className="animate-spin" /> : <CheckCheck size={13} />}
                  Mark Done
                </button>
                <button
                  onClick={() => review(workshop, "flagged")}
                  disabled={busyId === workshop.id}
                  className="inline-flex items-center gap-2 text-xs font-black text-[#55708F] bg-slate-100 hover:bg-slate-200 px-5 py-2.5 rounded-full uppercase tracking-wider transition-all disabled:opacity-60"
                >
                  <Flag size={13} /> Flag
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </DashboardHeader>
  );
}
