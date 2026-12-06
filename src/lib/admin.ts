// Admin API — talks to the same Qoder Function with the x-admin-token header.
const API = "/functions/v1/app/api";

export interface AdminApplication {
  id: string;
  job_id: number;
  name: string;
  phone: string;
  email: string;
  city: string;
  portfolio: string;
  experience_years: number;
  note: string;
  cv_original_name: string;
  status: string;
  created_at: string;
}

export interface AdminLead {
  id: string;
  name: string;
  phone: string;
  business: string;
  city: string;
  service: string;
  budget: string;
  message: string;
  status: string;
  created_at: string;
}

export const APP_STATUSES = ["new", "review", "shortlist", "rejected", "hired"];
export const LEAD_STATUSES = ["new", "contacted", "won", "lost"];

export class AdminError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function call<T>(path: string, token: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      ...init,
      headers: { "x-admin-token": token, ...(init?.headers ?? {}) },
    });
  } catch {
    throw new AdminError(0, "Could not reach the server. Check your connection.");
  }
  if (res.status === 401) throw new AdminError(401, "Token is wrong.");
  if (res.status === 503) throw new AdminError(503, "Admin is not configured on the server yet.");
  if (res.status === 204) return undefined as T;
  if (!res.ok) {
    let message = `The server responded with status ${res.status}.`;
    try {
      const body = (await res.json()) as { error?: string; message?: string };
      message = body.message ?? body.error ?? message;
    } catch {
      // keep the status-based message
    }
    throw new AdminError(res.status, message);
  }
  return res.json() as Promise<T>;
}

export function fetchAdminApplications(token: string, jobSlug = ""): Promise<AdminApplication[]> {
  const q = jobSlug ? `?job=${encodeURIComponent(jobSlug)}` : "";
  return call<AdminApplication[]>(`/admin/applications${q}`, token);
}

export function fetchAdminLeads(token: string): Promise<AdminLead[]> {
  return call<AdminLead[]>("/admin/leads", token);
}

export function saveStatus(
  token: string,
  kind: "application" | "lead",
  id: string,
  status: string,
): Promise<void> {
  return call<void>("/admin/status", token, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ kind, id, status }),
  });
}

export async function openCv(token: string, id: string): Promise<void> {
  const { url } = await call<{ url: string }>(`/admin/applications/${id}/cv`, token);
  window.open(url, "_blank", "noopener,noreferrer");
}
