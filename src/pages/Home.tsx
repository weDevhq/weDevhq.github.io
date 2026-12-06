import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSEO } from "../lib/seo";
import { fetchJobs } from "../lib/api";
import { motionOK, pinRailOn, revealIn, scrambleOn, tiltOn } from "../lib/motion";
import { ApprovalGate } from "../components/ApprovalGate";
import { ArtFrame } from "../components/ArtFrame";
import { CompareSlider } from "../components/CompareSlider";
import { PhonePreview } from "../components/PhonePreview";
import { QuoteBuilder } from "../components/QuoteBuilder";
import { INSTAGRAM_DM_URL } from "../components/Layout";
import { IconArrow, IconCheck, IconInstagram } from "../components/icons";
import "../home.css";

gsap.registerPlugin(ScrollTrigger);

const HERO_LINES: ReactNode[] = [
  "A website that",
  "makes your",
  <>
    <em>phone ring</em>.
  </>,
];

const STEPS = [
  {
    n: "01",
    t: "You ask",
    who: "You",
    d: "An Instagram DM or the form. We answer within one working day with a straight yes or no — plenty of businesses do not need a new website, and we say so.",
  },
  {
    n: "02",
    t: "Ten-minute brief",
    who: "You",
    d: "We ask about your customers, not your colours: what they search for, what stops them calling you, what one action the site should cause.",
  },
  {
    n: "03",
    t: "The build",
    who: "Us",
    d: "An AI-agent studio team writes the design, copy and code against the same industry playbook we use on every project. Every rupee of your package is itemised before it starts.",
  },
  {
    n: "04",
    t: "Two approvals",
    who: "You + us",
    d: "One human, Anurag, reviews the build before you see it. Then you review it. Nothing is published on your business's name until you say so.",
  },
  {
    n: "05",
    t: "Live, then looked after",
    who: "Us",
    d: "Half paid up front by UPI, the balance before go-live. Domain and hosting sit in your account, not ours. After that the care plan keeps it fast and online.",
  },
];

const NOT_DOING = [
  ["No invented clients", "This page has no logo wall and no testimonials, because we have none to show yet. When the first client approves a case study, it appears here with their name."],
  ["No surprise billing", "Every item that costs money is listed on the pricing page before work starts. A paid plugin we installed quietly is not a line you discover later."],
  ["Nothing in our name", "Your domain, your hosting account, your Google Search Console. If you leave us tomorrow, the site stays yours."],
  ["No open-ended scope", "Fixed rupee price for a written list of pages. Extra work is quoted before it is done, never after."],
  ["No publishing without you", "Nothing goes live, and no message is sent as your business, until a person on your side approves it."],
];

