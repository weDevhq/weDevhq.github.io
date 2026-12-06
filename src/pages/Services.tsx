import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { useSEO } from "../lib/seo";
import { revealIn, tiltOn } from "../lib/motion";
import { PageHero } from "../components/PageHero";
import { INSTAGRAM_DM_URL } from "../components/Layout";
import { IconArrow, IconCheck, IconInstagram } from "../components/icons";

const PLANS = [
  {
    name: "Studio Site",
    price: "₹24,999",
    sub: "A real business website",
    for: "Local businesses — clinics, shops, coaching, services — that want leads.",
    includes: ["5-7 pages, built around your content", "Services + pricing sections", "Contact + Instagram DM + form flow", "SEO basics: title, description, sitemap", "2 rounds of revisions"],
    featured: true,
  },
  {
    name: "Premium",
    price: "₹49,999",
    sub: "More of it — forms, catalogue, booking",
    for: "Established businesses: catalogue listings, booking forms, multiple locations.",
    includes: ["Everything in Studio Site, plus:", "Lead form data saved on the server, in your own account", "Catalogue / menu / pricing tables", "Photo-heavy sections (your own real photos)", "3 rounds of revisions + priority delivery"],
  },
  {
    name: "Pilot",
    price: "₹9,999",
    sub: "Core pages live in 30 days, then adjusted",
    for: "For owners who want to see whether a website brings customers before spending more.",
    includes: ["1 page — your main offer", "Mobile-first, fast build", "Instagram DM button", "Core pages adjusted against your feedback within 30 days (this amount carries over if you upgrade to Studio Site)"],
  },
  {
    name: "Rescue",
    price: "₹7,999",
    sub: "Treatment for WordPress or a broken site",
    for: "You have a site, but it is slow, it breaks, or it looks wrong on a phone.",
    includes: ["Speed + mobile audit", "Theme and design repaired", "Plugin cleanup and backup setup", "Fix report — what was wrong, what we changed, what is still open"],
  },
  {
    name: "Care",
    price: "₹1,999/mo",
    sub: "Monthly upkeep",
    for: "So the site keeps working after go-live — updates, backups, small changes.",
    includes: ["Monthly content updates (2 small changes)", "Backup + uptime check", "Small fixes, no invoice drama", "One 10-minute call each month"],
  },
];

// grid placement: Studio holds a 2×2 block, the rest settle around it in mixed widths
const SPANS: Record<string, string> = {
  "Studio Site": "relative z-[1] md:col-span-2 lg:row-span-2 lg:scale-[1.03]",
  Premium: "md:col-span-2 lg:col-span-2",
  Care: "md:col-span-2 lg:col-span-4",
};


