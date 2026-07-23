"use client";

import { useEffect, useState } from "react";
import { Inbox, Mail, Phone, Building, MapPin, Users, Archive, MailOpen } from "lucide-react";
import DashboardHeader from "../../components/DashboardHeader";
import SectionCard from "../../components/ui/SectionCard";
import EmptyState from "../../components/ui/EmptyState";
import { SkeletonCard } from "../../components/ui/Skeleton";
import StatusText from "../../components/ui/StatusText";
import { useAuth } from "../../context/AuthContext";
import * as api from "../../lib/api";

const FILTERS = ["new", "read", "archived", ""] as const;
const FILTER_LABEL: Record<string, string> = {
  new: "New",
  read: "Read",
  archived: "Archived",
  "": "All",
};
const STATUS_TONE: Record<string, string> = {
  new: "warning",
  read: "info",
  archived: "neutral",
};
const TYPE_LABEL: Record<string, string> = {
  contact: "Contact Us",
  host: "Host With Us",
};

type Lead = {
  id: string;
  type: "contact" | "host";
  name: string;
  email: string;
  phone?: string;
  organization?: string;
  cityState?: string;
  expectedStudents?: string;
  interests: string[];
  message?: string;
  status: "new" | "read" | "archived";
  createdAt: string;
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function LeadsPage() {
  const { currentUser } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("new");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async (status: string) => {
    setLoading(true);
    const idToken = await currentUser!.getIdToken();
    const data = await api.fetchLeads(idToken, status || undefined);
    setLeads(data);
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(filter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, filter]);

  const setStatus = async (id: string, status: "read" | "archived") => {
    setBusyId(id);
    try {
      const idToken = await currentUser!.getIdToken();
      await api.updateLeadStatus(idToken, id, status);
      setLeads((prev) => prev.filter((l) => l.id !== id));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <DashboardHeader
      eyebrow="Leads"
      title="Contact & Host Requests"
      description="Everyone who submitted the Contact Us or Host With Us form."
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
      {!loading && leads.length === 0 && <EmptyState icon={Inbox} title="No leads" />}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {leads.map((lead) => (
          <SectionCard
            key={lead.id}
            title={lead.name}
            action={
              <div className="flex items-center gap-2">
                <StatusText tone={STATUS_TONE[lead.status]}>{TYPE_LABEL[lead.type]}</StatusText>
              </div>
            }
            bodyClassName="space-y-3"
          >
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] font-semibold text-slate-400">
              <a href={`mailto:${lead.email}`} className="inline-flex items-center gap-1.5 hover:text-brand-primary">
                <Mail size={12} /> {lead.email}
              </a>
              {lead.phone && (
                <a href={`tel:${lead.phone}`} className="inline-flex items-center gap-1.5 hover:text-brand-primary">
                  <Phone size={12} /> {lead.phone}
                </a>
              )}
              {lead.organization && (
                <span className="inline-flex items-center gap-1.5">
                  <Building size={12} /> {lead.organization}
                </span>
              )}
              {lead.cityState && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={12} /> {lead.cityState}
                </span>
              )}
              {lead.expectedStudents && (
                <span className="inline-flex items-center gap-1.5">
                  <Users size={12} /> {lead.expectedStudents} students
                </span>
              )}
            </div>

            {lead.interests?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {lead.interests.map((interest) => (
                  <span
                    key={interest}
                    className="text-[10px] font-bold text-brand-primary bg-slate-100 px-2.5 py-1 rounded-full"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            )}

            {lead.message && (
              <p className="text-xs font-semibold text-[#55708F] leading-relaxed bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5">
                {lead.message}
              </p>
            )}

            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="text-[10px] font-bold text-slate-400">{formatDate(lead.createdAt)}</span>
              <div className="flex gap-2">
                {lead.status !== "read" && (
                  <button
                    onClick={() => setStatus(lead.id, "read")}
                    disabled={busyId === lead.id}
                    className="inline-flex items-center gap-1.5 text-[11px] font-black text-brand-primary hover:text-blue-600 uppercase tracking-wider transition-colors disabled:opacity-60"
                  >
                    <MailOpen size={12} /> Mark Read
                  </button>
                )}
                {lead.status !== "archived" && (
                  <button
                    onClick={() => setStatus(lead.id, "archived")}
                    disabled={busyId === lead.id}
                    className="inline-flex items-center gap-1.5 text-[11px] font-black text-slate-400 hover:text-red-600 uppercase tracking-wider transition-colors disabled:opacity-60"
                  >
                    <Archive size={12} /> Archive
                  </button>
                )}
              </div>
            </div>
          </SectionCard>
        ))}
      </div>
    </DashboardHeader>
  );
}