export function Home() {
  useSEO(
    "weDev Studio — A website that makes your phone ring",
    "Fixed rupee prices, live in 30 days, UPI advance, Instagram-DM-first. Pilot site ₹9,999, studio site ₹24,999. Built in Pune and Indore for businesses across India.",
  );
  const root = useRef<HTMLDivElement>(null);
  const [jobCount, setJobCount] = useState<number | null>(null);

  useEffect(() => {
    let live = true;
    fetchJobs()
      .then((jobs) => {
        if (live) setJobCount(jobs.length);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  useGSAP(
    () => {
      const offs: (() => void)[] = [];
      const scope = root.current!;

      if (motionOK()) {
        // line-mask reveal: each h1 line rises out of its overflow wrapper
        gsap.from(".reveal-line > span", {
          yPercent: 110,
          duration: 0.9,
          stagger: 0.08,
          ease: "power3.out",
        });
        const kicker = scope.querySelector<HTMLElement>("[data-scramble]");
        if (kicker) offs.push(scrambleOn(kicker, "BUILD · SHIP · CARE"));

        scope.querySelectorAll<HTMLElement>("[data-tilt]").forEach((el) => offs.push(tiltOn(el)));

        const rail = scope.querySelector<HTMLElement>("[data-rail]");
        if (rail) {
          const panels = gsap.utils.toArray<HTMLElement>("[data-rail-panel]", rail);
          const labels = gsap.utils.toArray<HTMLElement>(".rail-label", rail);
          // panels scroll, so they drive pinRailOn; the sticky labels mirror them
          offs.push(pinRailOn(rail, panels));
          const setActive = (i: number) => {
            labels.forEach((l, j) => l.classList.toggle("is-active", i === j));
          };
          panels.forEach((panel, i) => {
            ScrollTrigger.create({
              trigger: panel,
              start: "top center",
              end: "bottom center",
              onEnter: () => setActive(i),
              onEnterBack: () => setActive(i),
            });
          });
          setActive(0);

          const fill = rail.querySelector<HTMLElement>("[data-rail-fill]");
          if (fill) {
            gsap.fromTo(
              fill,
              { scaleY: 0 },
              {
                scaleY: 1,
                ease: "none",
                scrollTrigger: { trigger: rail, start: "top center", end: "bottom center", scrub: 0.4 },
              },
            );
          }
          offs.push(() => labels.forEach((l) => l.classList.remove("is-active")));
        }

        // compare slider demos itself once, then hands the handle back
        const compare = scope.querySelector<HTMLElement>("#difference .compare");
        if (compare) {
          const input = compare.querySelector<HTMLInputElement>('input[type="range"]');
          const label = compare.parentElement?.querySelector<HTMLElement>(".money");
          const split = { v: 46 };
          const apply = () => {
            const n = Math.round(split.v);
            compare.style.setProperty("--split", `${n}%`);
            if (input) input.value = String(n);
            if (label) label.textContent = `Drag the handle · ${n}% rebuilt`;
          };
          const demo = gsap.timeline({ paused: true, onUpdate: apply });
          demo.to(split, { v: 78, duration: 1.2, ease: "power2.inOut" });
          demo.to(split, { v: 46, duration: 1.2, ease: "power2.inOut" });
          ScrollTrigger.create({
            trigger: "#difference",
            start: "top 70%",
            once: true,
            onEnter: () => demo.play(),
          });
          const stop = () => demo.kill();
          compare.addEventListener("pointerdown", stop);
          input?.addEventListener("keydown", stop);
          offs.push(() => {
            compare.removeEventListener("pointerdown", stop);
            input?.removeEventListener("keydown", stop);
            demo.kill();
          });
        }
      }

      offs.push(revealIn(scope));

      // metric band counts up once it enters view
      scope.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
        const target = Number(el.dataset.count);
        if (!motionOK()) {
          el.textContent = target.toLocaleString("en-IN");
          return;
        }
        const o = { n: 0 };
        gsap.to(o, {
          n: target,
          duration: 1.4,
          ease: "power1.out",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
          onUpdate: () => (el.textContent = Math.round(o.n).toLocaleString("en-IN")),
        });
      });

      return () => offs.forEach((off) => off());
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      {/* ---------------------------------------------------------------- hero
          reflect.app composition: centred chip → headline → subcopy → two
          buttons → caption, then an eclipse portal rising behind a glass
          product window. One violet light source, near-black field. */}
      <section
        data-zone
        className="z-violet relative mx-auto max-w-6xl px-4 pb-10 pt-16 text-center md:px-6 md:pt-24"
      >
        <div className="mx-auto max-w-3xl">
          <div className="glass-chip mx-auto inline-flex items-center gap-2 px-4 py-1.5 text-xs font-medium text-lilac">
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9z" />
            </svg>
            <span data-scramble>BUILD · SHIP · CARE</span>
          </div>
          <h1 className="hero-title mt-7">
            {HERO_LINES.map((l, i) => (
              <span className="reveal-line" key={i}>
                <span>{l}</span>
              </span>
            ))}
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-muted">
            For clinics, coaching institutes and local services across India. Live in thirty days,
            from ₹9,999 — fixed, itemised, in rupees.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <a
              href={INSTAGRAM_DM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-violet px-6 py-3 font-semibold text-white shadow-[0_16px_40px_-16px_rgba(124,92,255,.8)] transition-colors hover:bg-[#8d70ff]"
            >
              <IconInstagram className="h-5 w-5" /> Get a quote on Instagram
            </a>
            <a
              href="#quote"
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-6 py-3 font-semibold text-paper transition-colors hover:border-lilac/50 hover:bg-white/10"
            >
              Build your own price <IconArrow className="h-4 w-4" />
            </a>
          </div>
          <p className="mt-6 text-sm text-muted">
            Curious how it looks on a phone?{" "}
            <a href="#proof" className="text-paper underline decoration-violet underline-offset-4">
              Scroll to the live test
            </a>
            .
          </p>
        </div>

        {/* the eclipse portal + the glass product window in front of it */}
        <div className="relative mx-auto mt-14 max-w-4xl">
          <div className="portal" aria-hidden="true">
            <span className="portal-ring portal-ring-2" />
            <span className="portal-ring portal-ring-1" />
            <span className="portal-flare" />
            <span className="portal-disc" />
          </div>
          <div className="relative mx-auto max-w-3xl pt-44 md:pt-60">
            <div className="glass glass-strong overflow-hidden p-2 shadow-[0_50px_140px_-50px_rgba(124,92,255,.55)]">
              <ArtFrame
                caption="Service business, studio build: enquiry form on the first screen, prices in the open"
                variant={0}
              />
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------- metric band
          reflect reads as hairlines, not cards: four numbers on one rule. */}
      <section
        data-zone
        aria-label="What the studio commits to"
        className="z-violet relative border-y border-white/10"
      >
        <div className="mx-auto grid max-w-5xl grid-cols-2 px-4 py-12 md:grid-cols-4 md:px-6">
          {[
            ["30", "days to a live pilot site", "", ""],
            ["9999", "rupees to start, fixed", "₹", ""],
            ["100", "your domain & hosting", "", "%"],
            ["1", "working day reply, promised", "", ""],
          ].map(([count, label, prefix, suffix]) => (
            <div data-reveal key={label} className="px-4 py-4 text-center">
              <p className="money font-display text-4xl text-paper md:text-5xl">
                {prefix}
                <span data-count={count}>0</span>
                {suffix}
              </p>
              <p className="mt-2 text-sm text-muted">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* --------------------------------------------------------- the ladder
          the price menu that used to sit beside the hero, now a quiet centred
          panel of hairline rows — every rupee itemised before work starts. */}
      <section className="mx-auto max-w-3xl px-4 py-20 md:px-6">
        <div data-reveal className="text-center">
          <p className="kicker">The ladder</p>
          <h2 className="mt-3">Fixed prices, in rupees, before you ask.</h2>
        </div>
        <div data-tilt className="glass glass-strong card-lift relative mt-10 overflow-hidden p-7">
          <span className="specular" />
          <span className="ladder-sweep" aria-hidden />
          <ul className="text-[15px]">
            {[
              ["Pilot site — 3 pages", "₹9,999"],
              ["Studio site — 6 pages", "₹24,999"],
              ["Premium site — 12 pages", "₹49,999"],
              ["WordPress rescue", "₹7,999"],
              ["Care plan — monthly", "₹1,999/mo"],
            ].map(([k, v]) => (
              <li key={k} className="flex justify-between gap-4 border-b border-white/10 py-3.5 last:border-0">
                <span className="text-muted">{k}</span>
                <span className="money font-semibold text-lilac">{v}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 border-t border-white/10 pt-4 text-sm text-muted">
            UPI or bank transfer. Half up front, half before go-live. No line you discover later.
          </p>
        </div>
      </section>

      {/* ----------------------------------------------------------- the proof */}
      <section id="proof" className="scroll-mt-24 border-y border-white/10 px-4 py-20 md:px-6">
        <div className="mx-auto max-w-6xl">
          <PhonePreview />
        </div>
      </section>

      {/* ------------------------------------------------------ quote builder */}
      <section id="quote" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 md:px-6">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="kicker">Your number, your maths</p>
            <h2 className="mt-3">Build the quote here. No call needed to hear a price.</h2>
          </div>
          <p className="measure max-w-sm text-sm text-muted">
            Most studios will not name a number until they have you on the phone. Ours is a menu,
            and the menu is the whole business model.
          </p>
        </div>
        <QuoteBuilder />
      </section>

      {/* ------------------------------------------------------ process rail */}
      <section
        id="how"
        data-zone
        className="z-violet mx-auto max-w-6xl scroll-mt-24 px-4 py-20 md:px-6"
      >
        <p className="kicker">How the work moves</p>
        <h2 className="mt-3">
          Five steps, and only <em>three</em> of them need you.
        </h2>

        <ApprovalGate />

        <div data-rail className="rail mt-12 grid gap-10 md:grid-cols-[0.75fr_1.25fr] md:gap-16">
          <div className="relative self-start md:sticky md:top-28">
            <span className="rail-progress" aria-hidden>
              <span data-rail-fill className="rail-progress-fill" />
            </span>
            <ol className="space-y-4">
              {STEPS.map((s) => (
                <li key={s.n} className="rail-label">
                  <p className="money font-display text-sm text-lilac">{s.n}</p>
                  <h3 className="mt-1 text-paper">{s.t}</h3>
                  <p className="mt-1.5 text-xs uppercase tracking-[0.14em] text-muted">{s.who}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="space-y-6">
            {STEPS.map((s) => (
              <article key={s.n} data-rail-panel className="rail-step glass card-lift p-6">
                <div className="flex items-center justify-between gap-4">
                  <p className="money text-sm text-lilac">{s.n}</p>
                  <span className="glass-chip px-3 py-1 text-xs text-paper">{s.who}</span>
                </div>
                <h3 className="mt-2 text-paper">{s.t}</h3>
                <p className="mt-3 text-[15px] text-muted">{s.d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------------------- the difference, draggable */}
      <section
        id="difference"
        data-zone
        className="z-violet mx-auto max-w-6xl scroll-mt-24 px-4 py-20 md:px-6"
      >
        <div className="grid items-center gap-10 md:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="kicker">Drag it</p>
            <h2 className="mt-3">This is the difference we sell, and you can move it yourself.</h2>
            <p className="measure mt-4 text-[15px] text-muted">
              On the left, what a template hands you: a centred headline, three identical cards, a
              gradient nobody asked for. On the right, the same business rebuilt around one job —
              getting a customer to call.
            </p>
            <p className="mt-4 text-xs text-muted">
              Drawn wireframes, not screenshots. We have no client site to photograph yet, and a
              borrowed one would be a lie.
            </p>
          </div>
          <div data-reveal>
            <CompareSlider />
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------- work */}
      <section className="mx-auto max-w-6xl px-4 py-20 md:px-6">
        <div className="flex items-end justify-between gap-4">
          <h2 data-reveal>The kind of build</h2>
          <Link to="/work/" className="inline-flex items-center gap-1 font-semibold text-violet hover:underline" data-reveal>
            See the approach <IconArrow className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div data-reveal>
            <ArtFrame caption="Service business, studio build: enquiry form on the first screen, prices in the open" variant={0} />
          </div>
          <div data-reveal>
            <ArtFrame caption="WordPress rescue: a broken theme replaced by a fast page that still edits like a document" variant={2} />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ hiring */}
      <section className="border-y border-white/10 px-4 py-20 md:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div data-reveal className="measure">
            <p className="kicker">We are hiring</p>
            <h2 className="mt-3">Our first human employees. You would be person number one.</h2>
            {jobCount !== null && (
              <p className="mt-4 flex items-center gap-2 text-[15px] font-semibold text-lilac">
                <span className="live-dot" aria-hidden />
                {jobCount} roles open — read from our hiring board
              </p>
            )}
            <p className="mt-4 text-[15px] text-muted">
              {jobCount === null && "Four roles are open now — "}
              React developer, WordPress developer, client success, reels editor. Remote, anywhere
              in India, salary bands written on the page instead of asked for in a call.
            </p>
            <Link
              to="/careers/"
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 font-semibold text-paper hover:border-lilac hover:text-lilac"
            >
              Open roles <IconArrow className="h-4 w-4" />
            </Link>
          </div>
          <div data-reveal className="glass glass-strong max-w-sm p-6">
            <p className="text-[15px]">
              The site you are reading was built by the studio before the humans joined. Hiring is
              how it stops being a claim.
            </p>
            <p className="mt-4 text-xs text-muted">Applications land in a real inbox and get a reply.</p>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ what we don't
          reflect's hairline feature list: icon + bold title + grey body, rows
          divided by a single rule, no cards. */}
      <section className="mx-auto max-w-5xl px-4 py-20 md:px-6">
        <div className="text-center">
          <p className="kicker">Straight talking</p>
          <h2 className="mt-3">What we do not do.</h2>
        </div>
        <ul className="mt-12 border-t border-white/10">
          {NOT_DOING.map(([title, body]) => (
            <li
              key={title}
              data-reveal
              className="grid gap-3 border-b border-white/10 py-7 md:grid-cols-[auto_1fr_1.5fr] md:items-baseline md:gap-8"
            >
              <IconCheck className="h-5 w-5 text-lilac" />
              <h3 className="text-paper">{title}</h3>
              <p className="text-[15px] text-muted">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* ------------------------------------------------------------- close */}
      <section className="px-4 pb-24 md:px-6">
        <div className="glass glass-strong mx-auto flex max-w-3xl flex-col items-center gap-6 p-8 text-center md:p-12">
          <div>
            <h2>Start with one question.</h2>
            <p className="mx-auto mt-3 max-w-xl text-[15px] text-muted">
              Tell us what your business does and what you want the website to do about it. We reply
              inside a working day, and we will tell you if the answer is "not yet".
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href={INSTAGRAM_DM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-violet px-6 py-3 font-semibold text-white hover:bg-[#8d70ff]"
            >
              <IconInstagram className="h-5 w-5" /> DM us on Instagram
            </a>
            <Link
              to="/contact/"
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-6 py-3 font-semibold text-paper transition-colors hover:border-lilac/50 hover:bg-white/10"
            >
              Use the form
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}