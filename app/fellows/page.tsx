"use client";

import { useEffect, useState } from "react";
import { Award, Pencil, Loader2, Image as ImageIcon } from "lucide-react";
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

type Fellow = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  individual?: { cityState?: string };
  facilitatorProfile?: {
    organization?: string;
    qualification?: string;
    experience?: string;
    photoUrl?: string;
    socialLinks?: { linkedin?: string; website?: string };
  };
};

function EditFellowModal({
  fellow,
  onClose,
  onSaved,
}: {
  fellow: Fellow;
  onClose: () => void;
  onSaved: (updated: Fellow) => void;
}) {
  const { currentUser } = useAuth();
  const fp = fellow.facilitatorProfile || {};
  const [organization, setOrganization] = useState(fp.organization || "");
  const [qualification, setQualification] = useState(fp.qualification || "");
  const [experience, setExperience] = useState(fp.experience || "");
  const [photoUrl, setPhotoUrl] = useState(fp.photoUrl || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handlePhotoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const idToken = await currentUser!.getIdToken();
      const uploaded = await api.uploadFile(idToken, file);
      setPhotoUrl(uploaded.url);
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
      const updated = await api.adminUpdateUser(idToken, fellow.id, {
        facilitatorProfile: {
          ...fp,
          organization,
          qualification,
          experience,
          photoUrl,
        },
      });
      onSaved(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save fellow.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal onClose={onClose}>
      <h2 className="text-lg font-black text-brand-primary pr-10">Edit Fellow — {fellow.name}</h2>
      {error && (
        <p className="mt-4 text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          {error}
        </p>
      )}
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <Field label="Profile Photo">
          <div className="flex items-center gap-4">
            {photoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={assetUrl(photoUrl)} alt="Photo" className="h-14 w-14 rounded-full object-cover border border-slate-200" />
            )}
            <label className="flex-1 flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 rounded-2xl py-4 cursor-pointer hover:border-blue-400 transition-colors">
              {uploading ? <Loader2 size={16} className="animate-spin text-slate-400" /> : <ImageIcon size={16} className="text-slate-400" />}
              <span className="text-xs font-bold text-brand-primary">{photoUrl ? "Replace photo" : "Upload photo"}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoFile} />
            </label>
          </div>
        </Field>
        <Field label="Organization">
          <input value={organization} onChange={(e) => setOrganization(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Qualification">
          <input value={qualification} onChange={(e) => setQualification(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Experience">
          <input value={experience} onChange={(e) => setExperience(e.target.value)} className={inputClass} />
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

export default function FellowsPage() {
  const { currentUser } = useAuth();
  const [fellows, setFellows] = useState<Fellow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Fellow | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const idToken = await currentUser!.getIdToken();
      const data = await api.fetchInstructors(idToken);
      if (!cancelled) {
        setFellows(data);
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
      eyebrow="Fellows"
      title="Manage Ignite Fellows"
      description="Curate the public-facing fellow profiles — photo, organization, qualification, and experience."
    >
      {loading && (
        <div className="space-y-4">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}
      {!loading && fellows.length === 0 && <EmptyState icon={Award} title="No fellows yet" />}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {fellows.map((fellow) => {
          const fp = fellow.facilitatorProfile || {};
          return (
            <SectionCard
              key={fellow.id}
              title={fellow.name}
              action={
                <button
                  onClick={() => setEditing(fellow)}
                  className="p-2 text-slate-400 hover:text-brand-primary transition-colors"
                  aria-label="Edit fellow"
                >
                  <Pencil size={14} />
                </button>
              }
              bodyClassName="space-y-3"
            >
              <div className="flex items-center gap-3">
                {fp.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={assetUrl(fp.photoUrl)}
                    alt="Photo"
                    className="h-11 w-11 rounded-full object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="h-11 w-11 rounded-full bg-brand-accent-soft text-brand-orange flex items-center justify-center shrink-0 font-black text-sm">
                    {fellow.name?.[0]?.toUpperCase() || "?"}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-black text-brand-primary truncate">{fellow.email}</p>
                  <p className="text-[11px] font-semibold text-slate-400 truncate">
                    {fellow.individual?.cityState || "—"}
                  </p>
                </div>
              </div>
              <p className="text-[11px] font-bold text-slate-400">
                {fp.organization || "No organization set"} {fp.qualification ? `· ${fp.qualification}` : ""}
              </p>
            </SectionCard>
          );
        })}
      </div>

      {editing && (
        <EditFellowModal
          fellow={editing}
          onClose={() => setEditing(null)}
          onSaved={(updated) => {
            setFellows((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
            setEditing(null);
          }}
        />
      )}
    </DashboardHeader>
  );
}
