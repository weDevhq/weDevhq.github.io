import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { z } from "zod";
import { fetchJob, APIError, type JobDetail } from "../lib/api";
import { copyText } from "../lib/clipboard";
import { useSEO } from "../lib/seo";
import { revealIn } from "../lib/motion";
import { useGSAP } from "@gsap/react";
import { IconAlert, IconArrow } from "../components/icons";
import { INSTAGRAM_DM_URL } from "../components/Layout";

// client-side mirror of the server's zod rules (§5) — server stays the trust boundary
const formSchema = z.object({
  name: z.string().trim().min(2, "Please give your full name, at least two letters"),
  phone: z
    .string()
    .trim()
    .regex(/^(?:\+91[\s-]?)?[6-9]\d{9}$/, "An Indian 10-digit mobile number (+91 optional)"),
  email: z.string().trim().email("That email address does not look right"),
  city: z.string().trim().min(2, "Which city are you in?"),
  portfolio: z.string().trim().url("A link, please (https://…) — or leave this empty").or(z.literal("")),
  experience_years: z.coerce
    .number()
    .int("Whole years, please")
    .min(0, "Cannot be below zero")
    .max(50, "Fifty years? Tell us in the note instead"),
  note: z.string().trim().max(2000, "Keep the note under 2,000 characters"),
});

type Errors = Record<string, string>;

export function CareerDetail() {
  const { slug = "" } = useParams();
  const [job, setJob] = useState<JobDetail | null>(null);
  const [jobErr, setJobErr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetchJob(slug)
      .then((j) => alive && setJob(j))
      .catch((e: unknown) => {
        if (!alive) return;
        setJobErr(e instanceof APIError ? e.message : "This role could not be loaded. Please try again.");
      });
    return () => {
      alive = false;
    };
  }, [slug]);

  useSEO(
    job ? `Apply: ${job.title} — weDev Studio` : "Apply — weDev Studio",
    job
      ? `Apply for ${job.title} at weDev Studio. ${job.type}, ${job.location}, ${job.salary_band}.`
      : "Open roles at weDev Studio, Pune and Indore.",
  );

  return (
    <div className="mx-auto max-w-4xl px-4 site-pad md:px-6">
      <Link
        to="/careers/"
        className="inline-flex items-center gap-1.5 text-sm text-lilac hover:text-violet"
      >
        ← All open roles
      </Link>
      <div className="mt-4">
        {jobErr ? (
          <div role="alert" className="glass mt-6 flex gap-3 border-danger/45 p-5">
            <IconAlert className="mt-0.5 h-5 w-5 shrink-0 text-danger" />
            <div>
              <h1 className="font-display text-xl font-semibold text-paper">This role is not open right now.</h1>
              <p className="mt-1 text-[15px] text-muted">{jobErr}</p>
              <p className="mt-1 text-[15px] text-muted">
                The server may be down. We will not pad the page with an old cached list to make
                ourselves look busy —{" "}
                <Link to="/careers/" className="text-violet underline">
                  check the live list
                </Link>{" "}
                or{" "}
                <Link to="/contact/" className="text-violet underline">
                  send us a note
                </Link>
                .
              </p>
            </div>
          </div>
        ) : job === null ? (
          <div aria-busy="true" className="mt-6 space-y-4">
            <h1 className="font-display text-3xl text-paper">Loading the role…</h1>
            <div className="glass h-8 w-2/3 animate-pulse" />
            <div className="glass h-24 animate-pulse" />
          </div>
        ) : (
          <JobView job={job} />
        )}
      </div>
    </div>
  );
}

