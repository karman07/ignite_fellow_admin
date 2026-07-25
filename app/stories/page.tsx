"use client";

import { useEffect, useState } from "react";
import { BookOpen, Plus, Pencil, Trash2, Loader2, Image as ImageIcon, FolderOpen } from "lucide-react";
import DashboardHeader from "../../components/DashboardHeader";
import SectionCard from "../../components/ui/SectionCard";
import EmptyState from "../../components/ui/EmptyState";
import { SkeletonCard } from "../../components/ui/Skeleton";
import Modal from "../../components/ui/Modal";
import MediaLibraryPicker from "../../components/ui/MediaLibraryPicker";
import { useAuth } from "../../context/AuthContext";
import { assetUrl } from "../../lib/api";
import * as api from "../../lib/api";

const CATEGORIES = ["student", "fellow", "ambassador", "institution", "partner"] as const;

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
  campus?: { institutionName?: string };
};

type Story = {
  _id: string;
  slug: string;
  title: string;
  category: (typeof CATEGORIES)[number];
  author: string;
  meta: string;
  readTime: string;
  imageUrl: string;
  snippet: string;
  quote?: string;
  body: string[];
  order: number;
  institution?: { _id: string; name: string; campus?: { institutionName?: string } } | null;
};

function StoryFormModal({
  initial,
  institutions,
  onClose,
  onSaved,
}: {
  initial: Story | null;
  institutions: Institution[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const { currentUser } = useAuth();
  const [slug, setSlug] = useState(initial?.slug || "");
  const [title, setTitle] = useState(initial?.title || "");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>(initial?.category || "student");
  const [author, setAuthor] = useState(initial?.author || "");
  const [meta, setMeta] = useState(initial?.meta || "");
  const [readTime, setReadTime] = useState(initial?.readTime || "");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl || "");
  const [snippet, setSnippet] = useState(initial?.snippet || "");
  const [quote, setQuote] = useState(initial?.quote || "");
  const [body, setBody] = useState((initial?.body || []).join("\n\n"));
  const [order, setOrder] = useState(initial?.order ?? 0);
  const [institutionId, setInstitutionId] = useState(initial?.institution?._id || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showLibrary, setShowLibrary] = useState(false);

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const idToken = await currentUser!.getIdToken();
      const uploaded = await api.uploadFile(idToken, file);
      setImageUrl(uploaded.url);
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
      const payload = {
        slug,
        title,
        category,
        author,
        meta,
        readTime,
        imageUrl,
        snippet,
        quote: quote || undefined,
        body: body
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean),
        order: Number(order),
        institution: institutionId || undefined,
      };
      if (initial?._id) {
        await api.updateStory(idToken, initial._id, payload);
      } else {
        await api.createStory(idToken, payload);
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save story.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal onClose={onClose} maxWidth="max-w-2xl">
      <h2 className="text-lg font-black text-brand-primary pr-10">{initial ? "Edit Story" : "New Story"}</h2>
      {error && (
        <p className="mt-4 text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          {error}
        </p>
      )}
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Title">
            <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} required />
          </Field>
          <Field label="Slug (URL)">
            <input value={slug} onChange={(e) => setSlug(e.target.value)} className={inputClass} required />
          </Field>
          <Field label="Category">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as (typeof CATEGORIES)[number])}
              className={inputClass}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Author">
            <input value={author} onChange={(e) => setAuthor(e.target.value)} className={inputClass} required />
          </Field>
          <Field label="Meta (e.g. role, institution)">
            <input value={meta} onChange={(e) => setMeta(e.target.value)} className={inputClass} required />
          </Field>
          <Field label="Read Time (e.g. 4 min read)">
            <input value={readTime} onChange={(e) => setReadTime(e.target.value)} className={inputClass} required />
          </Field>
          <Field label="Order">
            <input type="number" value={order} onChange={(e) => setOrder(Number(e.target.value))} className={inputClass} />
          </Field>
          <Field label="Institution (optional — shows on their campus profile)">
            <select value={institutionId} onChange={(e) => setInstitutionId(e.target.value)} className={inputClass}>
              <option value="">None</option>
              {institutions.map((inst) => (
                <option key={inst.id} value={inst.id}>
                  {inst.campus?.institutionName || inst.name}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Cover Image">
          <div className="flex flex-wrap items-center gap-4">
            {imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={assetUrl(imageUrl)} alt="Cover" className="h-14 w-14 rounded-xl object-cover border border-slate-200 shrink-0" />
            )}
            <label className="flex-1 flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 rounded-2xl py-4 cursor-pointer hover:border-blue-400 transition-colors">
              {uploading ? <Loader2 size={16} className="animate-spin text-slate-400" /> : <ImageIcon size={16} className="text-slate-400" />}
              <span className="text-xs font-bold text-brand-primary">{imageUrl ? "Replace image" : "Upload cover image"}</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleImageFile} />
            </label>
            <button
              type="button"
              onClick={() => setShowLibrary(true)}
              className="flex-1 flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 rounded-2xl py-4 hover:border-blue-400 transition-colors"
            >
              <FolderOpen size={16} className="text-slate-400" />
              <span className="text-xs font-bold text-brand-primary">Choose from library</span>
            </button>
          </div>
        </Field>

        {showLibrary && (
          <MediaLibraryPicker
            onClose={() => setShowLibrary(false)}
            onSelect={(item) => {
              setImageUrl(item.url);
              setShowLibrary(false);
            }}
          />
        )}

        <Field label="Snippet (short preview text)">
          <textarea rows={2} value={snippet} onChange={(e) => setSnippet(e.target.value)} className={`${inputClass} resize-none`} required />
        </Field>

        <Field label="Pull Quote (optional)">
          <input value={quote} onChange={(e) => setQuote(e.target.value)} className={inputClass} />
        </Field>

        <Field label="Body (separate paragraphs with a blank line)">
          <textarea rows={8} value={body} onChange={(e) => setBody(e.target.value)} className={`${inputClass} resize-none`} required />
        </Field>

        <button
          type="submit"
          disabled={saving || uploading}
          className="w-full inline-flex items-center justify-center gap-2 text-xs font-black text-white bg-brand-orange hover:bg-brand-orange-light px-8 py-3.5 rounded-full transition-all shadow-md uppercase tracking-wider disabled:opacity-60"
        >
          {saving && <Loader2 size={14} className="animate-spin" />}
          Save Story
        </button>
      </form>
    </Modal>
  );
}

