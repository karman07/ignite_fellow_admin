"use client";

import { useEffect, useState } from "react";
import {
  GraduationCap,
  Plus,
  Pencil,
  Trash2,
  FileText,
  ClipboardList,
  Link2,
  Loader2,
  Paperclip,
} from "lucide-react";
import DashboardHeader from "../../components/DashboardHeader";
import SectionCard from "../../components/ui/SectionCard";
import EmptyState from "../../components/ui/EmptyState";
import { SkeletonCard } from "../../components/ui/Skeleton";
import Modal from "../../components/ui/Modal";
import { useAuth } from "../../context/AuthContext";
import * as api from "../../lib/api";

const inputClass =
  "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold text-[#0B1F4D] focus:outline-none focus:border-blue-600 focus:bg-white transition-all";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <label className="text-[11px] font-black text-brand-primary uppercase tracking-tight">
        {label}
      </label>
      {children}
    </div>
  );
}

type Course = {
  id: string;
  title: string;
  description?: string;
  order: number;
  resourceCount: number;
  assignmentCount: number;
  completed: boolean;
};

type Resource = {
  id: string;
  title: string;
  description?: string;
  category: string;
  course: unknown;
  type: "file" | "link";
  url: string;
  fileSizeLabel?: string;
  durationLabel?: string;
  order: number;
};

type Assignment = {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  maxMarks: number;
  course: unknown;
};

