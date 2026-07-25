"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Clock, HandCoins, IndianRupee, Loader2, Users, XCircle } from "lucide-react";
import DashboardHeader from "../../components/DashboardHeader";
import SectionCard from "../../components/ui/SectionCard";
import EmptyState from "../../components/ui/EmptyState";
import MetricCard from "../../components/ui/MetricCard";
import { SkeletonBar } from "../../components/ui/Skeleton";
import StatusText from "../../components/ui/StatusText";
import { useAuth } from "../../context/AuthContext";
import * as api from "../../lib/api";

const STATUS_TONE: Record<string, string> = {
  paid: "success",
  created: "warning",
  failed: "neutral",
};

type Sponsorship = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  organization?: string;
  interest?: string;
  message?: string;
  amount: number;
  currency: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  status: "created" | "paid" | "failed";
  createdAt: string;
};

function formatINR(amount: number) {
  return `₹${Math.round(amount || 0).toLocaleString("en-IN")}`;
}

export default function SponsorshipsPage() {
  const { currentUser } = useAuth();
  const [sponsorships, setSponsorships] = useState<Sponsorship[]>([]);
  const [loading, setLoading] = useState(true);

  const [overrideEnabled, setOverrideEnabled] = useState(false);
  const [sponsorCountOverride, setSponsorCountOverride] = useState(0);
  const [totalSponsoredOverride, setTotalSponsoredOverride] = useState(0);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const idToken = await currentUser!.getIdToken();
      const [sponsorshipsData, settingsData] = await Promise.all([
        api.fetchSponsorships(idToken),
        api.fetchSettings(idToken),
      ]);
      if (cancelled) return;
      setSponsorships(sponsorshipsData);
      setOverrideEnabled(!!settingsData.sponsorStatsOverrideEnabled);
      setSponsorCountOverride(settingsData.sponsorCountOverride ?? 0);
      setTotalSponsoredOverride(settingsData.totalSponsoredOverride ?? 0);
      setLoading(false);
      setSettingsLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  const { realCount, realTotal, pendingCount, failedCount } = useMemo(() => {
    const paid = sponsorships.filter((s) => s.status === "paid");
    return {
      realCount: paid.length,
      realTotal: paid.reduce((sum, s) => sum + s.amount, 0),
      pendingCount: sponsorships.filter((s) => s.status === "created").length,
      failedCount: sponsorships.filter((s) => s.status === "failed").length,
    };
  }, [sponsorships]);

  const saveOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const idToken = await currentUser!.getIdToken();
      await api.updateSettings(idToken, {
        sponsorStatsOverrideEnabled: overrideEnabled,
        sponsorCountOverride: Number(sponsorCountOverride),
        totalSponsoredOverride: Number(totalSponsoredOverride),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardHeader
      eyebrow="Sponsorships"
      title="Sponsor Payments"
      description="Every Razorpay-backed sponsorship, and what the public Sponsor Us page shows for the live count."
    >
      <div className="space-y-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            icon={Users}
            label="Paid Sponsors"
            value={loading ? "…" : realCount}
            color="text-emerald-600 bg-emerald-50"
          />
          <MetricCard
            icon={IndianRupee}
            label="Total Raised"
            value={loading ? "…" : formatINR(realTotal)}
            color="text-brand-accent bg-brand-accent-soft"
          />
          <MetricCard
            icon={Clock}
            label="Checkout Started, Unpaid"
            value={loading ? "…" : pendingCount}
            color="text-sky-600 bg-sky-50"
          />
          <MetricCard
            icon={XCircle}
            label="Failed Payments"
            value={loading ? "…" : failedCount}
            color="text-red-600 bg-red-50"
          />
        </div>

        <SectionCard
          title="Public Sponsor Count Override"
          bodyClassName="space-y-4"
        >
          <p className="text-xs font-semibold text-[#55708F] leading-relaxed">
            By default, the Sponsor Us page shows the real, live figures above. Turn this on only if you need to
            display different numbers — e.g. an offline sponsorship that didn&apos;t go through checkout.
          </p>
          {settingsLoading ? (
            <SkeletonBar className="h-12 w-full" />
          ) : (
            <form onSubmit={saveOverride} className="space-y-4">
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={overrideEnabled}
                  onChange={(e) => setOverrideEnabled(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-accent focus:ring-brand-accent"
                />
                <span className="text-xs font-black text-brand-primary uppercase tracking-tight">
                  Show manual numbers instead of the live count
                </span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-brand-primary uppercase tracking-tight">
                    Sponsor Count
                  </label>
                  <input
                    type="number"
                    min={0}
                    disabled={!overrideEnabled}
                    value={sponsorCountOverride}
                    onChange={(e) => setSponsorCountOverride(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold text-[#0B1F4D] focus:outline-none focus:border-blue-600 focus:bg-white transition-all disabled:opacity-50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-brand-primary uppercase tracking-tight">
                    Total Sponsored (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    disabled={!overrideEnabled}
                    value={totalSponsoredOverride}
                    onChange={(e) => setTotalSponsoredOverride(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold text-[#0B1F4D] focus:outline-none focus:border-blue-600 focus:bg-white transition-all disabled:opacity-50"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 text-xs font-black text-white bg-brand-orange hover:bg-brand-orange-light px-6 py-3 rounded-full transition-all shadow-md uppercase tracking-wider disabled:opacity-60"
              >
                {saving && <Loader2 size={14} className="animate-spin" />}
                {saved && <CheckCircle2 size={14} />}
                {saved ? "Saved" : "Save"}
              </button>
            </form>
          )}
        </SectionCard>

        <SectionCard title="All Sponsorships" bodyClassName="space-y-3">
          {loading && <SkeletonBar className="h-12 w-full" />}
          {!loading && sponsorships.length === 0 && (
            <EmptyState icon={HandCoins} title="No sponsorships yet" description="Payments from the Sponsor Us page will show up here." />
          )}
          {sponsorships.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-black text-brand-primary truncate">
                  {s.organization || s.name} · {s.interest || "Sponsorship"}
                </p>
                <p className="text-[11px] font-semibold text-slate-400 truncate">
                  {s.name} · {s.email}
                  {s.razorpayPaymentId && <> · {s.razorpayPaymentId}</>}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-sm font-black text-brand-primary">{formatINR(s.amount)}</span>
                <StatusText tone={STATUS_TONE[s.status]}>{s.status}</StatusText>
              </div>
            </div>
          ))}
        </SectionCard>
      </div>
    </DashboardHeader>
  );
}
