"use client";

import { useEffect, useState } from "react";
import { Wallet, Receipt, Send, Loader2 } from "lucide-react";
import DashboardHeader from "../../components/DashboardHeader";
import SectionCard from "../../components/ui/SectionCard";
import EmptyState from "../../components/ui/EmptyState";
import { SkeletonBar } from "../../components/ui/Skeleton";
import StatusText from "../../components/ui/StatusText";
import { useAuth } from "../../context/AuthContext";
import { assetUrl } from "../../lib/api";
import * as api from "../../lib/api";

const PAYOUT_STATUS_TONE: Record<string, string> = { pending: "warning", sent: "success" };
const REIMBURSEMENT_STATUS_TONE: Record<string, string> = {
  pending: "warning",
  approved: "info",
  paid: "success",
  rejected: "neutral",
};

type Payout = {
  id: string;
  amount: number;
  method: string;
  status: string;
  instructor?: { name?: string };
  institution?: { name?: string; campus?: { institutionName?: string } };
  workshopEvent?: { course?: { title?: string } };
};

type Reimbursement = {
  id: string;
  amount: number;
  description: string;
  billUrl: string;
  status: string;
  instructor?: { name?: string };
};

export default function AdminPayoutsPage() {
  const { currentUser } = useAuth();
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [reimbursements, setReimbursements] = useState<Reimbursement[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const idToken = await currentUser!.getIdToken();
      const [payoutsData, reimbursementsData] = await Promise.all([
        api.fetchAllPayouts(idToken),
        api.fetchReimbursementsForReview(idToken),
      ]);
      if (!cancelled) {
        setPayouts(payoutsData);
        setReimbursements(reimbursementsData);
        setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  const reviewReimbursement = async (id: string, status: string) => {
    setBusyId(id);
    try {
      const idToken = await currentUser!.getIdToken();
      const updated = await api.updateReimbursementStatus(idToken, id, { status });
      setReimbursements((prev) => prev.map((r) => (r.id === id ? updated : r)));
    } finally {
      setBusyId(null);
    }
  };

  const markPayoutSent = async (id: string) => {
    setBusyId(id);
    try {
      const idToken = await currentUser!.getIdToken();
      const updated = await api.markPayoutSent(idToken, id);
      setPayouts((prev) => prev.map((p) => (p.id === id ? updated : p)));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardHeader
      eyebrow="Payouts"
      title="Payouts & Reimbursements"
      description="A platform-wide view of the money moving between institutions and instructors."
    >
      <div className="space-y-8">
        <SectionCard title="All Payouts" bodyClassName="space-y-3">
          {loading && <SkeletonBar className="h-12 w-full" />}
          {!loading && payouts.length === 0 && <EmptyState icon={Wallet} title="No payouts yet" />}
          {payouts.map((payout) => (
            <div key={payout.id} className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 px-4 py-3">
              <div className="min-w-0">
                <p className="text-xs font-black text-brand-primary truncate">
                  {payout.instructor?.name} · {payout.workshopEvent?.course?.title || "Direct Support Payment"}
                </p>
                <p className="text-[11px] font-semibold text-slate-400">
                  From {payout.institution?.campus?.institutionName || payout.institution?.name} · {payout.method.toUpperCase()}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-sm font-black text-brand-primary">₹{payout.amount}</span>
                {payout.status === "pending" ? (
                  <button
                    onClick={() => markPayoutSent(payout.id)}
                    disabled={busyId === payout.id}
                    className="inline-flex items-center gap-1.5 text-[11px] font-black text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-full uppercase tracking-wider transition-all disabled:opacity-60"
                  >
                    {busyId === payout.id ? <Loader2 size={11} className="animate-spin" /> : <Send size={11} />}
                    Mark Sent
                  </button>
                ) : (
                  <StatusText tone={PAYOUT_STATUS_TONE[payout.status]}>{payout.status}</StatusText>
                )}
              </div>
            </div>
          ))}
        </SectionCard>

        <SectionCard title="All Reimbursement Bills" bodyClassName="space-y-3">
          {loading && <SkeletonBar className="h-12 w-full" />}
          {!loading && reimbursements.length === 0 && <EmptyState icon={Receipt} title="No reimbursements yet" />}
          {reimbursements.map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 px-4 py-3">
              <div className="min-w-0">
                <p className="text-xs font-black text-brand-primary truncate">{r.description}</p>
                <p className="text-[11px] font-semibold text-slate-400">
                  {r.instructor?.name} ·{" "}
                  <a href={assetUrl(r.billUrl)} target="_blank" rel="noreferrer" className="text-brand-accent hover:underline">
                    View bill
                  </a>
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-sm font-black text-brand-primary">₹{r.amount}</span>
                {r.status === "pending" ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => reviewReimbursement(r.id, "approved")}
                      disabled={busyId === r.id}
                      className="text-[11px] font-black text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-full uppercase tracking-wider transition-all disabled:opacity-60"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => reviewReimbursement(r.id, "rejected")}
                      disabled={busyId === r.id}
                      className="text-[11px] font-black text-[#55708F] bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-full uppercase tracking-wider transition-all disabled:opacity-60"
                    >
                      Reject
                    </button>
                  </div>
                ) : r.status === "approved" ? (
                  <button
                    onClick={() => reviewReimbursement(r.id, "paid")}
                    disabled={busyId === r.id}
                    className="text-[11px] font-black text-white bg-brand-primary hover:bg-[#123C7A] px-3 py-1.5 rounded-full uppercase tracking-wider transition-all disabled:opacity-60"
                  >
                    Mark Paid
                  </button>
                ) : (
                  <StatusText tone={REIMBURSEMENT_STATUS_TONE[r.status]}>{r.status}</StatusText>
                )}
              </div>
            </div>
          ))}
        </SectionCard>
      </div>
    </DashboardHeader>
  );
}
