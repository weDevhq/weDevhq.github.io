import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { motionOK } from "../lib/motion";
import { INSTAGRAM_DM_URL } from "./Layout";

// Pricing is the thing Indian business owners are most often made to guess at.
// Letting them build the number themselves, live, is the pitch.
const TIERS = [
  { id: "pilot", name: "Pilot site", price: 9999, note: "3 pages, live in 30 days" },
  { id: "studio", name: "Studio site", price: 24999, note: "6 pages, custom design, SEO" },
  { id: "premium", name: "Premium site", price: 49999, note: "12 pages, booking or catalogue" },
];

const ADDONS = [
  { id: "motion", name: "Signature motion pack", price: 6000 },
  { id: "content", name: "Content writing in English", price: 4000 },
  { id: "hindi", name: "Second language (Hindi)", price: 3000 },
  { id: "photos", name: "Product photo art direction", price: 5000 },
];

const PER_PAGE = 2500;
const CARE = 1999;

const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export function QuoteBuilder() {
  const [tierId, setTierId] = useState("studio");
  const [extraPages, setExtraPages] = useState(0);
  const [chosen, setChosen] = useState<string[]>(["motion"]);
  const [care, setCare] = useState(true);
  const [copied, setCopied] = useState(false);

  const { oneTime, monthly } = useMemo(() => {
    const tier = TIERS.find((t) => t.id === tierId)!;
    const adds = ADDONS.filter((a) => chosen.includes(a.id)).reduce((s, a) => s + a.price, 0);
    return { oneTime: tier.price + adds + extraPages * PER_PAGE, monthly: care ? CARE : 0 };
  }, [tierId, chosen, extraPages, care]);

  const panel = useRef<HTMLDivElement>(null);
  const totalEl = useRef<HTMLParagraphElement>(null);
  const counting = useRef({ n: oneTime });
  // gsap owns the total's text after mount; a changing React child would snap
  // to the final number before the tween starts
  const firstTotal = useRef(rupee(oneTime));
  const changed = useRef(false);

  useEffect(() => {
    const el = totalEl.current!;
    if (!motionOK()) {
      counting.current.n = oneTime;
      el.textContent = rupee(oneTime);
      return;
    }
    const count = gsap.to(counting.current, {
      n: oneTime,
      duration: 0.5,
      ease: "power2.out",
      snap: { n: 1 },
      onUpdate: () => {
        el.textContent = `₹${Math.round(counting.current.n).toLocaleString("en-IN")}`;
      },
    });
    let flash: gsap.core.Tween | undefined;
    if (changed.current && panel.current) {
      flash = gsap.fromTo(
        panel.current,
        { borderColor: "rgba(164,147,255, 0.9)" },
        { borderColor: "rgba(124,92,255, 0)", duration: 0.6, ease: "power2.out", clearProps: "borderColor" },
      );
    }
    changed.current = true;
    return () => {
      count.kill();
      flash?.kill();
    };
  }, [oneTime, monthly]);

  const quoteText = useMemo(() => {
    const tier = TIERS.find((t) => t.id === tierId)!;
    const lines = [
      `Hello weDev — I built this quote on your site:`,
      `${tier.name}: ${rupee(tier.price)}`,
      extraPages > 0 ? `${extraPages} extra page${extraPages > 1 ? "s" : ""}: ${rupee(extraPages * PER_PAGE)}` : "",
      ...ADDONS.filter((a) => chosen.includes(a.id)).map((a) => `${a.name}: ${rupee(a.price)}`),
      care ? `Care plan: ${rupee(CARE)} per month` : "",
      `Total: ${rupee(oneTime)}${monthly ? ` + ${rupee(monthly)}/mo` : ""}`,
    ].filter(Boolean);
    return lines.join("\n");
  }, [tierId, chosen, extraPages, care, oneTime, monthly]);

  async function dmWithQuote() {
    try {
      await navigator.clipboard.writeText(quoteText);
      setCopied(true);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = quoteText;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
    }
    window.open(INSTAGRAM_DM_URL, "_blank", "noopener,noreferrer");
  }

  return (
    <div ref={panel} className="glass glass-strong grid gap-8 p-6 md:grid-cols-[1.3fr_1fr] md:p-8">
      <div className="space-y-7">
        <fieldset>
          <legend className="kicker mb-3">Package</legend>
          <div className="flex flex-wrap gap-3">
            {TIERS.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={tierId === t.id}
                onClick={() => setTierId(t.id)}
                className={`glass-chip px-4 py-3 text-left transition active:scale-[0.97] ${
                  tierId === t.id ? "border-lilac text-paper" : "text-muted hover:text-paper"
                }`}
              >
                <span className="block text-sm font-semibold">{t.name}</span>
                <span className="money block text-xs">{rupee(t.price)}</span>
                <span className="block text-xs text-muted">{t.note}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <div className="flex items-center justify-between">
            <span className="kicker">Extra pages</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={extraPages === 0}
                onClick={() => setExtraPages((p) => Math.max(0, p - 1))}
                className="glass-chip h-9 w-9 text-lg text-paper transition active:scale-[0.97] hover:border-violet disabled:opacity-40"
                aria-label="One page fewer"
              >
                −
              </button>
              <output className="money w-6 text-center text-lg font-semibold" aria-live="polite">
                {extraPages}
              </output>
              <button
                type="button"
                disabled={extraPages === 8}
                onClick={() => setExtraPages((p) => Math.min(8, p + 1))}
                className="glass-chip h-9 w-9 text-lg text-paper transition active:scale-[0.97] hover:border-violet disabled:opacity-40"
                aria-label="One page more"
              >
                +
              </button>
            </div>
          </div>
          <p className="mt-2 text-xs text-muted">{rupee(PER_PAGE)} per page, designed and written with the rest.</p>
        </div>

        <fieldset>
          <legend className="kicker mb-3">Add-ons</legend>
          <div className="flex flex-wrap gap-3">
            {ADDONS.map((a) => {
              const on = chosen.includes(a.id);
              return (
                <button
                  key={a.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setChosen((c) => (on ? c.filter((x) => x !== a.id) : [...c, a.id]))}
                  className={`glass-chip px-3 py-2 text-[13px] transition active:scale-[0.97] ${
                    on ? "border-violet text-paper" : "text-muted hover:text-paper"
                  }`}
                >
                  {a.name} <span className="money">+{rupee(a.price)}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <label className="flex cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={care}
            onChange={(e) => setCare(e.target.checked)}
            className="h-5 w-5 accent-[#7C5CFF]"
          />
          Add the care plan — <span className="money font-semibold text-paper">{rupee(CARE)}/month</span>
          <span className="text-muted">hosting, edits, uptime watch</span>
        </label>
      </div>

      <div className="glass-edge pl-6 md:border-l">
        <p className="kicker">Your number</p>
        <p ref={totalEl} className="money mt-3 font-display text-5xl text-violet">{firstTotal.current}</p>
        <p className="mt-1 text-sm text-muted">one time, plus GST where applicable</p>
        {monthly > 0 && (
          <p className="money mt-4 text-lg text-paper">
            + {rupee(monthly)}
            <span className="text-sm text-muted"> / month care</span>
          </p>
        )}
        <p className="mt-5 text-[13px] text-muted">
          Half now by UPI, the rest before go-live. Nothing else is added later — a page you did not
          ask for is a page we do not bill for.
        </p>
        <button
          type="button"
          onClick={dmWithQuote}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-violet px-5 py-3 text-sm font-semibold text-white transition active:scale-[0.97] hover:bg-[#8d70ff]"
        >
          Copy quote &amp; DM on Instagram
        </button>
        <p className="mt-3 text-xs text-muted">
          {copied
            ? "Quote copied — paste it in our Instagram DM. No account needed on our side, no form, no call."
            : "Opens our Instagram DM. Your quote is copied automatically so you can paste it in one tap."}
        </p>
      </div>
    </div>
  );
}
