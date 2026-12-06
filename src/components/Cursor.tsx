import { useEffect, useRef } from "react";
import gsap from "gsap";
import { motionOK } from "../lib/motion";

// Desktop-only pointer: a dot that tracks exactly and a ring that trails it,
// opening up over anything clickable. Hidden on touch and on reduced motion.
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Inside the phone-frame preview the page draws its own cursor; the host
    // page keeps the only visible one.
    if (window.self !== window.top) return;
    if (!motionOK() || !window.matchMedia("(pointer: fine)").matches) return;
    const d = dot.current!;
    const r = ring.current!;
    const dx = gsap.quickTo(d, "x", { duration: 0.12, ease: "power2.out" });
    const dy = gsap.quickTo(d, "y", { duration: 0.12, ease: "power2.out" });
    const rx = gsap.quickTo(r, "x", { duration: 0.45, ease: "power3.out" });
    const ry = gsap.quickTo(r, "y", { duration: 0.45, ease: "power3.out" });

    let shown = false;
    let fade: gsap.core.Tween | undefined;
    const onMove = (e: MouseEvent) => {
      // stay invisible until the first move — a pair parked at 0,0 shows up
      // in every screenshot taken before the pointer enters
      if (!shown) {
        shown = true;
        fade = gsap.to([d, r], { opacity: 1, duration: 0.25, ease: "power1.out" });
      }
      // gsap writes `transform` outright, so centring happens here rather than
      // with a translate utility that it would overwrite.
      dx(e.clientX - 3.5);
      dy(e.clientY - 3.5);
      rx(e.clientX - r.offsetWidth / 2);
      ry(e.clientY - r.offsetHeight / 2);
    };
    const onOver = (e: MouseEvent) => {
      const t = e.target as Element | null;
      r.classList.toggle("is-magnet", !!t?.closest("a,button,[role='slider']"));
    };

    document.documentElement.classList.add("cursor-host");
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    return () => {
      document.documentElement.classList.remove("cursor-host");
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      fade?.kill();
      [dx, dy, rx, ry].forEach((q) => q.tween.kill());
      gsap.set([d, r], { clearProps: "all" });
    };
  }, []);

  return (
    <>
      <div ref={dot} className="cursor-dot -translate-x-1/2 -translate-y-1/2" aria-hidden />
      <div ref={ring} className="cursor-ring -translate-x-1/2 -translate-y-1/2" aria-hidden />
    </>
  );
}
