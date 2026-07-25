"use client";

import { useEffect, useState } from "react";
import { Building, Pencil, Loader2, Image as ImageIcon } from "lucide-react";
import DashboardHeader from "../../components/DashboardHeader";
import SectionCard from "../../components/ui/SectionCard";
import EmptyState from "../../components/ui/EmptyState";
import { SkeletonCard } from "../../components/ui/Skeleton";
import Modal from "../../components/ui/Modal";
import { useAuth } from "../../context/AuthContext";
import { assetUrl } from "../../lib/api";
import * as api from "../../lib/api";

const inputClass =
  "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold text-[#0B1F4D] focus:outline-none focus:border-blue-600 focus:bg-white transition-all";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <label className="text-[11px] font-black text-brand-primary uppercase tracking-tight">{label}</label>
      {children}
    </div>
  );
}

type Institution = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  campus?: {
    institutionName?: string;
    institutionType?: string;
    designation?: string;
    department?: string;
    cityState?: string;
    expectedStudents?: string;
    interestAreas?: string[];
    message?: string;
    logoUrl?: string;
  };
};

function EditInstitutionModal({
  institution,
  onClose,
  onSaved,
}: {
  institution: Institution;
  onClose: () => void;
  onSaved: (updated: Institution) => void;
}) {
  const { currentUser } = useAuth();
  const campus = institution.campus || {};
  const [name, setName] = useState(institution.name || "");
  const [phone, setPhone] = useState(institution.phone || "");
  const [institutionName, setInstitutionName] = useState(campus.institutionName || "");
  const [institutionType, setInstitutionType] = useState(campus.institutionType || "");
  const [cityState, setCityState] = useState(campus.cityState || "");
  const [logoUrl, setLogoUrl] = useState(campus.logoUrl || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleLogoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const idToken = await currentUser!.getIdToken();
      const uploaded = await api.uploadFile(idToken, file);
      setLogoUrl(uploaded.url);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const idToken = await currentUser!.getIdToken();
      const updated = await api.adminUpdateUser(idToken, institution.id, {
        name,
        phone,
        campus: {
          ...campus,
          institutionName,
          institutionType,
          cityState,
          logoUrl,
        },
      });
      onSaved(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save institution.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal onClose={onClose}>
      <h2 className="text-lg font-black text-brand-primary pr-10">Edit Institution</h2>
      {error && (
        <p className="mt-4 text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          {error}
        </p>
      )}
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <Field label="Institution Logo">
          <div className="flex items-center gap-4">
            {logoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={assetUrl(logoUrl)} alt="Logo" className="h-14 w-14 rounded-xl object-cover border border-slate-200" />
            )}
            <label className="flex-1 flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 rounded-2xl py-4 cursor-pointer hover:border-blue-400 transition-colors">
              {uploading ? <Loader2 size={16} className="animate-spin text-slate-400" /> : <ImageIcon size={16} className="text-slate-400" />}
              <span className="text-xs font-bold text-brand-primary">{logoUrl ? "Replace logo" : "Upload logo"}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleLogoFile} />
            </label>
          </div>
        </Field>
        <Field label="Coordinator Name">
          <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} required />
        </Field>
        <Field label="Phone">
          <input value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Institution Name">
          <input
            value={institutionName}
            onChange={(e) => setInstitutionName(e.target.value)}
            minLength={3}
            className={inputClass}
            required
          />
        </Field>
        <Field label="Institution Type">
          <input value={institutionType} onChange={(e) => setInstitutionType(e.target.value)} className={inputClass} />
        </Field>
        <Field label="City / State">
          <input value={cityState} onChange={(e) => setCityState(e.target.value)} className={inputClass} />
        </Field>
        <button
          type="submit"
          disabled={saving || uploading}
          className="w-full inline-flex items-center justify-center gap-2 text-xs font-black text-white bg-brand-orange hover:bg-brand-orange-light px-8 py-3.5 rounded-full transition-all shadow-md uppercase tracking-wider disabled:opacity-60"
        >
          {saving && <Loader2 size={14} className="animate-spin" />}
          Save Changes
        </button>
      </form>
    </Modal>
  );
}

export default function InstitutionsPage() {
  const { currentUser } = useAuth();
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Institution | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const idToken = await currentUser!.getIdToken();
      const data = await api.fetchInstitutions(idToken);
      if (!cancelled) {
        setInstitutions(data);
        setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  return (
    <DashboardHeader
      eyebrow="Institutions"
      title="Manage Institutions"
      description="View and edit registered campus details, including their logo."
    >
      {loading && (
        <div className="space-y-4">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}
      {!loading && institutions.length === 0 && (
        <EmptyState icon={Building} title="No institutions yet" />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {institutions.map((institution) => (
          <SectionCard
            key={institution.id}
            title={institution.campus?.institutionName || institution.name}
            action={
              <button
                onClick={() => setEditing(institution)}
                className="p-2 text-slate-400 hover:text-brand-primary transition-colors"
                aria-label="Edit institution"
              >
                <Pencil size={14} />
              </button>
            }
            bodyClassName="space-y-3"
          >
            <div className="flex items-center gap-3">
              {institution.campus?.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={assetUrl(institution.campus.logoUrl)}
                  alt="Logo"
                  className="h-11 w-11 rounded-xl object-cover border border-slate-200 shrink-0"
                />
              ) : (
                <div className="h-11 w-11 rounded-xl bg-brand-accent-soft text-brand-orange flex items-center justify-center shrink-0">
                  <Building size={18} />
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-black text-brand-primary truncate">{institution.name}</p>
                <p className="text-[11px] font-semibold text-slate-400 truncate">{institution.email}</p>
              </div>
            </div>
            <p className="text-[11px] font-bold text-slate-400">
              {institution.campus?.institutionType || "—"} · {institution.campus?.cityState || "—"}
            </p>
          </SectionCard>
        ))}
      </div>

      {editing && (
        <EditInstitutionModal
          institution={editing}
          onClose={() => setEditing(null)}
          onSaved={(updated) => {
            setInstitutions((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
            setEditing(null);
          }}
        />
      )}
    </DashboardHeader>
  );
}
