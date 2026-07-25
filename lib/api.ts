export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000";

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function parseOrThrow(res: Response, fallbackMessage: string) {
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message = Array.isArray(data.message)
      ? data.message.join(", ")
      : data.message || fallbackMessage;
    throw new ApiError(message, res.status);
  }

  return data;
}

function authHeaders(idToken: string, extra: Record<string, string> = {}) {
  return { Authorization: `Bearer ${idToken}`, ...extra };
}

async function request(
  idToken: string,
  path: string,
  {
    method = "GET",
    body,
    fallbackMessage,
  }: { method?: string; body?: unknown; fallbackMessage?: string } = {},
) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: authHeaders(idToken, body ? { "Content-Type": "application/json" } : {}),
    body: body ? JSON.stringify(body) : undefined,
  });

  return parseOrThrow(res, fallbackMessage || "Something went wrong. Please try again.");
}

export function assetUrl(path?: string) {
  if (!path) return "";
  return path.startsWith("http") ? path : `${API_BASE_URL}${path}`;
}

// ---- Auth / profile ----

export function fetchMyProfile(idToken: string) {
  return request(idToken, "/auth/me", { fallbackMessage: "Could not load your profile." });
}

// ---- Uploads ----

export async function uploadFile(idToken: string, file: File) {
  const res = await fetch(`${API_BASE_URL}/uploads`, {
    method: "POST",
    headers: authHeaders(idToken, { "Content-Type": "application/json" }),
    body: JSON.stringify({ filename: file.name, mimeType: file.type }),
  });
  const { uploadUrl, url } = await parseOrThrow(res, "Could not prepare upload.");

  const putRes = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });
  if (!putRes.ok) {
    throw new Error("File upload failed.");
  }

  return { url, originalName: file.name, size: file.size, mimeType: file.type };
}

// ---- Courses ----

export function fetchCourses(idToken: string) {
  return request(idToken, "/courses", { fallbackMessage: "Could not load courses." });
}

export function createCourse(idToken: string, payload: unknown) {
  return request(idToken, "/courses", { method: "POST", body: payload, fallbackMessage: "Could not create course." });
}

export function updateCourse(idToken: string, courseId: string, payload: unknown) {
  return request(idToken, `/courses/${courseId}`, {
    method: "PATCH",
    body: payload,
    fallbackMessage: "Could not update course.",
  });
}

export function deleteCourse(idToken: string, courseId: string) {
  return request(idToken, `/courses/${courseId}`, { method: "DELETE", fallbackMessage: "Could not delete course." });
}

// ---- Resources ----

export function fetchResources(idToken: string) {
  return request(idToken, "/resources", { fallbackMessage: "Could not load resources." });
}

export function createResource(idToken: string, payload: unknown) {
  return request(idToken, "/resources", {
    method: "POST",
    body: payload,
    fallbackMessage: "Could not create resource.",
  });
}

export function updateResource(idToken: string, resourceId: string, payload: unknown) {
  return request(idToken, `/resources/${resourceId}`, {
    method: "PATCH",
    body: payload,
    fallbackMessage: "Could not update resource.",
  });
}

export function deleteResource(idToken: string, resourceId: string) {
  return request(idToken, `/resources/${resourceId}`, {
    method: "DELETE",
    fallbackMessage: "Could not delete resource.",
  });
}

// ---- Assignments ----

export function fetchAssignments(idToken: string) {
  return request(idToken, "/assignments", { fallbackMessage: "Could not load assignments." });
}

export function createAssignment(idToken: string, payload: unknown) {
  return request(idToken, "/assignments", {
    method: "POST",
    body: payload,
    fallbackMessage: "Could not create assignment.",
  });
}

export function updateAssignment(idToken: string, assignmentId: string, payload: unknown) {
  return request(idToken, `/assignments/${assignmentId}`, {
    method: "PATCH",
    body: payload,
    fallbackMessage: "Could not update assignment.",
  });
}

export function deleteAssignment(idToken: string, assignmentId: string) {
  return request(idToken, `/assignments/${assignmentId}`, {
    method: "DELETE",
    fallbackMessage: "Could not delete assignment.",
  });
}

export function fetchAssignmentSubmissions(idToken: string, assignmentId: string) {
  return request(idToken, `/assignments/${assignmentId}/submissions`, {
    fallbackMessage: "Could not load submissions.",
  });
}

export function gradeSubmission(idToken: string, submissionId: string, payload: unknown) {
  return request(idToken, `/assignments/submissions/${submissionId}/grade`, {
    method: "PATCH",
    body: payload,
    fallbackMessage: "Could not save grade.",
  });
}

// ---- Workshops ----

