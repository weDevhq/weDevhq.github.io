import { useEffect, useRef, useState } from "react";

// The claim "mobile-first, works on a weak connection" is cheap to write and
// expensive to prove. This proves it in the visitor's own browser: the real site
// loaded into a 375px viewport, timed on their machine and network.
export function PhonePreview() {
  const [ms, setMs] = useState<number | null>(null);
  const [run, setRun] = useState(0);
  const started = useRef(performance.now());

  useEffect(() => {
    started.current = performance.now();
    setMs(null);
  }, [run]);

  const onLoad = () => setMs(Math.round(performance.now() - started.current));

  const verdict =
    ms === null ? null : ms < 2000 ? { label: "Fast", tone: "text-lilac" } : ms < 3500 ? { label: "Workable", tone: "text-violet" } : { label: "We would fix this", tone: "text-danger" };

  return (
    <div className="flex flex-col items-center gap-6 md:flex-row md:items-start md:gap-10">
      {/* the frame is a demo for desktop readers; a phone visitor is already looking
          at the real thing, so the bezel would only hide the proof */}
      <div className="phone hidden shrink-0 md:block" aria-hidden>
        <div className="phone-screen">
          <iframe
            key={run}
            src="/"
            title="weDev Studio loaded inside a 375 pixel phone viewport"
            onLoad={onLoad}
            className="h-full w-full border-0"
            loading="eager"
          />
        </div>
      </div>

      <div className="max-w-md">
        <p className="kicker">Live check</p>
        <h2 className="mt-3">Eight out of ten of your customers arrive on a phone.</h2>
        <p className="mt-4 text-[15px] text-muted">
          This is our own site running inside a 375 pixel viewport, loaded again just now in
          {" "}
          <strong className="text-paper">your</strong> browser, on your connection. No lab score, no
          screenshot — a number you can watch change.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <p className="money font-display text-5xl text-paper" aria-live="polite">
            {ms === null ? "—" : `${ms} ms`}
          </p>
          {verdict && <p className={`text-sm font-semibold uppercase tracking-wider ${verdict.tone}`}>{verdict.label}</p>}
          <button
            type="button"
            onClick={() => setRun((r) => r + 1)}
            className="glass-chip px-4 py-2 text-sm font-semibold text-paper hover:border-violet hover:text-violet"
          >
            Run it again
          </button>
        </div>
        <p className="mt-4 text-xs text-muted">
          On a phone already: you are reading the same page at the same speed, with no frame around it.
        </p>
      </div>
    </div>
  );
}
