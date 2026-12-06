// weDev web — frontend API wrappers, §5 of CONTRACT.md
//
// Jobs come from the server when it is there (Qoder Function / local Express)
// and from the bundled hiring board data otherwise, so the page never lies or breaks.

const API = "/functions/v1/app/api";
const STATIC_JOBS = `${import.meta.env.BASE_URL}data/jobs.json`;

export interface Job {
  id: number;
  slug: string;
  title: string;
  team: string;
  type: string;
  location: string;
  salary_band: string;
  about: string;
}

export interface JobDetail extends Job {
  responsibilities: string;
  requirements: string;
  open: boolean;
  created_at: string;
}

// APIError carries the HTTP shape from §5: 400 {field,message}, 404 role gone,
// network failure gets code 0 so callers can say "server down" honestly.
export class APIError extends Error {
  constructor(
    readonly status: number,
    readonly field: string | null,
    message: string,
  ) {
    super(message);
  }
}

async function parseError(res: Response): Promise<APIError> {
  const ct = res.headers.get("content-type") ?? "";
  if (ct.includes("application/json")) {
    const body = (await res.json()) as Partial<{ field: string; message: string }>;
    if (typeof body.message === "string")
      return new APIError(res.status, body.field ?? null, body.message);
  }
  return new APIError(res.status, null, `The server responded with status ${res.status}. Please try again.`);
}

async function getJson<T>(url: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url);
  } catch {
    throw new APIError(0, null, "We couldn't connect to the server. Check your internet connection and try again.");
  }
  if (!res.ok) throw await parseError(res);
  return res.json() as Promise<T>;
}

async function staticJobs(): Promise<JobDetail[]> {
  return getJson<JobDetail[]>(STATIC_JOBS);
}

export async function fetchJobs(): Promise<Job[]> {
  try {
    return await getJson<Job[]>(`${API}/jobs`);
  } catch {
    const all = await staticJobs();
    return all
      .filter((j) => j.open)
      .map((j) => ({
        id: j.id,
        slug: j.slug,
        title: j.title,
        team: j.team,
        type: j.type,
        location: j.location,
        salary_band: j.salary_band,
        about: j.about,
      }));
  }
}

export async function fetchJob(slug: string): Promise<JobDetail> {
  try {
    return await getJson<JobDetail>(`${API}/jobs/${encodeURIComponent(slug)}`);
  } catch (err) {
    if (err instanceof APIError && err.status === 404) throw err;
    const all = await staticJobs();
    const job = all.find((j) => j.slug === slug && j.open);
    if (!job) throw new APIError(404, null, "This role is no longer open.");
    return job;
  }
}