function JobView({ job }: { job: JobDetail }) {
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => revealIn(root.current!), { scope: root });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    // stale errors from a previous submit must not haunt a corrected field
    setErrors({});
    const fd = new FormData(e.currentTarget);
    const raw = Object.fromEntries(fd.entries());
    raw.note = raw.note ?? "";
    raw.portfolio = raw.portfolio ?? "";
    const parsed = formSchema.safeParse(raw);
    if (!parsed.success) {
      const map: Errors = {};
      parsed.error.issues.forEach((i) => {
        const k = String(i.path[0] ?? "");
        if (k && !map[k]) map[k] = i.message;
      });
      setErrors(map);
      return;
    }
    const d = parsed.data;
    const text = [
      `Job application — ${job.title}`,
      `Name: ${d.name}`,
      `Phone: ${d.phone}`,
      `Email: ${d.email}`,
      `City: ${d.city}`,
      d.portfolio ? `Portfolio: ${d.portfolio}` : "",
      `Experience: ${d.experience_years} year${d.experience_years === 1 ? "" : "s"}`,
      d.note ? `Note: ${d.note}` : "",
      "",
      "CV attached below in this chat.",
    ]
      .filter(Boolean)
      .join("\n");
    setSubmitting(true);
    try {
      await copyText(text);
      window.open(INSTAGRAM_DM_URL, "_blank", "noopener,noreferrer");
      setSavedId("copied");
    } finally {
      setSubmitting(false);
    }
  }

  if (savedId !== null) {
    return (
      <div className="glass glass-strong mt-6 p-8" data-reveal>
        <p className="kicker">Ready</p>
        <h1 className="mt-3">
          Your application is <em>copied</em>.
        </h1>
        <p className="measure mt-4 text-lg text-muted">
          Our Instagram DM just opened in a new tab — paste the text
          (<span className="font-medium text-lilac">Ctrl+V / ⌘V</span>) and attach your CV file in
          that same chat. One person reads every application. Honest expectation: two to five
          working days.
        </p>
        <a
          href={INSTAGRAM_DM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center gap-2 font-semibold text-violet hover:text-lilac"
        >
          Need to ask something right away? DM us on Instagram <IconArrow className="h-4 w-4" />
        </a>
      </div>
    );
  }

  const inp =
    "mt-1.5 w-full rounded-xl border border-white/20 bg-white/[.06] px-3.5 py-2.5 text-[15px] text-paper outline-none transition-colors placeholder:text-muted/70 focus:border-lilac";
  const lbl = "text-sm font-medium text-paper/90";
  const errCls = "mt-1.5 text-sm text-danger";

  return (
    <div ref={root} data-zone className="z-violet">
      <p className="kicker">{job.team}</p>
      <h1 className="mt-3">{job.title}</h1>
      <p className="mt-4 flex flex-wrap gap-2">
        {[job.type, job.location, job.salary_band].map((chip) => (
          <span key={chip} className="glass-chip money px-3 py-1 text-sm text-paper">
            {chip}
          </span>
        ))}
      </p>

      <div className="mt-8 space-y-6 text-[15px]" data-reveal>
        <p className="measure max-w-none text-muted">{job.about}</p>
        <div className="glass p-6">
          <h2 className="font-display text-lg text-paper">What you will own</h2>
          <p className="mt-3 whitespace-pre-line text-muted">{job.responsibilities}</p>
        </div>
        <div className="glass p-6">
          <h2 className="font-display text-lg text-paper">What we need from you</h2>
          <p className="mt-3 whitespace-pre-line text-muted">{job.requirements}</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="glass glass-strong mt-10 p-6 md:p-8" data-reveal>
        <h2 className="font-display text-2xl text-paper">Apply</h2>
        <p className="mt-1 text-sm text-muted">
          Fill the starred fields and press send. We copy everything for you and open our Instagram
          DM — you attach the CV there in the same chat. One go, nothing retyped.
        </p>

        {formError && (
          <p role="alert" className="mt-4 rounded-xl border border-danger/45 bg-danger/10 px-4 py-3 text-sm text-danger">
            {formError}
          </p>
        )}

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="f-name" className={lbl}>Name *</label>
            <input id="f-name" name="name" className={inp} autoComplete="name" aria-invalid={!!errors.name} />
            {errors.name && <p className={errCls}>{errors.name}</p>}
          </div>
          <div>
            <label htmlFor="f-phone" className={lbl}>Phone *</label>
            <input id="f-phone" name="phone" className={inp} autoComplete="tel" inputMode="tel" placeholder="9876543210 or +91 98765 43210" aria-invalid={!!errors.phone} />
            {errors.phone && <p className={errCls}>{errors.phone}</p>}
          </div>
          <div>
            <label htmlFor="f-email" className={lbl}>Email *</label>
            <input id="f-email" name="email" type="email" className={inp} autoComplete="email" aria-invalid={!!errors.email} />
            {errors.email && <p className={errCls}>{errors.email}</p>}
          </div>
          <div>
            <label htmlFor="f-city" className={lbl}>City *</label>
            <input id="f-city" name="city" className={inp} autoComplete="address-level2" aria-invalid={!!errors.city} />
            {errors.city && <p className={errCls}>{errors.city}</p>}
          </div>
          <div>
            <label htmlFor="f-portfolio" className={lbl}>Portfolio / GitHub / Upwork link</label>
            <input id="f-portfolio" name="portfolio" className={inp} placeholder="https://…" aria-invalid={!!errors.portfolio} />
            {errors.portfolio && <p className={errCls}>{errors.portfolio}</p>}
          </div>
          <div>
            <label htmlFor="f-exp" className={lbl}>Experience (years) *</label>
            <input id="f-exp" name="experience_years" type="number" min={0} max={50} defaultValue={0} className={inp} aria-invalid={!!errors.experience_years} />
            {errors.experience_years && <p className={errCls}>{errors.experience_years}</p>}
          </div>
        </div>

        <div className="mt-5">
          <label htmlFor="f-note" className={lbl}>Anything else we should know</label>
          <textarea id="f-note" name="note" rows={4} className={inp} placeholder="A short paragraph is enough — what you have built, and what you are learning now." aria-invalid={!!errors.note} />
          {errors.note && <p className={errCls}>{errors.note}</p>}
        </div>

        <div className="mt-5 rounded-xl border border-lilac/25 bg-lilac/[.06] px-4 py-3 text-sm">
          <p className="font-medium text-paper">CV</p>
          <p className="mt-1 text-muted">
            Press send first — the DM opens with your details already copied. Attach the PDF/DOC
            (up to 5 MB) in that same chat.
          </p>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-7 inline-flex items-center gap-2 rounded-lg bg-violet px-6 py-3 font-semibold text-white shadow-[0_16px_40px_-16px_rgba(124,92,255,.8)] transition-colors hover:bg-[#8d70ff] disabled:opacity-60"
        >
          {submitting ? "Sending…" : "Send application"}
        </button>
        <p className="mt-3 text-xs text-muted">
          Your details go to exactly one place: our Instagram DM. No tracker, no form server copy.
          How that works: <Link to="/privacy/" className="underline">privacy</Link>.
        </p>
      </form>
    </div>
  );
}