export default function StoriesPage() {
  const { currentUser } = useAuth();
  const [stories, setStories] = useState<Story[]>([]);
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ initial: Story | null } | null>(null);

  const load = async () => {
    const idToken = await currentUser!.getIdToken();
    const [storiesData, institutionsData] = await Promise.all([
      api.fetchStories(idToken),
      api.fetchInstitutions(idToken),
    ]);
    setStories(storiesData);
    setInstitutions(institutionsData);
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const deleteStory = async (id: string) => {
    if (!window.confirm("Delete this story?")) return;
    const idToken = await currentUser!.getIdToken();
    await api.deleteStory(idToken, id);
    setStories((prev) => prev.filter((s) => s._id !== id));
  };

  return (
    <DashboardHeader
      eyebrow="Stories"
      title="Manage Stories"
      description="Curate the stories & chronicles shown publicly on the site."
      actions={
        <button
          onClick={() => setModal({ initial: null })}
          className="inline-flex items-center gap-2 text-xs font-black text-white bg-brand-orange hover:bg-brand-orange-light px-6 py-3 rounded-full uppercase tracking-wider transition-all shadow-md"
        >
          <Plus size={14} /> New Story
        </button>
      }
    >
      {loading && (
        <div className="space-y-4">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}
      {!loading && stories.length === 0 && <EmptyState icon={BookOpen} title="No stories yet" />}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {stories.map((story) => (
          <SectionCard
            key={story._id}
            title={story.title}
            action={
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setModal({ initial: story })}
                  className="p-2 text-slate-400 hover:text-brand-primary transition-colors"
                  aria-label="Edit story"
                >
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => deleteStory(story._id)}
                  className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                  aria-label="Delete story"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            }
            bodyClassName="space-y-3"
          >
            <div className="flex items-center gap-3">
              {story.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={assetUrl(story.imageUrl)} alt={story.title} className="h-11 w-11 rounded-xl object-cover border border-slate-200 shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-xs font-black text-brand-primary truncate">{story.author}</p>
                <p className="text-[11px] font-semibold text-slate-400 truncate">{story.meta}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-[11px] font-bold uppercase tracking-wide text-brand-orange">{story.category}</p>
              {story.institution && (
                <p className="text-[11px] font-bold text-brand-accent">
                  · {story.institution.campus?.institutionName || story.institution.name}
                </p>
              )}
            </div>
          </SectionCard>
        ))}
      </div>

      {modal && (
        <StoryFormModal
          initial={modal.initial}
          institutions={institutions}
          onClose={() => setModal(null)}
          onSaved={() => {
            setModal(null);
            load();
          }}
        />
      )}
    </DashboardHeader>
  );
}
