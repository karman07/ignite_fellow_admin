import StatusText from "./StatusText";

const WORKSHOP_STATUS_LABEL: Record<string, string> = {
  pending_institution_approval: "Awaiting Institution",
  pending_instructor_acceptance: "Awaiting Instructor",
  approved: "Approved",
  evidence_submitted: "Evidence Submitted",
  institution_confirmed: "Confirmed by Institution",
  admin_reviewed: "Reviewed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

const WORKSHOP_STATUS_TONE: Record<string, string> = {
  pending_institution_approval: "warning",
  pending_instructor_acceptance: "warning",
  approved: "info",
  evidence_submitted: "info",
  institution_confirmed: "success",
  admin_reviewed: "success",
  rejected: "neutral",
  cancelled: "neutral",
};

export default function WorkshopStatusText({ status }: { status: string }) {
  return (
    <StatusText tone={WORKSHOP_STATUS_TONE[status] || "neutral"}>
      {WORKSHOP_STATUS_LABEL[status] || status}
    </StatusText>
  );
}
