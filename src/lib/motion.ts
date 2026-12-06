// Motion helpers shared by pages (DESIGN-GLASS.md §5).
// Every helper is a no-op when the visitor asked for reduced motion, and each
// returns an "off" function so useGSAP cleanup can remove listeners it added.

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function motionOK(): boolean {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const finePointer = () => window.matchMedia("(pointer: fine)").matches;

// scroll reveal — every [data-reveal] inside scope rises 32px once. No blur:
// it repaints every backdrop-filter card above it on each frame.
export function revealIn(scope: HTMLElement): () => void {
  const els = gsap.utils.toArray<HTMLElement>("[data-reveal]", scope);
  if (!motionOK()) {
    gsap.set(els, { opacity: 1, y: 0, clearProps: "filter" });
    return () => {};
  }
  const triggers: ScrollTrigger[] = [];
  els.forEach((el) => {
    const tween = gsap.fromTo(
      el,
      { y: 32, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.7,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      },
    );
    triggers.push(tween.scrollTrigger!);
  });
  // a trigger that never fires (full-page capture, instant scroll) must not
  // leave blank regions: force-show anything still hidden after 1.5s
  const failsafe = window.setTimeout(() => {
    els.forEach((el, i) => {
      if (gsap.getProperty(el, "opacity") !== 1) {
        triggers[i].kill();
        gsap.set(el, { opacity: 1, y: 0, clearProps: "filter" });
      }
    });
  }, 1500);
  return () => {
    window.clearTimeout(failsafe);
    triggers.forEach((t) => t.kill());
  };
}

// glass tilt + the specular streak that tracks the pointer
export function tiltOn(el: HTMLElement): () => void {
  if (!motionOK() || !finePointer()) return () => {};
  const onMove = (e: MouseEvent) => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
    el.style.setProperty("--my", `${(y + 0.5) * 100}%`);
    gsap.to(el, {
      rotationY: x * 6,
      rotationX: -y * 6,
      transformPerspective: 700,
      duration: 0.4,
      ease: "power2.out",
    });
  };
  const onLeave = () => {
    gsap.to(el, { rotationX: 0, rotationY: 0, duration: 0.6, ease: "power2.out" });
  };
  el.addEventListener("mousemove", onMove);
  el.addEventListener("mouseleave", onLeave);
  return () => {
    el.removeEventListener("mousemove", onMove);
    el.removeEventListener("mouseleave", onLeave);
  };
}

// scramble-decode: the kicker letters cycle through glyphs, then settle
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·/—";

export function scrambleOn(el: HTMLElement, word: string): () => void {
  if (!motionOK()) {
    el.textContent = word;
    return () => {};
  }
  let frame = 0;
  const total = word.length * 3 + 12;
  const id = window.setInterval(() => {
    frame += 1;
    const settled = Math.floor((frame / total) * word.length);
    let out = word.slice(0, settled);
    for (let i = settled; i < word.length; i++) {
      out += word[i] === " " ? " " : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    }
    el.textContent = out;
    if (frame >= total) {
      el.textContent = word;
      window.clearInterval(id);
    }
  }, 28);
  return () => window.clearInterval(id);
}

// magnetic pull: links and buttons lean toward the pointer
export function magneticOn(scope: HTMLElement, selector = "a,button"): () => void {
  if (!motionOK() || !finePointer()) return () => {};
  const offs: (() => void)[] = [];
  gsap.utils.toArray<HTMLElement>(selector, scope).forEach((el) => {
    const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.25);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
    };
    const onLeave = () => {
      xTo(0);
      yTo(0);
    };
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    offs.push(() => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      xTo.tween.kill();
      yTo.tween.kill();
    });
  });
  return () => offs.forEach((f) => f());
}

// velocity marquee: constant drift, plus a skew while the page is scrolling fast
export function marqueeOn(track: HTMLElement): () => void {
  if (!motionOK()) return () => {};
  const half = track.children[0] as HTMLElement;
  const loop = gsap.to(track, {
    x: () => -half.offsetWidth,
    duration: 26,
    ease: "none",
    repeat: -1,
  });
  const skew = gsap.quickTo(track, "skewY", { duration: 0.3, ease: "power3.out" });
  // velocity tracked here rather than via ScrollTrigger.getVelocity(), which is
  // an instance method and is not on the static type
  let last = window.scrollY;
  let velocity = 0;
  const onScroll = () => {
    const y = window.scrollY;
    velocity = y - last;
    last = y;
    skew(gsap.utils.clamp(-4, 4, velocity / 40));
  };
  const idle = window.setInterval(() => {
    if (Math.abs(velocity) < 5) skew(0);
    velocity = 0;
  }, 120);
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    loop.kill();
    window.removeEventListener("scroll", onScroll);
    window.clearInterval(idle);
  };
}

// pinned process rail: each step lights as its panel reaches the middle of the
// viewport. The dimming only exists once JS runs, so a no-script reader sees
// every step at full strength.
export function pinRailOn(rail: HTMLElement, steps: HTMLElement[]): () => void {
  if (!motionOK()) return () => {};
  rail.classList.add("is-live");
  steps[0]?.classList.add("is-active");
  steps.forEach((step) => {
    ScrollTrigger.create({
      trigger: step,
      start: "top center",
      end: "bottom center",
      onEnter: () => {
        steps.forEach((s) => s.classList.remove("is-active"));
        step.classList.add("is-active");
      },
    });
  });
  return () => {
    rail.classList.remove("is-live");
    steps.forEach((s) => s.classList.remove("is-active"));
  };
}
