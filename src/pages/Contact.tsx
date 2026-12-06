import { useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import { z } from "zod";
import { useSEO } from "../lib/seo";
import { revealIn } from "../lib/motion";
import { copyText, leadMessage } from "../lib/clipboard";
import { PageHero } from "../components/PageHero";
import { INSTAGRAM_DM_URL, INSTAGRAM_HANDLE } from "../components/Layout";
import { IconArrow, IconInstagram } from "../components/icons";

// the value goes to the server's enum; the label is what a visitor reads
const SERVICES: [string, string][] = [
  ["Pilot", "Pilot site — ₹9,999"],
  ["Rescue", "WordPress rescue — ₹7,999"],
  ["Studio Site", "Studio site — ₹24,999"],
  ["Premium", "Premium site — ₹49,999"],
  ["Care", "Care plan — ₹1,999/month"],
  ["Not sure yet", "Not sure yet — help me choose"],
];

const leadSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  phone: z
    .string()
    .trim()
    .regex(/^(?:\+91[\s-]?)?[6-9]\d{9}$/, "Enter an Indian 10-digit mobile number (+91 optional)"),
  business: z.string().trim().min(2, "Enter the business name"),
  city: z.string().trim().min(2, "Enter your city"),
  service: z.enum(SERVICES.map(([v]) => v) as [string, ...string[]], {
    message: "Choose what you need",
  }),
  budget: z.string().trim().max(100, "Keep the budget to one line").or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(10, "Add a little detail — at least one line")
    .max(2000, "Message must be under 2,000 characters"),
});

export function Contact() {
  useSEO(
    "Contact — weDev Studio",
    "Need a website? Instagram DM or the form — both routes are open. A person replies within one working day.",
  );
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => revealIn(root.current!), { scope: root });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    // stale errors from a previous submit must not haunt a corrected field
    setErrors({});
    const fd = new FormData(e.currentTarget);
    const raw = Object.fromEntries(fd.entries());
    raw.budget = raw.budget ?? "";
    const parsed = leadSchema.safeParse(raw);
    if (!parsed.success) {
      const map: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        const k = String(i.path[0] ?? "");
        if (k && !map[k]) map[k] = i.message;
      });
      setErrors(map);
      return;
    }
    setSubmitting(true);
    try {
      await copyText(leadMessage(parsed.data));
      window.open(INSTAGRAM_DM_URL, "_blank", "noopener,noreferrer");
      setSavedId("copied");
    } finally {
      setSubmitting(false);
    }
  }

  const inp =
    "mt-1.5 w-full rounded-xl border border-white/20 bg-white/[.06] px-3.5 py-2.5 text-[15px] text-paper outline-none transition-colors placeholder:text-muted/70 focus:border-lilac";
  const lbl = "text-sm font-medium text-paper/90";
  const errCls = "mt-1.5 text-sm text-danger";

  return (
    <div ref={root} className="mx-auto max-w-4xl px-4 site-pad md:px-6">
      <section data-zone className="z-violet">
        <PageHero
          kicker="Contact"
          lines={["Start with", <>one <em>question</em>.</>]}
          sub={<>
            Three routes, all of them reaching the same desk. Instagram DM is fastest — a person answers
            within one working day, and we will tell you if the honest answer is that you do not need a
            new site yet.
          </>}
        >
          <div className="flex flex-wrap gap-4">
            <a
              href={INSTAGRAM_DM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-violet px-5 py-3 font-semibold text-white shadow-[0_16px_40px_-16px_rgba(124,92,255,.8)] transition-colors hover:bg-[#8d70ff]"
            >
              <IconInstagram className="h-5 w-5" /> Instagram: @{INSTAGRAM_HANDLE}
            </a>
          </div>
        </PageHero>
      </section>

      {savedId !== null ? (
        <p
          data-zone
          className="z-violet glass glass-strong mt-10 p-6 text-[15px] text-paper"
          role="status"
          data-reveal
        >
          Your details are copied and our Instagram DM just opened in a new tab. Paste the message
          (<span className="font-medium text-lilac">Ctrl+V / ⌘V</span>) and send — a person reads it
          within one working day. Plain truth: there is no automatic email reply, which is why the
          answer is sometimes "not yet".
        </p>
      ) : (
        <form onSubmit={onSubmit} data-zone className="z-violet glass glass-strong mt-10 p-6 md:p-8" data-reveal>
          <h2 className="font-display text-2xl text-paper">Fill in the form</h2>
          <p className="mt-1 text-sm text-muted">
            Fill it once. We copy the details for you and open our Instagram DM, so nothing is
            retyped and nothing sits on a form server. <Link to="/privacy/" className="underline">Privacy</Link>.
          </p>
          {formError && (
            <p role="alert" className="mt-4 rounded-xl border border-danger/45 bg-danger/10 px-4 py-3 text-sm text-danger">
              {formError}
            </p>
          )}
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="c-name" className={lbl}>Your name *</label>
              <input id="c-name" name="name" className={inp} autoComplete="name" aria-invalid={!!errors.name} />
              {errors.name && <p className={errCls}>{errors.name}</p>}
            </div>
            <div>
              <label htmlFor="c-phone" className={lbl}>Phone *</label>
              <input id="c-phone" name="phone" className={inp} autoComplete="tel" inputMode="tel" placeholder="9876543210" aria-invalid={!!errors.phone} />
              {errors.phone && <p className={errCls}>{errors.phone}</p>}
            </div>
            <div>
              <label htmlFor="c-business" className={lbl}>Business name *</label>
              <input id="c-business" name="business" className={inp} aria-invalid={!!errors.business} />
              {errors.business && <p className={errCls}>{errors.business}</p>}
            </div>
            <div>
              <label htmlFor="c-city" className={lbl}>City *</label>
              <input id="c-city" name="city" className={inp} autoComplete="address-level2" aria-invalid={!!errors.city} />
              {errors.city && <p className={errCls}>{errors.city}</p>}
            </div>
            <div>
              <label htmlFor="c-service" className={lbl}>What do you need *</label>
              <select id="c-service" name="service" defaultValue="Not sure yet" className={inp} aria-invalid={!!errors.service}>
                {SERVICES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              {errors.service && <p className={errCls}>{errors.service}</p>}
            </div>
            <div>
              <label htmlFor="c-budget" className={lbl}>Budget (optional)</label>
              <input id="c-budget" name="budget" className={inp} placeholder="₹10,000–25,000" aria-invalid={!!errors.budget} />
              {errors.budget && <p className={errCls}>{errors.budget}</p>}
            </div>
          </div>
          <div className="mt-5">
            <label htmlFor="c-message" className={lbl}>Two or three lines about the business *</label>
            <textarea
              id="c-message"
              name="message"
              rows={4}
              className={inp}
              placeholder="Who your customers are, what is wrong with the current site…"
              aria-invalid={!!errors.message}
            />
            {errors.message && <p className={errCls}>{errors.message}</p>}
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-violet px-6 py-3 font-semibold text-white shadow-[0_16px_40px_-16px_rgba(124,92,255,.8)] transition-colors hover:bg-[#8d70ff] disabled:opacity-60"
          >
            {submitting ? "Sending…" : <>Send the lead <IconArrow className="h-4 w-4" /></>}
          </button>
        </form>
      )}
    </div>
  );
}