export function Services() {
  useSEO(
    "Services & Prices — weDev Studio",
    "Pilot ₹9,999 · Rescue ₹7,999 · Studio Site ₹24,999 · Premium ₹49,999 · Care ₹1,999/mo. Fixed rupee prices, 50% advance by UPI, the rest before go-live.",
  );
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const cleanup: Array<() => void> = [];
      root.current!.querySelectorAll<HTMLElement>("[data-tilt]").forEach((el) => cleanup.push(tiltOn(el)));
      revealIn(root.current!);
      return () => cleanup.forEach((f) => f());
    },
    { scope: root },
  );

  return (
    <div ref={root} className="mx-auto max-w-6xl px-4 site-pad md:px-6">
      <PageHero
        kicker="Services"
        lines={["Fixed ₹ prices.", <>Everything <em>in writing</em>.</>]}
        sub={<>
          Every plan tells you the cost before we start. No "we will discuss it and then tell you".
          Payment: 50% advance (UPI or bank transfer), the rest before go-live.
        </>}
      />

      <div data-zone className="z-violet mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {PLANS.map((p) => (
          <div key={p.name} className={SPANS[p.name] ?? ""}>
            <article
              data-reveal
              {...(p.featured ? { "data-tilt": true } : {})}
              className={`glass flex h-full flex-col rounded-xl ${p.featured ? "p-7 md:p-8" : "p-6"}`}
              style={p.featured ? {
                borderColor: "rgba(124,92,255,0.45)",
                boxShadow: "0 0 40px rgba(124,92,255,.25), 0 26px 60px -26px rgba(0,0,0,0.75)",
              } : undefined}
            >
              {p.featured && (
                <>
                  <span className="specular" />
                  <span className="absolute -top-3 left-7 rounded-lg bg-violet px-3 py-1 text-xs font-bold text-white">
                    Most chosen
                  </span>
                </>
              )}
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <h2 className={`font-display font-semibold text-paper ${p.featured ? "text-2xl md:text-3xl" : "text-xl"}`}>{p.name}</h2>
                <p className="money font-display text-[32px] font-semibold leading-none text-violet">{p.price}</p>
              </div>
              <p className="mt-1.5 text-sm text-muted">{p.sub}</p>
              <p className={`mt-3 text-paper/80 ${p.featured ? "text-base" : "text-[15px]"}`}>{p.for}</p>
              <ul className={`mt-4 text-[15px] ${p.name === "Care" ? "grid gap-2 sm:grid-cols-2 lg:grid-cols-4" : "space-y-2"}`}>
                {p.includes.map((i) => (
                  <li key={i} className="flex gap-2 text-muted">
                    <IconCheck className="mt-1 h-4 w-4 shrink-0 text-lilac" />
                    <span>{i}</span>
                  </li>
                ))}
              </ul>
              {p.featured && (
                <div className="mt-7 border-t border-white/10 pt-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lilac">The thirty-day run</p>
                  <ol className="mt-3 space-y-2.5">
                    {[
                      ["Days 1–2", "Ten-minute brief, then the itemised quote in writing"],
                      ["Days 3–7", "Design direction — you approve it before we build"],
                      ["Days 8–21", "The build itself, on a private test link you can watch"],
                      ["Days 22–30", "Your two approval rounds, then go-live on your domain"],
                    ].map(([d, t]) => (
                      <li key={d} className="flex items-baseline gap-3 text-[15px]">
                        <span className="money w-24 shrink-0 font-display text-sm font-semibold text-violet">{d}</span>
                        <span className="text-muted">{t}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              <div className={p.featured ? "mt-auto pt-6" : "mt-auto pt-5"}>
                <a
                  href={INSTAGRAM_DM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={
                    p.featured
                      ? "inline-flex items-center gap-2 rounded-lg bg-violet px-5 py-2.5 text-sm font-semibold text-white shadow-[0_12px_30px_-12px_rgba(124,92,255,.9)] transition-colors hover:bg-[#8d70ff]"
                      : "inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-sm font-semibold text-paper transition-colors hover:border-violet hover:text-violet"
                  }
                >
                  <IconInstagram className="h-4 w-4" />
                  {p.featured ? "Get the Studio Site" : `Ask about ${p.name}`}
                  <IconArrow className="h-4 w-4" />
                </a>
              </div>
            </article>
          </div>
        ))}
      </div>

      <section data-zone className="z-violet mt-16 glass p-6 md:p-8" data-reveal>
        <h2 className="text-xl font-semibold text-paper">Agreed before we start</h2>
        <ul className="mt-4 grid gap-3 text-[15px] text-muted md:grid-cols-2">
          <li className="flex gap-2"><IconCheck className="mt-1 h-4 w-4 shrink-0 text-lilac" /><span><span className="text-paper">Domain + business email</span> are paid by the client (~₹500-900/year, GWall ~₹125/mo optional). Bought in your name, on your account — we help with setup.</span></li>
          <li className="flex gap-2"><IconCheck className="mt-1 h-4 w-4 shrink-0 text-lilac" /><span><span className="text-paper">Photos and content</span> come from your business — we write the copy, but we ask for your real photographs.</span></li>
          <li className="flex gap-2"><IconCheck className="mt-1 h-4 w-4 shrink-0 text-lilac" /><span><span className="text-paper">Hosting</span> starts at ₹0 — the free plan sits in your own account, and we help set it up. If an upgrade is ever needed, we say so first, never quietly.</span></li>
          <li className="flex gap-2"><IconCheck className="mt-1 h-4 w-4 shrink-0 text-lilac" /><span><span className="text-paper">No lock-in.</span> To end the Care plan, one message ends it. The data and the site are yours.</span></li>
        </ul>
        <p className="mt-6">
          <a href={INSTAGRAM_DM_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-medium text-violet hover:underline">
            Not sure which plan fits? Ask us — <IconArrow className="h-4 w-4" />
          </a>
        </p>
      </section>
    </div>
  );
}