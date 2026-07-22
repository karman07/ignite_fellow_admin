"use client";

import { useEffect, useState } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import DashboardHeader from "../../components/DashboardHeader";
import SectionCard from "../../components/ui/SectionCard";
import { useAuth } from "../../context/AuthContext";
import * as api from "../../lib/api";

export default function SettingsPage() {
  const { currentUser } = useAuth();
  const [campusAmbassadors, setCampusAmbassadors] = useState(0);
  const [defaultWorkshopPayoutAmount, setDefaultWorkshopPayoutAmount] = useState(2000);
  const [loading, setLoading] = useState(true);
  const [savingAmbassadors, setSavingAmbassadors] = useState(false);
  const [savingPayout, setSavingPayout] = useState(false);
  const [savedAmbassadors, setSavedAmbassadors] = useState(false);
  const [savedPayout, setSavedPayout] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const idToken = await currentUser!.getIdToken();
      const data = await api.fetchSettings(idToken);
      if (!cancelled) {
        setCampusAmbassadors(data.campusAmbassadors ?? 0);
        setDefaultWorkshopPayoutAmount(data.defaultWorkshopPayoutAmount ?? 2000);
        setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  const handleAmbassadorsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAmbassadors(true);
    try {
      const idToken = await currentUser!.getIdToken();
      await api.updateSettings(idToken, { campusAmbassadors: Number(campusAmbassadors) });
      setSavedAmbassadors(true);
      setTimeout(() => setSavedAmbassadors(false), 2500);
    } finally {
      setSavingAmbassadors(false);
    }
  };

  const handlePayoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPayout(true);
    try {
      const idToken = await currentUser!.getIdToken();
      await api.updateSettings(idToken, {
        defaultWorkshopPayoutAmount: Number(defaultWorkshopPayoutAmount),
      });
      setSavedPayout(true);
      setTimeout(() => setSavedPayout(false), 2500);
    } finally {
      setSavingPayout(false);
    }
  };

  return (
    <DashboardHeader
      eyebrow="Settings"
      title="Site Settings"
      description="Platform-wide figures and defaults that aren't tied to a specific record."
    >
      <div className="max-w-lg space-y-6">
        <SectionCard title="Default Workshop Payout" bodyClassName="space-y-4">
          <p className="text-xs font-semibold text-[#55708F] leading-relaxed">
            When you mark a workshop &quot;Done&quot;, a pending payout for the instructor is created
            automatically using this amount. You can still adjust or approve each payout
            individually afterward — this only sets the starting figure.
          </p>
          {loading ? (
            <Loader2 size={16} className="animate-spin text-slate-400" />
          ) : (
            <form onSubmit={handlePayoutSubmit} className="flex items-end gap-3">
              <div className="space-y-2 flex-1">
                <label className="text-[11px] font-black text-brand-primary uppercase tracking-tight">
                  Amount per Workshop (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={defaultWorkshopPayoutAmount}
                  onChange={(e) => setDefaultWorkshopPayoutAmount(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold text-[#0B1F4D] focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={savingPayout}
                className="inline-flex items-center gap-2 text-xs font-black text-white bg-brand-orange hover:bg-brand-orange-light px-6 py-3 rounded-full transition-all shadow-md uppercase tracking-wider disabled:opacity-60"
              >
                {savingPayout && <Loader2 size={14} className="animate-spin" />}
                {savedPayout && <CheckCircle2 size={14} />}
                {savedPayout ? "Saved" : "Save"}
              </button>
            </form>
          )}
        </SectionCard>

        <SectionCard title="Campus Ambassadors" bodyClassName="space-y-4">
          <p className="text-xs font-semibold text-[#55708F] leading-relaxed">
            Shown on the public Impact page. There&apos;s no Ambassador entity in the platform yet, so
            this number is set manually rather than computed — keep it accurate.
          </p>
          {loading ? (
            <Loader2 size={16} className="animate-spin text-slate-400" />
          ) : (
            <form onSubmit={handleAmbassadorsSubmit} className="flex items-end gap-3">
              <div className="space-y-2 flex-1">
                <label className="text-[11px] font-black text-brand-primary uppercase tracking-tight">
                  Campus Ambassadors Created
                </label>
                <input
                  type="number"
                  min={0}
                  value={campusAmbassadors}
                  onChange={(e) => setCampusAmbassadors(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold text-[#0B1F4D] focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                />
              </div>
              <button
                type="submit"
                disabled={savingAmbassadors}
                className="inline-flex items-center gap-2 text-xs font-black text-white bg-brand-orange hover:bg-brand-orange-light px-6 py-3 rounded-full transition-all shadow-md uppercase tracking-wider disabled:opacity-60"
              >
                {savingAmbassadors && <Loader2 size={14} className="animate-spin" />}
                {savedAmbassadors && <CheckCircle2 size={14} />}
                {savedAmbassadors ? "Saved" : "Save"}
              </button>
            </form>
          )}
        </SectionCard>
      </div>
    </DashboardHeader>
  );
}
