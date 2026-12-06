import { useRef } from "react";
import { Link } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import { useSEO } from "../lib/seo";
import { revealIn } from "../lib/motion";
import { PageHero } from "../components/PageHero";
import { ArtFrame } from "../components/ArtFrame";
import { IconArrow } from "../components/icons";

const TRUTHS: [string, string][] = [
  [
    "The team is genuinely AI-heavy.",
    "Design, code, first-draft copy and testing are done mostly by AI agents working from an industry-standard playbook. That is how a shop with three people in the room charges ₹24,999 for work a big studio quotes at five times that: the setup is cheap to run, not the effort.",
  ],
  [
    "One human signs off on everything.",
    "Anurag — founder and final reviewer. Every design, every line of code and every message that reaches you passes in front of him first. The agents build; a person takes responsibility.",
  ],
  [
    "We do not count clients.",
    'No "100+ happy clients", no borrowed logo wall, no invented review count. A new studio should look new. The first customer gets the ₹9,999 pilot route precisely so the risk sits on both sides of the table.',
  ],
];

export function About() {
  useSEO(
    "About — weDev Studio",
    "Who we are: an AI-agent studio team, one human approver, an industry playbook, and published prices. Nothing here is hidden.",
  );
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => revealIn(root.current!), { scope: root });

  return (
    <div ref={root} className="mx-auto max-w-4xl px-4 site-pad md:px-6">
      <PageHero
        kicker="About"
        lines={["Built by agents,", <><em>approved</em> by a person.</>]}
        sub={<>
          weDev Studio is a small, deliberately unsecretive team — based in Pune and Indore, working
          with businesses across India. Two things we say plainly, without dressing them up:
        </>}
      />

      <div className="mt-8 space-y-5">
        {TRUTHS.map(([head, body]) => (
          <p key={head} data-reveal className="glass card-lift measure max-w-none p-6 text-[15px]">
            <span className="font-display text-lg font-semibold text-paper">{head}</span>
            <span className="mt-2 block text-muted">{body}</span>
          </p>
        ))}
      </div>

      <div className="mt-10" data-reveal>
        <ArtFrame caption="What a Studio Site looks like — Ascend Academy, a coaching practice build we made to show the craft. Not a client site." variant={1} />
      </div>

      <section data-zone className="z-violet glass mt-12 p-6" data-reveal>
        <h2 className="font-display text-xl text-paper">What that means for you</h2>
        <ul className="mt-4 space-y-2 text-[15px] text-muted">
          <li className="glass-edge pl-4">
            Lower rate, same craft — because the setup is efficient, not because the work is cheap.
          </li>
          <li className="glass-edge pl-4">
            One name is accountable — the Instagram DM reaches a person, not a ticket queue.
          </li>
          <li className="glass-edge pl-4">
            The team is being built in public —{" "}
            <Link to="/careers/" className="text-violet underline">
              every open role is listed live
            </Link>
            , with the pay band on the page.
          </li>
        </ul>
      </section>

      <p className="mt-10" data-reveal>
        <Link
          to="/contact/"
          className="inline-flex items-center gap-2 rounded-lg bg-violet px-6 py-3 font-semibold text-white shadow-[0_16px_40px_-16px_rgba(124,92,255,.8)] transition-colors hover:bg-[#8d70ff]"
        >
          Start a conversation <IconArrow className="h-4 w-4" />
        </Link>
      </p>
    </div>
  );
}
