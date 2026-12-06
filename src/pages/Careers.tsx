import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useGSAP } from "@gsap/react";
import { fetchJobs, type Job, APIError } from "../lib/api";
import { useSEO } from "../lib/seo";
import { motionOK, revealIn, tiltOn } from "../lib/motion";
import { PageHero } from "../components/PageHero";
import { IconAlert, IconArrow, IconBriefcase, IconPin } from "../components/icons";

export function Careers() {
  useSEO(
    "Careers — weDev Studio",
    "Real hiring, real salary bands: React developer, WordPress developer, client success, reels editor. Remote across India, ₹12,000-45,000 per month.",
  );
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    fetchJobs()
      .then((j) => alive && setJobs(j))
      .catch((e: unknown) => {
        if (!alive) return;
        setError(e instanceof APIError ? e.message : "The job list could not be loaded. Please try again.");
      });
    return () => {
      alive = false;
    };
  }, []);

  useGSAP(
    () => {
      const offs: (() => void)[] = [];
      if (motionOK()) {
        root.current!
          .querySelectorAll<HTMLElement>("[data-tilt]")
          .forEach((el) => offs.push(tiltOn(el)));
      }
      offs.push(revealIn(root.current!));
      return () => offs.forEach((off) => off());
    },
    { scope: root, dependencies: [jobs] },
  );

  const count = error ? null : jobs === null ? "…" : jobs.length;

  return (
    <div ref={root} className="mx-auto max-w-4xl px-4 site-pad md:px-6">
      <section data-zone className="z-violet">
        <PageHero
          kicker="Careers"
          h1ClassName="text-[clamp(2.2rem,4.6vw,3.6rem)]"
          lines={[
            <span key="count" className="inline-flex items-center gap-4">
              {!error && <span className="h-3.5 w-3.5 shrink-0 animate-pulse rounded-full bg-lilac" aria-hidden />}
              {count === null ? "Roles open" : <>{count} roles <em>open</em></>}
            </span>,
            "read from our hiring board.",
          ]}
          sub={<>
            An AI-agent studio team does the building; the work now needs human hands. Every role
            carries its salary band on the page. Applications reach one person's Instagram DM,
            and one person reads every one.
          </>}
        >
          <ul className="flex flex-wrap gap-2">
            {[
              "Remote, anywhere in India",
              "Band on the page, not in a call",
              "Anurag reads every application",
              "First hire picks the tooling with us",
            ].map((f) => (
              <li key={f} className="glass-chip px-3.5 py-1.5 text-sm text-paper">
                {f}
              </li>
            ))}
          </ul>
        </PageHero>
      </section>

      <section data-zone className="z-violet mt-10">
        {error ? (
          <div role="alert" className="glass flex gap-3 border-violet/45 p-5">
            <IconAlert className="mt-0.5 h-5 w-5 shrink-0 text-violet" />
            <div>
              <p className="font-medium text-paper">The live job list is not loading.</p>
              <p className="mt-1 text-[15px] text-muted">{error}</p>
              <p className="mt-1 text-[15px] text-muted">
                We will not show you a decorative list of jobs that do not exist. This page reads the
                studio's hiring list. If it fails here, refresh in a minute.
              </p>
            </div>
          </div>
        ) : jobs === null ? (
          <div aria-busy="true" className="space-y-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="glass h-32 animate-pulse" />
            ))}
            <p className="text-sm text-muted">Loading open roles…</p>
          </div>
        ) : jobs.length === 0 ? (
          <p className="glass p-5 text-[15px] text-muted">
            No role is open at this moment. Need a website in the meantime?{" "}
            <Link to="/contact/" className="text-violet underline">
              Talk to us
            </Link>{" "}
            — anything that opens appears here first.
          </p>
        ) : (
          <>
            <p className="mb-4 flex items-center gap-2 text-sm text-lilac">
              <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-lilac" aria-hidden />
              Updated live · applications reviewed by Anurag, reply within 3 working days
            </p>
            <ul className="space-y-4">
              {jobs.map((j) => (
                <li key={j.slug} data-reveal>
                  <Link
                    to={`/careers/${j.slug}/`}
                    data-tilt
                    className="glass glass-edge card-lift relative block overflow-hidden p-6"
                  >
                    <span className="specular" />
                    <div className="flex flex-wrap items-baseline justify-between gap-2 pl-4">
                      <h2 className="font-display text-xl font-semibold text-paper">{j.title}</h2>
                      <p className="money font-medium text-violet">{j.salary_band}</p>
                    </div>
                    <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 pl-4 text-sm text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <IconBriefcase className="h-4 w-4" /> {j.type}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <IconPin className="h-4 w-4" /> {j.location}
                      </span>
                      <span>{j.team}</span>
                    </p>
                    <p className="mt-3 line-clamp-2 max-w-none pl-4 text-[15px] text-paper/80">
                      {j.about}
                    </p>
                    <p className="mt-4 inline-flex items-center gap-1.5 pl-4 text-sm font-semibold text-lilac">
                      Apply for this role <IconArrow className="h-4 w-4" />
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}