function CourseFormModal({
  initial,
  onClose,
  onSaved,
}: {
  initial: Partial<Course> | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { currentUser } = useAuth();
  const [title, setTitle] = useState(initial?.title || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [order, setOrder] = useState(initial?.order ?? 0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const idToken = await currentUser!.getIdToken();
      const payload = { title, description, order: Number(order) };
      if (initial?.id) {
        await api.updateCourse(idToken, initial.id, payload);
      } else {
        await api.createCourse(idToken, payload);
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save course.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal onClose={onClose}>
      <h2 className="text-lg font-black text-brand-primary pr-10">
        {initial?.id ? "Edit Course" : "New Course"}
      </h2>
      {error && (
        <p className="mt-4 text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          {error}
        </p>
      )}
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <Field label="Title">
          <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} required />
        </Field>
        <Field label="Description">
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`${inputClass} resize-none`}
          />
        </Field>
        <Field label="Order">
          <input
            type="number"
            value={order}
            onChange={(e) => setOrder(Number(e.target.value))}
            className={inputClass}
          />
        </Field>
        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 text-xs font-black text-white bg-brand-orange hover:bg-brand-orange-light px-8 py-3.5 rounded-full transition-all shadow-md uppercase tracking-wider disabled:opacity-60"
        >
          {loading && <Loader2 size={14} className="animate-spin" />}
          Save Course
        </button>
      </form>
    </Modal>
  );
}

function ResourceFormModal({
  courseId,
  initial,
  onClose,
  onSaved,
}: {
  courseId: string;
  initial?: Resource;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { currentUser } = useAuth();
  const [title, setTitle] = useState(initial?.title || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [category, setCategory] = useState(initial?.category || "");
  const [type, setType] = useState<"file" | "link">(initial?.type || "file");
  const [url, setUrl] = useState(initial?.url || "");
  const [fileSizeLabel, setFileSizeLabel] = useState(initial?.fileSizeLabel || "");
  const [durationLabel, setDurationLabel] = useState(initial?.durationLabel || "");
  const [order, setOrder] = useState(initial?.order ?? 0);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const idToken = await currentUser!.getIdToken();
      const uploaded = await api.uploadFile(idToken, file);
      setUrl(uploaded.url);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const idToken = await currentUser!.getIdToken();
      const payload = {
        title,
        description,
        category,
        course: courseId,
        type,
        url,
        fileSizeLabel: fileSizeLabel || undefined,
        durationLabel: durationLabel || undefined,
        order: Number(order),
      };
      if (initial?.id) {
        await api.updateResource(idToken, initial.id, payload);
      } else {
        await api.createResource(idToken, payload);
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save resource.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal onClose={onClose}>
      <h2 className="text-lg font-black text-brand-primary pr-10">
        {initial?.id ? "Edit Resource" : "New Resource"}
      </h2>
      {error && (
        <p className="mt-4 text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          {error}
        </p>
      )}
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <Field label="Title">
          <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} required />
        </Field>
        <Field label="Description">
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`${inputClass} resize-none`}
          />
        </Field>
        <Field label="Category">
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g., Slides, Guide, Video"
            className={inputClass}
            required
          />
        </Field>

        <div className="flex gap-3">
          {(["file", "link"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`flex-1 rounded-2xl border px-4 py-3 text-xs font-black uppercase tracking-wide transition-all ${
                type === t
                  ? "bg-brand-primary border-brand-primary text-white"
                  : "bg-slate-50 border-slate-200 text-[#55708F] hover:border-blue-300"
              }`}
            >
              {t === "file" ? "File" : "Link"}
            </button>
          ))}
        </div>

        {type === "file" ? (
          <Field label="File">
            <label className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 rounded-2xl py-5 cursor-pointer hover:border-blue-400 transition-colors">
              {uploading ? (
                <Loader2 size={16} className="animate-spin text-slate-400" />
              ) : (
                <Paperclip size={16} className="text-slate-400" />
              )}
              <span className="text-xs font-bold text-brand-primary">
                {url ? "File attached — click to replace" : "Click to upload"}
              </span>
              <input type="file" className="hidden" onChange={handleFile} />
            </label>
          </Field>
        ) : (
          <Field label="URL">
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className={inputClass}
              required
            />
          </Field>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Field label="File Size (optional)">
            <input value={fileSizeLabel} onChange={(e) => setFileSizeLabel(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Duration (optional)">
            <input value={durationLabel} onChange={(e) => setDurationLabel(e.target.value)} className={inputClass} />
          </Field>
        </div>

        <Field label="Order">
          <input
            type="number"
            value={order}
            onChange={(e) => setOrder(Number(e.target.value))}
            className={inputClass}
          />
        </Field>

        <button
          type="submit"
          disabled={loading || uploading || !url}
          className="w-full inline-flex items-center justify-center gap-2 text-xs font-black text-white bg-brand-orange hover:bg-brand-orange-light px-8 py-3.5 rounded-full transition-all shadow-md uppercase tracking-wider disabled:opacity-60"
        >
          {loading && <Loader2 size={14} className="animate-spin" />}
          Save Resource
        </button>
      </form>
    </Modal>
  );
}

function AssignmentFormModal({
  courseId,
  initial,
  onClose,
  onSaved,
}: {
  courseId: string;
  initial?: Assignment;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { currentUser } = useAuth();
  const [title, setTitle] = useState(initial?.title || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [dueDate, setDueDate] = useState(
    initial?.dueDate ? new Date(initial.dueDate).toISOString().slice(0, 10) : "",
  );
  const [maxMarks, setMaxMarks] = useState(initial?.maxMarks ?? 100);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const idToken = await currentUser!.getIdToken();
      const payload = { title, description, dueDate, maxMarks: Number(maxMarks), course: courseId };
      if (initial?.id) {
        await api.updateAssignment(idToken, initial.id, payload);
      } else {
        await api.createAssignment(idToken, payload);
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save assignment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal onClose={onClose}>
      <h2 className="text-lg font-black text-brand-primary pr-10">
        {initial?.id ? "Edit Assignment" : "New Assignment"}
      </h2>
      {error && (
        <p className="mt-4 text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          {error}
        </p>
      )}
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <Field label="Title">
          <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} required />
        </Field>
        <Field label="Description (markdown supported)">
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`${inputClass} resize-none`}
            required
          />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Due Date">
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={inputClass}
              required
            />
          </Field>
          <Field label="Max Marks">
            <input
              type="number"
              min={1}
              value={maxMarks}
              onChange={(e) => setMaxMarks(Number(e.target.value))}
              className={inputClass}
              required
            />
          </Field>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 text-xs font-black text-white bg-brand-orange hover:bg-brand-orange-light px-8 py-3.5 rounded-full transition-all shadow-md uppercase tracking-wider disabled:opacity-60"
        >
          {loading && <Loader2 size={14} className="animate-spin" />}
          Save Assignment
        </button>
      </form>
    </Modal>
  );
}

export default function AdminCoursesPage() {
  const { currentUser } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [courseModal, setCourseModal] = useState<Partial<Course> | null | undefined>(undefined);
  const [resourceModal, setResourceModal] = useState<{ courseId: string; initial?: Resource } | null>(null);
  const [assignmentModal, setAssignmentModal] = useState<{ courseId: string; initial?: Assignment } | null>(null);

  const load = async () => {
    const idToken = await currentUser!.getIdToken();
    const [coursesData, resourcesData, assignmentsData] = await Promise.all([
      api.fetchCourses(idToken),
      api.fetchResources(idToken),
      api.fetchAssignments(idToken),
    ]);
    setCourses(coursesData);
    setResources(resourcesData);
    setAssignments(assignmentsData);
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const courseIdOf = (item: { course?: unknown }) => {
    const c = item.course as { _id?: string; id?: string } | string | undefined;
    if (!c) return "";
    if (typeof c === "string") return c;
    return String(c._id || c.id || "");
  };

  const deleteCourse = async (id: string) => {
    if (!window.confirm("Delete this course and its content association?")) return;
    const idToken = await currentUser!.getIdToken();
    await api.deleteCourse(idToken, id);
    setCourses((prev) => prev.filter((c) => c.id !== id));
  };

  const deleteResource = async (id: string) => {
    if (!window.confirm("Delete this resource?")) return;
    const idToken = await currentUser!.getIdToken();
    await api.deleteResource(idToken, id);
    setResources((prev) => prev.filter((r) => r.id !== id));
  };

  const deleteAssignment = async (id: string) => {
    if (!window.confirm("Delete this assignment?")) return;
    const idToken = await currentUser!.getIdToken();
    await api.deleteAssignment(idToken, id);
    setAssignments((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <DashboardHeader
      eyebrow="Courses"
      title="Manage Courses"
      description="Create courses, then curate the resources and assignments that make them up."
      actions={
        <button
          onClick={() => setCourseModal({})}
          className="inline-flex items-center gap-2 text-xs font-black text-white bg-brand-orange hover:bg-brand-orange-light px-6 py-3 rounded-full uppercase tracking-wider transition-all shadow-md"
        >
          <Plus size={14} /> New Course
        </button>
      }
    >
      {loading && (
        <div className="space-y-5">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}
      {!loading && courses.length === 0 && (
        <EmptyState icon={GraduationCap} title="No courses yet" description="Create your first course to get started." />
      )}

      <div className="space-y-6">
        {courses.map((course) => {
          const courseResources = resources.filter((r) => courseIdOf(r) === String(course.id));
          const courseAssignments = assignments.filter((a) => courseIdOf(a) === String(course.id));

          return (
            <SectionCard
              key={course.id}
              title={course.title}
              action={
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCourseModal(course)}
                    className="p-2 text-slate-400 hover:text-brand-primary transition-colors"
                    aria-label="Edit course"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => deleteCourse(course.id)}
                    className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                    aria-label="Delete course"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              }
              bodyClassName="space-y-6"
            >
              {course.description && (
                <p className="text-xs font-semibold text-[#55708F] leading-relaxed">{course.description}</p>
              )}

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-[11px] font-black text-brand-primary uppercase tracking-wide inline-flex items-center gap-1.5">
                    <FileText size={12} /> Resources ({courseResources.length})
                  </h4>
                  <button
                    onClick={() => setResourceModal({ courseId: course.id })}
                    className="text-[11px] font-bold text-brand-accent hover:underline inline-flex items-center gap-1"
                  >
                    <Plus size={11} /> Add
                  </button>
                </div>
                {courseResources.length === 0 && (
                  <p className="text-[11px] font-semibold text-slate-400">No resources yet.</p>
                )}
                {courseResources.map((r) => (
                  <div key={r.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 px-3 py-2">
                    <div className="min-w-0 flex items-center gap-2">
                      {r.type === "link" ? (
                        <Link2 size={12} className="text-slate-400 shrink-0" />
                      ) : (
                        <FileText size={12} className="text-slate-400 shrink-0" />
                      )}
                      <span className="text-xs font-bold text-brand-primary truncate">{r.title}</span>
                      <span className="text-[10px] font-bold text-slate-400 shrink-0">{r.category}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => setResourceModal({ courseId: course.id, initial: r })}
                        className="p-1.5 text-slate-400 hover:text-brand-primary transition-colors"
                      >
                        <Pencil size={12} />
                      </button>
                      <button
                        onClick={() => deleteResource(r.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-[11px] font-black text-brand-primary uppercase tracking-wide inline-flex items-center gap-1.5">
                    <ClipboardList size={12} /> Assignments ({courseAssignments.length})
                  </h4>
                  <button
                    onClick={() => setAssignmentModal({ courseId: course.id })}
                    className="text-[11px] font-bold text-brand-accent hover:underline inline-flex items-center gap-1"
                  >
                    <Plus size={11} /> Add
                  </button>
                </div>
                {courseAssignments.length === 0 && (
                  <p className="text-[11px] font-semibold text-slate-400">No assignments yet.</p>
                )}
                {courseAssignments.map((a) => (
                  <div key={a.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 px-3 py-2">
                    <span className="text-xs font-bold text-brand-primary truncate">{a.title}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => setAssignmentModal({ courseId: course.id, initial: a })}
                        className="p-1.5 text-slate-400 hover:text-brand-primary transition-colors"
                      >
                        <Pencil size={12} />
                      </button>
                      <button
                        onClick={() => deleteAssignment(a.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          );
        })}
      </div>

      {courseModal !== undefined && courseModal !== null && (
        <CourseFormModal
          initial={courseModal.id ? courseModal : null}
          onClose={() => setCourseModal(undefined)}
          onSaved={() => {
            setCourseModal(undefined);
            load();
          }}
        />
      )}

      {resourceModal && (
        <ResourceFormModal
          courseId={resourceModal.courseId}
          initial={resourceModal.initial}
          onClose={() => setResourceModal(null)}
          onSaved={() => {
            setResourceModal(null);
            load();
          }}
        />
      )}

      {assignmentModal && (
        <AssignmentFormModal
          courseId={assignmentModal.courseId}
          initial={assignmentModal.initial}
          onClose={() => setAssignmentModal(null)}
          onSaved={() => {
            setAssignmentModal(null);
            load();
          }}
        />
      )}
    </DashboardHeader>
  );
}
