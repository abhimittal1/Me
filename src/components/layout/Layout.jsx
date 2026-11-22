import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";
import ChatWidget from "../ui/ChatWidget";

export default function Layout() {
  const { pathname, hash } = useLocation();
  const { isDark, toggle } = useTheme();
  const spotRef = useRef(null);

  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    let raf = 0;
    let x = 0;
    let y = 0;
    const onMove = (e) => {
      x = e.clientX;
      y = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (spotRef.current) {
          spotRef.current.style.setProperty("--mx", `${x}px`);
          spotRef.current.style.setProperty("--my", `${y}px`);
        }
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="relative min-h-screen">
      <div ref={spotRef} className="spotlight" aria-hidden="true" />

      <button
        type="button"
        onClick={toggle}
        aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
        className="fixed top-4 right-4 z-40 h-9 w-9 flex items-center justify-center rounded-md border border-[var(--border)] bg-[var(--card-blur)] backdrop-blur-md text-[var(--muted)] hover:text-[var(--text)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
      >
        {isDark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
      </button>

      <div key={pathname} className="page-fade">
        <Outlet />
      </div>

      <ChatWidget />
    </div>
  );
}
