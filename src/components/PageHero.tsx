// Shared entrance for inner pages: scramble kicker, line-mask h1, fading subhead.
// The first h1 line is never hidden — it paints immediately and carries the LCP.

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { motionOK, scrambleOn } from "../lib/motion";

export function PageHero({
  kicker,
  lines,
  sub,
  h1ClassName,
  children,
}: {
  kicker: string;
  lines: ReactNode[];
  sub?: ReactNode;
  h1ClassName?: string;
  children?: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!motionOK()) return;
      const scope = root.current!;
      const offs: Array<() => void> = [];
      const kick = scope.querySelector<HTMLElement>("[data-scramble]");
      if (kick) offs.push(scrambleOn(kick, kicker));
      const masked = gsap.utils.toArray<HTMLElement>(".reveal-line > span", scope);
      if (masked.length > 1) {
        gsap.from(masked.slice(1), { yPercent: 110, duration: 0.85, stagger: 0.09, ease: "power3.out" });
      }
      gsap.from(scope.querySelectorAll("[data-hero-fade]"), {
        opacity: 0,
        y: 16,
        duration: 0.7,
        delay: 0.3,
        stagger: 0.12,
        ease: "power2.out",
      });
      return () => offs.forEach((off) => off());
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <p className="kicker" data-scramble>{kicker}</p>
      <h1 className={`mt-3 ${h1ClassName ?? ""}`}>
        {lines.map((line, i) => (
          <span className="reveal-line" key={i}>
            <span>{line}</span>
          </span>
        ))}
      </h1>
      {sub && (
        <p data-hero-fade className="measure mt-4 text-lg text-paper/85">{sub}</p>
      )}
      {children && <div data-hero-fade className="mt-6">{children}</div>}
    </div>
  );
}