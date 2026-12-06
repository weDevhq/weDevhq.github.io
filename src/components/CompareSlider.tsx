import { useState } from "react";

// Two wireframes, drawn here rather than photographed: we have no client sites to
// show yet, and a fake screenshot would be worse than an honest diagram. The left
// half is what a template hands you; the right half is what we build.

const GREY = "rgba(255,255,255,0.13)";

function Before() {
  return (
    <svg viewBox="0 0 320 200" className="h-full w-full" role="img" aria-label="Template wireframe: centred headline, three equal cards, purple gradient button">
      <defs>
        <linearGradient id="pb-grad" x1="0" x2="1">
          <stop offset="0" stopColor="#6366F1" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill="#0C1019" />
      <rect x="20" y="16" width="46" height="8" rx="2" fill={GREY} />
      <rect x="200" y="16" width="100" height="8" rx="2" fill={GREY} />
      <text x="160" y="60" textAnchor="middle" fill="#8B5CF6" fontFamily="sans-serif" fontSize="13" fontWeight="700">
        Welcome to Our Website
      </text>
      <text x="160" y="78" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontFamily="sans-serif" fontSize="7">
        We are a team of passionate people providing seamless solutions
      </text>
      <rect x="112" y="90" width="96" height="18" rx="9" fill="url(#pb-grad)" />
      {[36, 132, 228].map((x) => (
        <g key={x}>
          <rect x={x} y="126" width="56" height="52" rx="4" fill={GREY} />
          <circle cx={x + 28} cy="140" r="6" fill="rgba(139,92,246,0.6)" />
          <rect x={x + 12} y="152" width="32" height="4" rx="2" fill={GREY} />
          <rect x={x + 8} y="162" width="40" height="4" rx="2" fill={GREY} />
        </g>
      ))}
    </svg>
  );
}

function After() {
  return (
    <svg viewBox="0 0 320 200" className="h-full w-full" role="img" aria-label="Rebuilt wireframe: left-aligned headline, price panel, enquiry form, service list">
      <defs>
        <radialGradient id="af-lilac" cx="0.2" cy="0.2" r="0.8">
          <stop offset="0" stopColor="#A493FF" stopOpacity="0.5" />
          <stop offset="1" stopColor="#A493FF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="af-violet" cx="0.85" cy="0.8" r="0.7">
          <stop offset="0" stopColor="#7C5CFF" stopOpacity="0.45" />
          <stop offset="1" stopColor="#7C5CFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="320" height="200" fill="#030014" />
      <rect width="320" height="200" fill="url(#af-lilac)" />
      <rect width="320" height="200" fill="url(#af-violet)" />
      <rect x="20" y="16" width="52" height="8" rx="2" fill="rgba(255,255,255,0.28)" />
      <rect x="240" y="14" width="60" height="12" rx="6" fill="#7C5CFF" fillOpacity="0.85" />
      <rect x="20" y="48" width="150" height="13" rx="3" fill="rgba(215,239,255,0.9)" />
      <rect x="20" y="66" width="112" height="13" rx="3" fill="rgba(215,239,255,0.55)" />
      <rect x="20" y="90" width="128" height="5" rx="2" fill="rgba(255,255,255,0.25)" />
      <rect x="20" y="100" width="104" height="5" rx="2" fill="rgba(255,255,255,0.25)" />
      <rect x="20" y="118" width="74" height="18" rx="9" fill="#A493FF" fillOpacity="0.9" />
      {/* price panel */}
      <rect x="188" y="42" width="112" height="66" rx="10" fill="rgba(255,255,255,0.09)" stroke="rgba(255,255,255,0.24)" />
      <rect x="200" y="54" width="42" height="6" rx="3" fill="#A493FF" fillOpacity="0.8" />
      <text x="200" y="80" fill="#7C5CFF" fontFamily="serif" fontSize="17" fontWeight="700">
        ₹24,999
      </text>
      <rect x="200" y="90" width="88" height="4" rx="2" fill="rgba(255,255,255,0.3)" />
      {/* enquiry form */}
      <rect x="20" y="150" width="126" height="36" rx="8" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)" />
      <rect x="30" y="158" width="106" height="7" rx="3" fill="rgba(255,255,255,0.2)" />
      <rect x="30" y="171" width="48" height="9" rx="4" fill="#7C5CFF" fillOpacity="0.8" />
      {/* service list */}
      <rect x="160" y="150" width="140" height="36" rx="8" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.18)" />
      {[0, 1, 2].map((r) => (
        <g key={r}>
          <circle cx="172" cy={161 + r * 10} r="2" fill="#A493FF" />
          <rect x="180" y={159 + r * 10} width={96 - r * 22} height="4" rx="2" fill="rgba(255,255,255,0.32)" />
        </g>
      ))}
    </svg>
  );
}

export function CompareSlider() {
  const [split, setSplit] = useState(46);

  return (
    <div>
      <div className="compare glass overflow-hidden" style={{ ["--split" as string]: `${split}%` }}>
        <div className="relative aspect-[16/10] w-full">
          <div className="absolute inset-0">
            <Before />
          </div>
          <div className="compare-after">
            <After />
          </div>
          <div className="compare-handle">
            <span className="glass-chip absolute -left-5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-sm font-semibold text-violet">
              ⇄
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={split}
            onChange={(e) => setSplit(Number(e.target.value))}
            aria-label="Reveal the rebuilt design"
            aria-valuetext={`${split}% rebuilt`}
          />
        </div>
      </div>
      <div className="mt-3 flex justify-between text-xs text-muted">
        <span>← A template, as it ships</span>
        <span className="money">Drag the handle · {split}% rebuilt</span>
        <span>What we build →</span>
      </div>
    </div>
  );
}
