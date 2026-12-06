import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motionOK } from "../lib/motion";

gsap.registerPlugin(MotionPathPlugin, ScrollTrigger);

const SEATS = [
  { label: "Brief", x: 90, glow: "#A493FF" },
  { label: "Design", x: 270, glow: "#F4F0FF" },
  { label: "Code", x: 450, glow: "#7C5CFF" },
  { label: "QA", x: 630, glow: "#9BA1B5" },
];

const ROUTE = "M90 70 H630 C630 150 480 168 360 200";

export function ApprovalGate() {
  const root = useRef<HTMLElement>(null);
  const signature = useRef<SVGPathElement>(null);

  useGSAP(
    () => {
      if (!motionOK()) return;
      const scope = root.current!;

      gsap.from(scope.querySelectorAll("[data-gate-node]"), {
        opacity: 0,
        y: 18,
        duration: 0.7,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: scope, start: "top 80%", once: true },
      });

      gsap.from(scope.querySelectorAll("[data-gate-beam]"), {
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        scrollTrigger: { trigger: scope, start: "top 75%", once: true },
      });

      const sig = signature.current;
      if (sig) {
        const len = sig.getTotalLength();
        gsap.set(sig, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(sig, {
          strokeDashoffset: 0,
          duration: 1.6,
          ease: "power2.inOut",
          scrollTrigger: { trigger: scope, start: "top 60%", once: true },
        });
      }

      const packet = scope.querySelector("[data-gate-packet]");
      const route = scope.querySelector<SVGPathElement>("[data-gate-route]");
      if (packet && route) {
        gsap.to(packet, {
          motionPath: { path: route, align: route, alignOrigin: [0.5, 0.5] },
          duration: 4.5,
          repeat: -1,
          ease: "none",
          scrollTrigger: { trigger: scope, start: "top 90%", end: "bottom top", toggleActions: "play pause resume pause" },
        });
      }
    },
    { scope: root },
  );

  return (
    <figure ref={root} className="glass card-lift mt-10 p-6 md:p-8">
      <svg viewBox="0 0 720 320" className="h-auto w-full" role="img" aria-label="Pipeline diagram: Brief, Design, Code and QA agent nodes feed a single gate where Anurag approves and signs">
        <defs>
          <filter id="gate-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* beams: the agent chain, then every seat feeding the human gate */}
        <g data-gate-beam stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" fill="none">
          <path d="M150 70 H210" />
          <path d="M330 70 H390" />
          <path d="M510 70 H570" />
        </g>
        <g data-gate-beam stroke="rgba(124,92,255,0.35)" strokeWidth="1.5" fill="none">
          <path d="M90 98 C90 160 260 168 330 200" />
          <path d="M270 98 C270 150 320 170 350 200" />
          <path d="M450 98 C450 150 400 170 370 200" />
          <path d="M630 98 C630 160 460 168 390 200" />
        </g>

        <path data-gate-route d={ROUTE} fill="none" stroke="none" />

        {/* agent seats */}
        {SEATS.map((s) => (
          <g key={s.label} data-gate-node>
            <rect x={s.x - 60} y={42} width={120} height={56} rx={14} fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.25)" />
            <rect x={s.x - 60} y={42} width={120} height={56} rx={14} fill="none" stroke={s.glow} strokeOpacity={0.55} filter="url(#gate-glow)" />
            <text x={s.x} y={68} textAnchor="middle" fill="#F4F0FF" fontSize="17" fontWeight="600">{s.label}</text>
            <text x={s.x} y={86} textAnchor="middle" fill="rgba(155,161,181,0.7)" fontSize="10" letterSpacing="2">AGENT</text>
          </g>
        ))}

        {/* the human gate */}
        <g data-gate-node>
          <rect x={272} y={200} width={176} height={96} rx={16} fill="rgba(124,92,255,0.08)" stroke="rgba(124,92,255,0.6)" filter="url(#gate-glow)" />
          <text x={360} y={228} textAnchor="middle" fill="#F4F0FF" fontSize="17" fontWeight="600">Anurag approves</text>
          <text x={360} y={244} textAnchor="middle" fill="rgba(155,161,181,0.7)" fontSize="10" letterSpacing="2">HUMAN</text>
          <path
            ref={signature}
            d="M300 274 c8 -22 16 -34 22 -34 c4 0 2 14 -6 26 c10 -8 18 -12 24 -10 c6 2 2 10 10 8 c8 -2 12 -10 20 -8 c6 2 4 8 12 6 c10 -2 16 -12 26 -10 M296 282 c40 6 90 6 128 -2"
            fill="none"
            stroke="#F4F0FF"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>

        {/* the light packet — hidden entirely under reduced motion */}
        <circle data-gate-packet className="gate-packet" r={5} cx={90} cy={70} fill="#A493FF" filter="url(#gate-glow)" />
      </svg>
      <figcaption className="mt-4 text-center text-sm text-muted">
        How every build moves — agents do the work, one human signs it.
      </figcaption>
    </figure>
  );
}