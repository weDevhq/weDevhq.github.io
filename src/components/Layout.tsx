import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import gsap from "gsap";
import { Cursor } from "./Cursor";
import { IconInstagram, IconMenu, IconClose } from "./icons";
import { magneticOn, motionOK } from "../lib/motion";

// §4 contact channel — every message lands in one person's Instagram DM
export const INSTAGRAM_DM_URL = "https://ig.me/m/ky.reon_";
export const INSTAGRAM_HANDLE = "ky.reon_";

const NAV = [
  { to: "/services/", label: "Services" },
  { to: "/work/", label: "Work" },
  { to: "/careers/", label: "Careers" },
  { to: "/about/", label: "About" },
  { to: "/contact/", label: "Contact" },
];

// Holds the previous route's tree for 180ms so the old page can fade out before
// the new one reveals. React would otherwise swap the children instantly.
function useRouteFade(locationKey: string, children: ReactNode) {
  const [shown, setShown] = useState<{ key: string; node: ReactNode }>({ key: locationKey, node: children });
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (locationKey === shown.key) {
      // bail on an identical node or this effect re-triggers itself every render
      setShown((prev) => (prev.node === children ? prev : { key: locationKey, node: children }));
      return;
    }
    if (!motionOK()) {
      setShown({ key: locationKey, node: children });
      return;
    }
    const t = gsap.to(body.current!, {
      opacity: 0,
      y: -8,
      duration: 0.18,
      ease: "power1.in",
      onComplete: () => setShown({ key: locationKey, node: children }),
    });
    return () => {
      t.kill();
    };
  }, [locationKey, children, shown.key]);

  useLayoutEffect(() => {
    if (body.current && motionOK()) {
      gsap.fromTo(body.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" });
    }
    window.scrollTo(0, 0);
  }, [shown.key]);

  return { body, node: shown.node };
}

function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.current!.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    const read = () => {
      if (!raf) raf = requestAnimationFrame(onScroll);
    };
    onScroll();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return <div ref={bar} className="progress" aria-hidden />;
}

function Spotlight() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!motionOK() || !window.matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    let x = 0;
    let y = 0;
    const paint = () => {
      raf = 0;
      ref.current?.style.setProperty("--px", `${x}px`);
      ref.current?.style.setProperty("--py", `${y}px`);
    };
    const onMove = (e: MouseEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return <div ref={ref} className="spotlight" aria-hidden />;
}

