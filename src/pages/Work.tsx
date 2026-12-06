import { useRef } from "react";
import { Link } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import { useSEO } from "../lib/seo";
import { revealIn } from "../lib/motion";
import { PageHero } from "../components/PageHero";
import { ArtFrame } from "../components/ArtFrame";
import { INSTAGRAM_DM_URL } from "../components/Layout";
import { IconArrow } from "../components/icons";

const SAMPLES = [
  { v: 0 as const, cap: "SmileCare Dental — clinic practice build: the check-up offer, the consultation price and the booking button all sit on the first screen." },
  { v: 1 as const, cap: "Ascend Academy — coaching practice build: batch seats, monthly fees, a results row and one clear enquiry action." },
  { v: 2 as const, cap: "WordPress rescue drill — the same slow test site measured before and after a theme rebuild. Our own install, not a client audit." },
];

export function Work() {
  useSEO(
    "Work — weDev Studio",
    "Sample builds and practice projects. We are a new studio — no fake client logos here, only work we actually made.",
  );
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => revealIn(root.current!), { scope: root });

  return (
    <div ref={root} className="mx-auto max-w-6xl px-4 site-pad md:px-6">
      <PageHero
        kicker="Work"
        lines={["The work first,", <>the talk <em>later</em>.</>]}
        sub={<>
          Straight answer: we are a new studio. What is below are practice builds — made for real
          business types, but not live client sites yet. We have no client screenshots to show, and we
          are not going to fake client logos or testimonials to fill the gap. If you would rather see
          it on your own business, run a small pilot at ₹9,999 and carry the risk a piece at a time.
        </>}
      />

      <div data-zone className="z-violet mt-12 grid gap-6 md:grid-cols-2">
        {SAMPLES.map((s) => (
          <div key={s.cap} data-reveal>
            <ArtFrame caption={s.cap} variant={s.v} />
          </div>
        ))}
        <div data-reveal className="glass flex flex-col justify-center rounded-xl p-7 md:p-8">
          <h2 className="font-display text-2xl font-semibold text-paper">The fourth frame is yours.</h2>
          <p className="mt-3 text-[15px] text-muted">
            These drills show the craft, not a client list. Put your own name, prices and photos in a
            frame like this — the ₹9,999 pilot is the low-risk way in, and the amount carries over if
            you upgrade to a Studio Site.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={INSTAGRAM_DM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-violet px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#8d70ff]"
            >
              Start the pilot <IconArrow className="h-4 w-4" />
            </a>
            <Link to="/services/" className="inline-flex items-center gap-2 px-2 py-2.5 text-sm font-medium text-violet hover:underline">
              See the prices <IconArrow className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      <section data-zone className="z-violet mt-16 glass p-6 md:p-8" data-reveal>
        <h2 className="text-xl font-semibold text-paper">What we check in every build</h2>
        <ul className="mt-4 grid gap-3 text-[15px] text-muted md:grid-cols-2">
          <li>Tested at 375px first — over 80% of visitors in India arrive on a phone.</li>
          <li>Lighthouse mobile 90+, page load under 2.5s. A slow site is a lost customer.</li>
          <li>One look should say what to do next — DM us, or use the form.</li>
          <li>It has to run on a keyboard alone. Accessibility is a requirement, not decoration.</li>
        </ul>
        <div className="mt-6 flex flex-wrap gap-4">
          <a href={INSTAGRAM_DM_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded bg-violet px-5 py-2.5 font-semibold text-white hover:bg-[#8d70ff]">
            Want a demo built on your business? Tell us <IconArrow className="h-4 w-4" />
          </a>
          <Link to="/services/" className="inline-flex items-center gap-2 px-3 py-2.5 font-medium text-violet hover:underline">
            Prices <IconArrow className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}