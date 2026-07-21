"use client";

import { useEffect, useState } from "react";
import { ClipboardCheck, Paperclip, Loader2, CheckCircle2 } from "lucide-react";
import DashboardHeader from "../../components/DashboardHeader";
import SectionCard from "../../components/ui/SectionCard";
import EmptyState from "../../components/ui/EmptyState";
import { SkeletonCard } from "../../components/ui/Skeleton";
import StatusText from "../../components/ui/StatusText";
import { useAuth } from "../../context/AuthContext";
import { assetUrl } from "../../lib/api";
import * as api from "../../lib/api";

type Assignment = { id: string; title: string; maxMarks: number };
type Submission = {
  _id: string;
  fileUrl: string;
  fileName: string;
  firebaseUid: string;
  marks: number | null;
  feedback: string | null;
};

function GradeRow({
  submission,
  onGraded,
}: {
  submission: Submission;
  onGraded: (updated: Submission) => void;
}) {
  const { currentUser } = useAuth();
  const [marks, setMarks] = useState(submission.marks ?? "");
  const [feedback, setFeedback] = useState(submission.feedback ?? "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (marks === "") return;
    setSaving(true);
    try {
      const idToken = await currentUser!.getIdToken();
      const updated = await api.gradeSubmission(idToken, submission._id, {
        marks: Number(marks),
        feedback: feedback || undefined,
      });
      onGraded(updated);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-100 p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <a
          href={assetUrl(submission.fileUrl)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-accent hover:underline"
        >
          <Paperclip size={13} /> {submission.fileName}
        </a>
        {submission.marks !== null && submission.marks !== undefined && (
          <StatusText tone="success" className="inline-flex items-center gap-1">
            <CheckCircle2 size={11} /> Graded
          </StatusText>
        )}
      </div>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{submission.firebaseUid}</p>
      <div className="grid grid-cols-1 sm:grid-cols-[100px_1fr_auto] gap-3 items-end">
        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-brand-primary uppercase tracking-tight">Marks</label>
          <input
            type="number"
            min={0}
            value={marks}
            onChange={(e) => setMarks(e.target.value === "" ? "" : Number(e.target.value))}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-[#0B1F4D] focus:outline-none focus:border-blue-600"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-brand-primary uppercase tracking-tight">Feedback</label>
          <input
            value={feedback ?? ""}
            onChange={(e) => setFeedback(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-[#0B1F4D] focus:outline-none focus:border-blue-600"
          />
        </div>
        <button
          onClick={handleSave}
          disabled={saving || marks === ""}
          className="text-[11px] font-black text-white bg-brand-primary hover:bg-[#123C7A] px-4 py-2.5 rounded-full uppercase tracking-wider transition-all disabled:opacity-60"
        >
          {saving ? <Loader2 size={13} className="animate-spin" /> : "Save"}
        </button>
      </div>
    </div>
  );
}

export default function AdminSubmissionsPage() {
  const { currentUser } = useAuth();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selected, setSelected] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const idToken = await currentUser!.getIdToken();
      const data = await api.fetchAssignments(idToken);
      if (!cancelled) {
        setAssignments(data);
        setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  const selectAssignment = async (assignment: Assignment) => {
    setSelected(assignment);
    setLoadingSubmissions(true);
    const idToken = await currentUser!.getIdToken();
    const data = await api.fetchAssignmentSubmissions(idToken, assignment.id);
    setSubmissions(data);
    setLoadingSubmissions(false);
  };

  return (
    <DashboardHeader
      eyebrow="Submissions"
      title="Grade Submissions"
      description="Pick an assignment to review and grade what instructors have submitted."
    >
      {loading && (
        <div className="space-y-4">
          <SkeletonCard />
        </div>
      )}
      {!loading && assignments.length === 0 && <EmptyState icon={ClipboardCheck} title="No assignments yet" />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-2">
          {assignments.map((a) => (
            <button
              key={a.id}
              onClick={() => selectAssignment(a)}
              className={`w-full text-left rounded-2xl border px-4 py-3 transition-all ${
                selected?.id === a.id
                  ? "bg-brand-primary border-brand-primary text-white"
                  : "bg-white border-slate-200 hover:border-blue-200 text-brand-primary"
              }`}
            >
              <p className="text-xs font-black truncate">{a.title}</p>
              <p className={`text-[10px] font-bold ${selected?.id === a.id ? "text-white/70" : "text-slate-400"}`}>
                {a.maxMarks} marks
              </p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8">
          {!selected && (
            <EmptyState
              icon={ClipboardCheck}
              title="Select an assignment"
              description="Choose an assignment from the list to see its submissions."
            />
          )}
          {selected && (
            <SectionCard title={`Submissions — ${selected.title}`} bodyClassName="space-y-3">
              {loadingSubmissions && <SkeletonCard />}
              {!loadingSubmissions && submissions.length === 0 && (
                <EmptyState icon={ClipboardCheck} title="No submissions yet" />
              )}
              {submissions.map((s) => (
                <GradeRow
                  key={s._id}
                  submission={s}
                  onGraded={(updated) =>
                    setSubmissions((prev) => prev.map((sub) => (sub._id === updated._id ? updated : sub)))
                  }
                />
              ))}
            </SectionCard>
          )}
        </div>
      </div>
    </DashboardHeader>
  );
}