export function Layout({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [barVisible, setBarVisible] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);
  const location = useLocation();
  const { body, node } = useRouteFade(location.pathname, children);

  useEffect(() => {
    const onScroll = () => {
      setCompact(window.scrollY > 40);
      setBarVisible(window.scrollY > 480);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (motionOK() && menu.current) {
      gsap.fromTo(menu.current, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.2, ease: "power2.out" });
    }
    menu.current?.querySelector("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      burger.current?.focus();
    };
  }, [menuOpen]);

  // nav links lean toward the pointer — desktop, motion allowed
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>("[data-nav]");
    if (!nav) return;
    return magneticOn(nav);
  }, []);

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `block rounded-full px-4 py-3 text-[15px] transition-colors md:px-3.5 md:py-1.5 md:text-sm ${
      isActive ? "bg-white/10 text-paper" : "text-muted hover:bg-white/5 hover:text-paper"
    }`;

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <div className="field" aria-hidden />
      <Spotlight />
      <div className="grain" aria-hidden />
      <Cursor />

      <header className={`sticky top-0 z-40 px-3 pt-3 transition-all duration-300 md:px-6 md:pt-4 ${compact ? "pt-2" : ""}`}>
        {/* reflect.app header: logo outside left, a compact centred glass pill,
            text link + violet button on the right. */}
        <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
          <Link to="/" className="font-display text-lg font-semibold tracking-tight text-paper md:text-xl">
            we<span className="text-violet">Dev</span> Studio
          </Link>

          <nav
            aria-label="Main"
            data-nav
            className="glass-bar relative hidden items-center rounded-full border border-white/12 px-2 py-1.5 md:flex"
          >
            <ul className="flex items-center gap-0.5">
              {NAV.filter((n) => n.to !== "/careers/").map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to} className={linkCls}>
                    {n.label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <ScrollProgress />
          </nav>

          <div className="hidden items-center justify-end gap-4 md:flex">
            <NavLink
              to="/careers/"
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${isActive ? "text-paper" : "text-muted hover:text-paper"}`
              }
            >
              Careers
            </NavLink>
            <a
              href={INSTAGRAM_DM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-violet px-4 py-2 text-sm font-semibold text-white shadow-[0_12px_30px_-12px_rgba(124,92,255,.9)] transition-colors hover:bg-[#8d70ff]"
            >
              <IconInstagram className="h-4 w-4" />
              Instagram
            </a>
          </div>

          <button
            ref={burger}
            type="button"
            className="glass-chip justify-self-end p-2 text-paper md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>
            {menuOpen ? <IconClose className="h-6 w-6" /> : <IconMenu className="h-6 w-6" />}
          </button>
        </div>
        {menuOpen && (
          <nav
            ref={menu}
            id="mobile-nav"
            aria-label="Main"
            className="glass-bar mx-auto mt-2 max-w-6xl rounded-3xl border border-white/16 py-2 md:hidden"
          >
            <ul>
              {NAV.map((n) => (
                <li key={n.to} onClick={() => setMenuOpen(false)}>
                  <NavLink to={n.to} className={linkCls}>
                    {n.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      <main ref={body} id="main" className="relative z-[2] pb-24 md:pb-0">
        {node}
      </main>

      <footer className="relative z-[2] mt-4 border-t border-white/10 px-4 py-12 md:px-6">
        <div className="glass mx-auto grid max-w-6xl gap-8 p-8 md:grid-cols-3">
          <div>
            <p className="font-display text-lg font-semibold text-paper">weDev Studio</p>
            <p className="mt-2 text-sm text-muted">
              An Indian studio team that builds websites which work. AI agents do the building; one
              human, Anurag, approves every line before anything goes live.
            </p>
          </div>
          <nav aria-label="Footer">
            <h2 className="text-sm font-semibold text-paper">Links</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {NAV.map((n) => (
                <li key={n.to}>
                  <NavLink to={n.to} className="text-muted hover:text-violet">
                    {n.label}
                  </NavLink>
                </li>
              ))}
              <li>
                <NavLink to="/privacy/" className="text-muted hover:text-violet">
                  Privacy
                </NavLink>
              </li>
            </ul>
          </nav>
          <div>
            <h2 className="text-sm font-semibold text-paper">Talk to us</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a
                  href={INSTAGRAM_DM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-muted hover:text-violet"
                >
                  <IconInstagram className="h-4 w-4" /> Instagram: @{INSTAGRAM_HANDLE}
                </a>
              </li>
            </ul>
            <p className="mt-4 text-xs text-muted">
              Pay by UPI or bank transfer. Half up front, half before go-live.
            </p>
          </div>
        </div>
        <p className="mt-6 text-center text-xs text-muted">
          © 2026 weDev Studio. Built in Pune and Indore, for the whole of India.
        </p>
      </footer>

      {/* sticky Instagram bar — mobile only (§6); stays out of the hero's way
          until the visitor has scrolled past it */}
      <div
        aria-hidden={!barVisible}
        className={`glass-bar fixed inset-x-0 bottom-0 z-40 border-t border-white/10 px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] transition-transform duration-300 md:hidden ${
          barVisible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <a
          href={INSTAGRAM_DM_URL}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={barVisible ? 0 : -1}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-violet py-3 text-base font-semibold text-white"
        >
          <IconInstagram className="h-5 w-5" />
          DM us on Instagram
        </a>
      </div>
    </>
  );
}
