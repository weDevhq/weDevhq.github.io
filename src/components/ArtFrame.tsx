// ArtFrame — miniature practice sites rendered as real HTML, framed like a browser.
// No client work exists yet, so every frame says so on its chrome bar.

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { motionOK } from "../lib/motion";

const DESIGN_W = 640;
const DESIGN_H = 400;
const OVERSCAN = 1.06; // headroom so the ±6px parallax never exposes an edge

const URLS = ["smilecare-dental.example", "ascend-academy.example", "rescue-drill.example"];

function DentalPage() {
  return (
    <div className="flex h-full w-full flex-col bg-[#0E2A26] px-6 py-4 text-[#E9F5F1]">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 font-display text-[15px] font-bold tracking-tight">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#12E5C4] text-[14px] font-bold text-[#0E2A26]">+</span>
          SmileCare Dental
        </span>
        <span className="flex gap-4 text-[10px] text-[#9DBDB4]">
          <span>Services</span><span>Doctors</span><span>Timings</span><span className="text-[#12E5C4]">Contact</span>
        </span>
      </div>

      <div className="mt-3 flex gap-5">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#12E5C4]">Koregaon Park, Pune</p>
          <p className="mt-1.5 font-display text-[25px] font-bold leading-[1.12]">Book a check-up<br />this week</p>
          <p className="mt-2 text-[11px] text-[#9DBDB4]">Same-day slots · Gentle care · Digital X-rays on site</p>
          <p className="mt-2.5 text-[13px] font-semibold text-[#12E5C4]">
            Consultation ₹499 <span className="font-normal text-[#9DBDB4]">· no hidden charges</span>
          </p>
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-[#12E5C4] px-4 py-2 text-[11px] font-bold text-[#0E2A26]">
            Book a visit <span aria-hidden>→</span>
          </span>
        </div>
        <div className="w-[180px] shrink-0 self-start rounded-lg border border-[#12E5C4]/25 bg-[#0A1F1C] p-4">
          <p className="text-[10px] uppercase tracking-wider text-[#9DBDB4]">Next available</p>
          <p className="mt-1 font-display text-[16px] font-bold text-[#12E5C4]">Today · 5:45 PM</p>
          <div className="mt-3 flex gap-1.5 text-[10px]">
            <span className="rounded border border-white/15 px-2 py-1 text-[#9DBDB4]">10:30</span>
            <span className="rounded border border-white/15 px-2 py-1 text-[#9DBDB4]">12:00</span>
            <span className="rounded bg-[#12E5C4] px-2 py-1 font-bold text-[#0E2A26]">17:45</span>
          </div>
          <p className="mt-3 text-[10px] text-[#9DBDB4]">Dr. Meera Kulkarni · BDS, MDS</p>
        </div>
      </div>

      <div className="mt-3 space-y-1.5">
        {[
          ["Scaling & polishing", "₹1,499"],
          ["Braces consultation", "₹799"],
          ["Kids' dentistry", "₹599"],
        ].map(([name, price]) => (
          <div key={name} className="flex items-center justify-between rounded-md bg-white/[.045] px-3.5 py-1.5">
            <span className="flex items-center gap-2 text-[11px]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#12E5C4]" />{name}
            </span>
            <span className="text-[11px] font-semibold text-[#12E5C4]">{price} <span className="font-normal text-[#9DBDB4]">· Book →</span></span>
          </div>
        ))}
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-white/10 pt-2.5 text-[10px] text-[#9DBDB4]">
        <span>Open Mon–Sat · 9 AM – 8 PM</span>
        <span>hello@smilecare.example</span>
      </div>
    </div>
  );
}

function CoachingPage() {
  return (
    <div className="flex h-full w-full flex-col bg-[#201409] px-6 py-5 text-[#F5EBDD]">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 font-display text-[15px] font-bold tracking-tight">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#FF9E1B] text-[13px] font-bold text-[#201409]">A</span>
          Ascend Academy
        </span>
        <span className="flex gap-4 text-[10px] text-[#B99B77]">
          <span>Batches</span><span>Results</span><span>Fees</span><span className="text-[#FF9E1B]">Contact</span>
        </span>
      </div>

      <div className="mt-4 flex gap-5">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#FF9E1B]">CBSE · Class 11 & 12</p>
          <p className="mt-1.5 font-display text-[26px] font-bold leading-[1.12]">Batch seats open<br />for Class 12</p>
          <p className="mt-2 text-[11px] text-[#B99B77]">Physics · Chemistry · Maths · Biology — morning & evening batches</p>
          <p className="mt-2.5 text-[13px] font-semibold text-[#FF9E1B]">
            From ₹1,200/mo <span className="font-normal text-[#B99B77]">· sibling discount applies</span>
          </p>
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-[#FF9E1B] px-4 py-2 text-[11px] font-bold text-[#201409]">
            Enquire for a seat <span aria-hidden>→</span>
          </span>
        </div>
        <div className="w-[180px] shrink-0 self-start rounded-lg border border-[#FF9E1B]/25 bg-[#170E05] p-4">
          <p className="text-[10px] uppercase tracking-wider text-[#B99B77]">New batch</p>
          <p className="mt-1 font-display text-[16px] font-bold text-[#FF9E1B]">Starts 1 December</p>
          <p className="mt-2 text-[11px] text-[#F5EBDD]">18 seats left</p>
          <div className="mt-1.5 h-1.5 rounded-full bg-white/10">
            <div className="h-full w-[64%] rounded-full bg-[#FF9E1B]" />
          </div>
          <p className="mt-3 text-[10px] text-[#B99B77]">Free demo class this Saturday</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          ["92%", "Class 12 board average"],
          ["41", "students scored 90%+"],
          ["14 yrs", "of CBSE teaching"],
        ].map(([n, label]) => (
          <div key={label} className="rounded-md bg-white/[.05] px-3.5 py-2.5">
            <p className="font-display text-[19px] font-bold leading-none text-[#FF9E1B]">{n}</p>
            <p className="mt-1 text-[10px] text-[#B99B77]">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-white/10 pt-3 text-[10px] text-[#B99B77]">
        <span>Karol Bagh, New Delhi · Mon–Sat 8 AM – 7 PM</span>
        <span>admissions@ascend.example</span>
      </div>
    </div>
  );
}

function RescuePage() {
  return (
    <div className="flex h-full w-full flex-col bg-[#10151C] px-6 py-5 text-paper">
      <div className="flex items-center justify-between">
        <span className="font-display text-[15px] font-bold tracking-tight">Speed rescue — before / after</span>
        <span className="rounded-full border border-violet/40 px-2.5 py-1 text-[10px] text-violet">WordPress · theme rebuilt</span>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <div className="flex items-baseline justify-between text-[11px]">
            <span className="text-danger">Before · old theme, 14 plugins</span>
            <span className="font-display text-[15px] font-bold text-danger">6.8 s</span>
          </div>
          <div className="mt-1.5 h-3 rounded-full bg-white/[.06]">
            <div className="h-full w-[86%] rounded-lg bg-danger/75" />
          </div>
        </div>
        <div>
          <div className="flex items-baseline justify-between text-[11px]">
            <span className="text-lilac">After · rebuilt page, same content</span>
            <span className="font-display text-[15px] font-bold text-lilac">1.9 s</span>
          </div>
          <div className="mt-1.5 h-3 rounded-full bg-white/[.06]">
            <div className="h-full w-[24%] rounded-full bg-lilac" />
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2">
        {[
          ["LCP", "6.8 s → 1.9 s"],
          ["CLS", "0.31 → 0.02"],
          ["Mobile score", "41 → 96"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-md bg-white/[.05] px-3.5 py-2.5">
            <p className="text-[10px] uppercase tracking-wider text-muted">{k}</p>
            <p className="mt-1 font-display text-[13px] font-bold text-paper">{v}</p>
          </div>
        ))}
      </div>

      <p className="mt-4 text-[10px] leading-relaxed text-muted">
        Measured on the same budget Android under 4G throttling. A practice drill on our own test
        install — not a client audit.
      </p>

      <div className="mt-auto flex items-center justify-between border-t border-white/10 pt-3 text-[10px] text-muted">
        <span>weDev Studio · rescue drill</span>
        <span>content unchanged, plugins 14 → 5</span>
      </div>
    </div>
  );
}

const PAGES = [DentalPage, CoachingPage, RescuePage];

export function ArtFrame({ caption, variant = 0 }: { caption: string; variant?: 0 | 1 | 2 }) {
  const frame = useRef<HTMLDivElement>(null);
  const shift = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const Page = PAGES[variant];

  useEffect(() => {
    const host = frame.current!;
    const inner = page.current!;
    const fit = () => {
      const w = host.clientWidth;
      const s = (w / DESIGN_W) * OVERSCAN;
      inner.style.transform = `scale(${s})`;
      inner.style.left = `${(w - DESIGN_W * s) / 2}px`;
      inner.style.top = `${(host.clientHeight - DESIGN_H * s) / 2}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(host);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!motionOK() || !window.matchMedia("(pointer: fine)").matches) return;
    const host = frame.current!;
    const el = shift.current!;
    const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
    const onMove = (e: MouseEvent) => {
      const r = host.getBoundingClientRect();
      xTo(((e.clientX - r.left) / r.width - 0.5) * 12);
      yTo(((e.clientY - r.top) / r.height - 0.5) * 12);
    };
    const onLeave = () => {
      xTo(0);
      yTo(0);
    };
    host.addEventListener("mousemove", onMove);
    host.addEventListener("mouseleave", onLeave);
    return () => {
      host.removeEventListener("mousemove", onMove);
      host.removeEventListener("mouseleave", onLeave);
      xTo.tween.kill();
      yTo.tween.kill();
    };
  }, []);

  return (
    <figure className="overflow-hidden rounded-xl border border-white/12 bg-ink-900">
      <div className="flex items-center gap-2.5 border-b border-white/10 bg-ink-800 px-3 py-2">
        <span className="flex shrink-0 gap-1.5" aria-hidden>
          <span className="h-2 w-2 rounded-lg bg-violet/80" />
          <span className="h-2 w-2 rounded-lg bg-violet/80" />
          <span className="h-2 w-2 rounded-full bg-lilac/80" />
        </span>
        <span className="min-w-0 flex-1 truncate rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] text-muted">
          {URLS[variant]}
        </span>
        <span className="shrink-0 text-[8px] font-semibold uppercase tracking-[0.08em] text-violet">
          Practice build — not a client site
        </span>
      </div>
      {/* the mini-site is illustrative; the caption carries it for screen readers */}
      <div ref={frame} className="relative aspect-[16/10] overflow-hidden" aria-hidden="true">
        <div ref={shift} className="absolute inset-0 will-change-transform">
          <div
            ref={page}
            className="absolute"
            style={{ width: DESIGN_W, height: DESIGN_H, transformOrigin: "top left" }}
          >
            <Page />
          </div>
        </div>
      </div>
      <figcaption className="border-t border-white/10 px-4 py-3 text-sm text-muted">{caption}</figcaption>
    </figure>
  );
}