export function fetchAllWorkshops(idToken: string, status?: string) {
  const qs = status ? `?status=${status}` : "";
  return request(idToken, `/workshops${qs}`, { fallbackMessage: "Could not load workshops." });
}

export function adminReviewWorkshop(idToken: string, workshopId: string, payload: unknown) {
  return request(idToken, `/workshops/${workshopId}/admin-review`, {
    method: "PATCH",
    body: payload,
    fallbackMessage: "Could not save review.",
  });
}

// ---- Payouts ----

export function fetchAllPayouts(idToken: string) {
  return request(idToken, "/payouts", { fallbackMessage: "Could not load payouts." });
}

export function markPayoutSent(idToken: string, payoutId: string, payload: unknown = {}) {
  return request(idToken, `/payouts/${payoutId}/status`, {
    method: "PATCH",
    body: { status: "sent", ...(payload as Record<string, unknown>) },
    fallbackMessage: "Could not update payout.",
  });
}

// ---- Sponsorships (Razorpay) ----

export function fetchSponsorships(idToken: string) {
  return request(idToken, "/sponsorships", { fallbackMessage: "Could not load sponsorships." });
}

// ---- Reimbursements ----

export function fetchReimbursementsForReview(idToken: string) {
  return request(idToken, "/reimbursements", { fallbackMessage: "Could not load reimbursements." });
}

export function updateReimbursementStatus(idToken: string, reimbursementId: string, payload: unknown) {
  return request(idToken, `/reimbursements/${reimbursementId}/status`, {
    method: "PATCH",
    body: payload,
    fallbackMessage: "Could not update reimbursement.",
  });
}

// ---- Institutions & Fellows (admin view/edit of user profiles) ----

export function fetchInstitutions(idToken: string) {
  return request(idToken, "/users/institutions", { fallbackMessage: "Could not load institutions." });
}

export function fetchInstructors(idToken: string) {
  return request(idToken, "/users/instructors", { fallbackMessage: "Could not load fellows." });
}

export function adminUpdateUser(idToken: string, userId: string, payload: unknown) {
  return request(idToken, `/users/${userId}`, {
    method: "PATCH",
    body: payload,
    fallbackMessage: "Could not save changes.",
  });
}

// ---- Stories ----

export function fetchStories(idToken: string) {
  return request(idToken, "/stories", { fallbackMessage: "Could not load stories." });
}

export function createStory(idToken: string, payload: unknown) {
  return request(idToken, "/stories", { method: "POST", body: payload, fallbackMessage: "Could not create story." });
}

export function updateStory(idToken: string, id: string, payload: unknown) {
  return request(idToken, `/stories/${id}`, {
    method: "PATCH",
    body: payload,
    fallbackMessage: "Could not update story.",
  });
}

export function deleteStory(idToken: string, id: string) {
  return request(idToken, `/stories/${id}`, { method: "DELETE", fallbackMessage: "Could not delete story." });
}

// ---- Site settings ----

export function fetchSettings(idToken: string) {
  return request(idToken, "/stats/settings", { fallbackMessage: "Could not load settings." });
}

export function updateSettings(idToken: string, payload: unknown) {
  return request(idToken, "/stats/settings", {
    method: "PATCH",
    body: payload,
    fallbackMessage: "Could not save settings.",
  });
}

// ---- Media submissions ----

export function fetchMediaSubmissions(idToken: string, status?: string) {
  const qs = status ? `?status=${status}` : "";
  return request(idToken, `/media${qs}`, { fallbackMessage: "Could not load submissions." });
}

export function reviewMediaSubmission(idToken: string, id: string, payload: unknown) {
  return request(idToken, `/media/${id}/review`, {
    method: "PATCH",
    body: payload,
    fallbackMessage: "Could not update submission.",
  });
}

export function deleteMediaSubmission(idToken: string, id: string) {
  return request(idToken, `/media/${id}`, { method: "DELETE", fallbackMessage: "Could not delete image." });
}

// ---- Media library (reusable images for stories & gallery) ----

export function fetchMediaLibrary(idToken: string) {
  return request(idToken, "/media/library", { fallbackMessage: "Could not load media library." });
}

export function addToGallery(idToken: string, payload: unknown) {
  return request(idToken, "/media/library", {
    method: "POST",
    body: payload,
    fallbackMessage: "Could not add image to gallery.",
  });
}

// ---- Leads (Contact & Host With Us submissions) ----

export function fetchLeads(idToken: string, status?: string) {
  const qs = status ? `?status=${status}` : "";
  return request(idToken, `/leads${qs}`, { fallbackMessage: "Could not load leads." });
}

export function updateLeadStatus(idToken: string, id: string, status: string) {
  return request(idToken, `/leads/${id}`, {
    method: "PATCH",
    body: { status },
    fallbackMessage: "Could not update lead.",
  });
}
