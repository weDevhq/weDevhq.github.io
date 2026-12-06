import { useCallback, useEffect, useState } from "react";
import {
  APP_STATUSES,
  AdminError,
  LEAD_STATUSES,
  fetchAdminApplications,
  fetchAdminLeads,
  openCv,
  saveStatus,
  type AdminApplication,
  type AdminLead,
} from "../lib/admin";
import { fetchJobs, type Job } from "../lib/api";

const TOKEN_KEY = "wedev_admin_token";

const inputCls =
  "rounded-lg border border-white/20 bg-[#0E1116] px-3 py-2 text-sm text-[#E8E4DC] outline-none focus:border-[#C89B3C]";
const selectCls = "rounded-md border border-white/20 bg-[#0E1116] px-2 py-1 text-xs text-[#E8E4DC]";

function when(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) +
    ", " + d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

export function Admin() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) ?? "");
  const [tokenDraft, setTokenDraft] = useState(token);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobFilter, setJobFilter] = useState("");
  const [apps, setApps] = useState<AdminApplication[] | null>(null);
  const [leads, setLeads] = useState<AdminLead[] | null>(null);
  const [msg, setMsg] = useState<{ text: string; good: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = "weDev admin";
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);
    return () => robots.remove();
  }, []);

  useEffect(() => {
    fetchJobs().then(setJobs).catch(() => setJobs([]));
  }, []);

  const load = useCallback(
    async (tok: string, job: string) => {
      if (!tok) return;
      setBusy(true);
      try {
        const [a, l] = await Promise.all([fetchAdminApplications(tok, job), fetchAdminLeads(tok)]);
        setApps(a);
        setLeads(l);
        setMsg(null);
      } catch (e: unknown) {
        const text = e instanceof AdminError ? e.message : "Something went wrong.";
        setMsg({ text, good: false });
        if (e instanceof AdminError && e.status === 401) {
          setApps(null);
          setLeads(null);
        }
      } finally {
        setBusy(false);
      }
    },
    [],
  );

  function useToken() {
    const t = tokenDraft.trim();
    localStorage.setItem(TOKEN_KEY, t);
    setToken(t);
    void load(t, jobFilter);
  }

  function changeFilter(slug: string) {
    setJobFilter(slug);
    void load(token, slug);
  }

  async function changeStatus(kind: "application" | "lead", id: string, status: string) {
    try {
      await saveStatus(token, kind, id, status);
      if (kind === "application") {
        setApps((rows) => rows?.map((r) => (r.id === id ? { ...r, status } : r)) ?? rows);
      } else {
        setLeads((rows) => rows?.map((r) => (r.id === id ? { ...r, status } : r)) ?? rows);
      }
      setMsg({ text: "Status saved.", good: true });
    } catch (e: unknown) {
      setMsg({ text: e instanceof AdminError ? e.message : "Save failed.", good: false });
    }
  }

  async function viewCv(id: string) {
    try {
      await openCv(token, id);
    } catch (e: unknown) {
      setMsg({ text: e instanceof AdminError ? e.message : "The CV could not be opened.", good: false });
    }
  }

  const jobTitle = (id: number) => jobs.find((j) => j.id === id)?.title ?? `Job #${id}`;
  const signedIn = Boolean(token) && (apps !== null || leads !== null);

  return (
    <div className="min-h-screen bg-[#0E1116] px-4 py-8 text-[#E8E4DC] md:px-8">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-2xl font-semibold">weDev admin</h1>
        <p className="mt-1 text-sm text-[#9AA4B0]">
          Applications and leads — stored in your Qoder database, nowhere else.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#141A22] p-4">
          <label htmlFor="admin-token" className="text-sm text-[#9AA4B0]">
            Admin token
          </label>
          <input
            id="admin-token"
            type="password"
            autoComplete="off"
            value={tokenDraft}
            onChange={(e) => setTokenDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && useToken()}
            className={inputCls}
            placeholder="Your ADMIN_TOKEN"
          />
          <button
            type="button"
            onClick={useToken}
            disabled={busy}
            className="rounded-lg bg-[#C89B3C] px-4 py-2 text-sm font-semibold text-[#0E1116] disabled:opacity-60"
          >
            {busy ? "Loading…" : "Load"}
          </button>
          {signedIn && (
            <button
              type="button"
              onClick={() => void load(token, jobFilter)}
              disabled={busy}
              className="rounded-lg border border-white/20 px-4 py-2 text-sm disabled:opacity-60"
            >
              Refresh
            </button>
          )}
          {msg && (
            <span role="status" className={`text-sm ${msg.good ? "text-[#3E8E6E]" : "text-[#E07A76]"}`}>
              {msg.text}
            </span>
          )}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <h2 className="text-lg font-semibold text-[#C89B3C]">
            Applications {apps ? `(${apps.length})` : ""}
          </h2>
          <select value={jobFilter} onChange={(e) => changeFilter(e.target.value)} className={inputCls}>
            <option value="">All jobs</option>
            {jobs.map((j) => (
              <option key={j.slug} value={j.slug}>
                {j.title}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-3 overflow-x-auto rounded-xl border border-white/10 bg-[#141A22]">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead className="text-xs text-[#9AA4B0]">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Job</th>
                <th className="p-3">Phone</th>
                <th className="p-3">City</th>
                <th className="p-3">Exp</th>
                <th className="p-3">CV</th>
                <th className="p-3">When</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {apps === null ? (
                <tr>
                  <td colSpan={8} className="p-4 text-[#9AA4B0]">
                    {token ? "Loading applications…" : "Enter the admin token to load data."}
                  </td>
                </tr>
              ) : apps.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-4 text-[#9AA4B0]">
                    No applications yet.
                  </td>
                </tr>
              ) : (
                apps.map((a) => (
                  <tr key={a.id} className="border-t border-white/[0.07] align-top">
                    <td className="p-3">
                      <div className="font-medium">{a.name}</div>
                      <div className="text-xs text-[#9AA4B0]">{a.email}</div>
                      {a.portfolio && (
                        <a
                          href={a.portfolio}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-[#C89B3C] underline"
                        >
                          portfolio
                        </a>
                      )}
                      {a.note && <div className="mt-1 max-w-[220px] text-xs text-[#9AA4B0]">{a.note}</div>}
                    </td>
                    <td className="p-3 text-xs">{jobTitle(a.job_id)}</td>
                    <td className="p-3 text-xs">{a.phone}</td>
                    <td className="p-3 text-xs">{a.city}</td>
                    <td className="p-3 text-xs">{a.experience_years}y</td>
                    <td className="p-3 text-xs">
                      <button type="button" onClick={() => void viewCv(a.id)} className="text-[#C89B3C] underline">
                        {a.cv_original_name || "CV"}
                      </button>
                    </td>
                    <td className="p-3 text-xs text-[#9AA4B0]">{when(a.created_at)}</td>
                    <td className="p-3">
                      <select
                        value={a.status}
                        onChange={(e) => void changeStatus("application", a.id, e.target.value)}
                        className={selectCls}
                      >
                        {APP_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <h2 className="mt-8 flex items-center gap-2 text-lg font-semibold text-[#C89B3C]">
          Leads {leads ? `(${leads.length})` : ""}
        </h2>
        <div className="mt-3 overflow-x-auto rounded-xl border border-white/10 bg-[#141A22]">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead className="text-xs text-[#9AA4B0]">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Business</th>
                <th className="p-3">Phone</th>
                <th className="p-3">City</th>
                <th className="p-3">Service</th>
                <th className="p-3">Budget</th>
                <th className="p-3">When</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {leads === null ? (
                <tr>
                  <td colSpan={8} className="p-4 text-[#9AA4B0]">
                    {token ? "Loading leads…" : "Enter the admin token to load data."}
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-4 text-[#9AA4B0]">
                    No leads yet.
                  </td>
                </tr>
              ) : (
                leads.map((l) => (
                  <tr key={l.id} className="border-t border-white/[0.07] align-top">
                    <td className="p-3 font-medium">{l.name}</td>
                    <td className="p-3 text-xs">
                      {l.business}
                      {l.message && <div className="mt-1 max-w-[220px] text-[#9AA4B0]">{l.message}</div>}
                    </td>
                    <td className="p-3 text-xs">{l.phone}</td>
                    <td className="p-3 text-xs">{l.city}</td>
                    <td className="p-3 text-xs">{l.service}</td>
                    <td className="p-3 text-xs">{l.budget || "—"}</td>
                    <td className="p-3 text-xs text-[#9AA4B0]">{when(l.created_at)}</td>
                    <td className="p-3">
                      <select
                        value={l.status}
                        onChange={(e) => void changeStatus("lead", l.id, e.target.value)}
                        className={selectCls}
                      >
                        {LEAD_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <p className="mt-6 text-xs text-[#9AA4B0]">
          This page is not linked anywhere on the public site. The token stays in this browser only.
        </p>
      </div>
    </div>
  );
}
