"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  type SpringOptions,
} from "framer-motion";
import { useEffect, useRef, useState, useCallback } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
] as const;

/** Radius in px within which the magnetic pull is active */
const MAGNETIC_RADIUS = 40;
/** Max translation in px at the epicentre */
const MAGNETIC_STRENGTH = 6;

const LIQUID_SPRING: SpringOptions = {
  stiffness: 400,
  damping: 30,
  mass: 1,
};

const MAGNETIC_SPRING: SpringOptions = {
  stiffness: 280,
  damping: 22,
  mass: 0.6,
};

// ─── MagneticLink ─────────────────────────────────────────────────────────────

/**
 * Wraps a nav link so the label subtly "pulls" toward the cursor
 * whenever the pointer is within MAGNETIC_RADIUS px of the element.
 */
function MagneticLink({
  href,
  label,
  isActive,
}: {
  href: string;
  label: string;
  isActive: boolean;
}) {
  const ref = useRef<HTMLAnchorElement>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, MAGNETIC_SPRING);
  const y = useSpring(rawY, MAGNETIC_SPRING);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < MAGNETIC_RADIUS) {
        const pull = (1 - dist / MAGNETIC_RADIUS) * MAGNETIC_STRENGTH;
        rawX.set((dx / dist) * pull);
        rawY.set((dy / dist) * pull);
      } else {
        rawX.set(0);
        rawY.set(0);
      }
    },
    [rawX, rawY]
  );

  const handleMouseLeave = useCallback(() => {
    rawX.set(0);
    rawY.set(0);
  }, [rawX, rawY]);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [handleMouseMove]);

  return (
    <motion.a
      ref={ref}
      href={href}
      onMouseLeave={handleMouseLeave}
      className="relative inline-block cursor-pointer rounded-full px-4 py-2 text-sm font-medium"
      style={{
        x,
        y,
        color: isActive ? "rgba(255,255,255,1)" : "rgba(255,255,255,0.72)",
        // Always-on drop-shadow keeps text crisp over any 3D background
        filter: "drop-shadow(0 2px 10px rgba(0,0,0,0.8))",
        transition: "color 0.2s ease",
      }}
      whileHover={{ color: "rgba(255,255,255,1)" }}
    >
      {isActive && (
        <motion.span
          layoutId="nav-pill"
          className="absolute inset-0 -z-10 rounded-full"
          style={{
            background:
              "linear-gradient(135deg, rgba(0,210,255,0.22) 0%, rgba(157,80,187,0.22) 100%)",
            border: "1px solid rgba(0,210,255,0.38)",
            boxShadow:
              "0 0 14px rgba(0,210,255,0.18), inset 0 0 10px rgba(0,210,255,0.06)",
          }}
          transition={LIQUID_SPRING}
        />
      )}
      {label}
    </motion.a>
  );
}

// ─── ShimmerLogo ──────────────────────────────────────────────────────────────

/**
 * 'AETHERIA' wordmark with a light-streak CSS animation sweeping every 3 s.
 * The keyframe is injected once via a <style> tag inside the component.
 */
function ShimmerLogo() {
  return (
    <>
      <style>{`
        @keyframes aetheria-shimmer {
          0%   { background-position: -200% center; }
          100% { background-position: 300% center; }
        }
        .aetheria-logo {
          background-image: linear-gradient(
            105deg,
            #00d2ff 0%,
            #9d50bb 30%,
            #ffffff 48%,
            #c0f0ff 52%,
            #9d50bb 68%,
            #00d2ff 100%
          );
          background-size: 220% auto;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: aetheria-shimmer 3s linear infinite;
          filter:
            drop-shadow(0 0 18px rgba(0,210,255,0.45))
            drop-shadow(0 2px 10px rgba(0,0,0,0.9));
        }
        .aetheria-logo:hover {
          animation-duration: 1.2s;
        }
      `}</style>
      <Link
        href="/"
        className="aetheria-logo text-xl font-semibold tracking-[0.18em] select-none"
        aria-label="Aetheria — home"
      >
        AETHERIA
      </Link>
    </>
  );
}

// ─── HamburgerIcon ────────────────────────────────────────────────────────────

function HamburgerIcon({ open }: { open: boolean }) {
  return (
    <button
      className="relative z-[60] flex flex-col items-center justify-center gap-[5.5px] p-2 md:hidden"
      aria-label={open ? "Close navigation menu" : "Open navigation menu"}
      aria-expanded={open}
      aria-controls="mobile-menu"
    >
      <motion.span
        animate={
          open
            ? { rotate: 45, translateY: 7, backgroundColor: "rgba(255,255,255,0.95)" }
            : { rotate: 0, translateY: 0, backgroundColor: "rgba(255,255,255,0.78)" }
        }
        transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
        className="block h-[1.5px] w-6 origin-center rounded-full"
        style={{ filter: "drop-shadow(0 1px 6px rgba(0,0,0,0.9))" }}
      />
      <motion.span
        animate={
          open
            ? { opacity: 0, scaleX: 0 }
            : { opacity: 1, scaleX: 1, backgroundColor: "rgba(255,255,255,0.78)" }
        }
        transition={{ duration: 0.22, ease: "easeInOut" }}
        className="block h-[1.5px] w-6 rounded-full"
        style={{ filter: "drop-shadow(0 1px 6px rgba(0,0,0,0.9))" }}
      />
      <motion.span
        animate={
          open
            ? { rotate: -45, translateY: -7, backgroundColor: "rgba(255,255,255,0.95)" }
            : { rotate: 0, translateY: 0, backgroundColor: "rgba(255,255,255,0.78)" }
        }
        transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
        className="block h-[1.5px] w-6 origin-center rounded-full"
        style={{ filter: "drop-shadow(0 1px 6px rgba(0,0,0,0.9))" }}
      />
    </button>
  );
}

// ─── MobileMenu ───────────────────────────────────────────────────────────────

function MobileMenu({
  open,
  pathname,
}: {
  open: boolean;
  pathname: string;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          {/* ── Full-screen dark overlay with heavy blur ── */}
          <motion.div
            key="mobile-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="fixed inset-0 z-40"
            style={{
              background: "rgba(0,0,0,0.60)",
              backdropFilter: "blur(28px) saturate(120%)",
              WebkitBackdropFilter: "blur(28px) saturate(120%)",
            }}
            aria-hidden="true"
          />

          {/* ── Menu panel ── */}
          <motion.nav
            key="mobile-panel"
            id="mobile-menu"
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-4 top-[4.5rem] z-50 overflow-hidden rounded-3xl"
            style={{
              background:
                "linear-gradient(160deg, rgba(0,0,0,0.72) 0%, rgba(10,4,22,0.80) 100%)",
              border: "1px solid rgba(255,255,255,0.10)",
              boxShadow:
                "0 8px 48px rgba(0,0,0,0.65), 0 0 0 1px rgba(0,210,255,0.06), inset 0 1px 0 rgba(255,255,255,0.05)",
              backdropFilter: "blur(24px)",
              WebkitBackdropFilter: "blur(24px)",
            }}
          >
            {/* Decorative top glow strip */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(0,210,255,0.55) 35%, rgba(157,80,187,0.55) 65%, transparent 100%)",
              }}
              aria-hidden="true"
            />

            <ul className="flex flex-col gap-1 p-5" role="list">
              {NAV_LINKS.map((link, i) => {
                const isActive = pathname === link.href;
                return (
                  <motion.li
                    key={link.href}
                    initial={{ opacity: 0, x: -18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{
                      delay: 0.06 + i * 0.07,
                      duration: 0.28,
                      ease: "easeOut",
                    }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="group relative flex items-center gap-3 overflow-hidden rounded-2xl px-5 py-3.5 text-base font-medium"
                      style={{
                        color: isActive
                          ? "rgba(255,255,255,1)"
                          : "rgba(255,255,255,0.65)",
                        background: isActive
                          ? "linear-gradient(135deg, rgba(0,210,255,0.14) 0%, rgba(157,80,187,0.14) 100%)"
                          : "transparent",
                        border: isActive
                          ? "1px solid rgba(0,210,255,0.28)"
                          : "1px solid transparent",
                        transition: "color 0.2s, background 0.2s",
                      }}
                    >
                      {/* Hover shimmer layer */}
                      <span
                        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                        style={{
                          background:
                            "linear-gradient(135deg, rgba(0,210,255,0.07) 0%, rgba(157,80,187,0.07) 100%)",
                        }}
                        aria-hidden="true"
                      />

                      {/* Active indicator dot */}
                      <span
                        className="relative h-1.5 w-1.5 flex-shrink-0 rounded-full"
                        style={{
                          background: isActive
                            ? "linear-gradient(135deg, #00d2ff, #9d50bb)"
                            : "rgba(255,255,255,0.2)",
                          boxShadow: isActive
                            ? "0 0 8px rgba(0,210,255,0.7)"
                            : "none",
                          transition: "background 0.25s, box-shadow 0.25s",
                        }}
                        aria-hidden="true"
                      />

                      {link.label}

                      {/* Chevron */}
                      <svg
                        className="ml-auto opacity-25 transition-opacity duration-200 group-hover:opacity-60"
                        width="14"
                        height="14"
                        viewBox="0 0 14 14"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M5 3l4 4-4 4"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </Link>
                  </motion.li>
                );
              })}

              {/* CTA row */}
              <motion.li
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.28, duration: 0.28, ease: "easeOut" }}
                className="mt-2 border-t pt-4"
                style={{ borderColor: "rgba(255,255,255,0.08)" }}
              >
                <Link
                  href="/contact"
                  className="flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-semibold text-white"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(0,210,255,0.26) 0%, rgba(157,80,187,0.26) 100%)",
                    border: "1px solid rgba(0,210,255,0.35)",
                    boxShadow: "0 0 24px rgba(0,210,255,0.12)",
                    letterSpacing: "0.06em",
                    textShadow: "0 0 20px rgba(0,210,255,0.5)",
                  }}
                >
                  Start a Project
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M2 7h10M7 2l5 5-5 5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
              </motion.li>
            </ul>
          </motion.nav>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Navbar (root export) ─────────────────────────────────────────────────────

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Scroll observer — glass effect activates at 40 px
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll(); // initialise on mount
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <header className="sticky top-4 z-50 mx-auto w-[min(95%,960px)]">
        <motion.nav
          animate={
            scrolled
              ? {
                  backgroundColor: "rgba(0,0,0,0.40)",
                  borderColor: "rgba(255,255,255,0.10)",
                  boxShadow:
                    "0 0 30px rgba(0,0,0,0.50), inset 0 1px 0 rgba(0,210,255,0.06)",
                }
              : {
                  backgroundColor: "rgba(0,0,0,0.0)",
                  borderColor: "rgba(255,255,255,0.0)",
                  boxShadow: "none",
                }
          }
          transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          className="rounded-2xl border px-6 py-4"
          style={{
            backdropFilter: scrolled ? "blur(32px) saturate(160%)" : "blur(0px)",
            WebkitBackdropFilter: scrolled
              ? "blur(32px) saturate(160%)"
              : "blur(0px)",
          }}
        >
          {/* Top glow edge — appears with scroll */}
          <motion.div
            animate={{ opacity: scrolled ? 1 : 0 }}
            transition={{ duration: 0.45 }}
            className="pointer-events-none absolute inset-x-0 top-0 h-px rounded-t-2xl"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(0,210,255,0.45) 35%, rgba(157,80,187,0.45) 65%, transparent 100%)",
            }}
            aria-hidden="true"
          />

          <div className="flex items-center justify-between">
            {/* Shimmering logo */}
            <ShimmerLogo />

            {/* Desktop nav links */}
            <ul className="hidden items-center gap-1 md:flex" role="list">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <MagneticLink
                    href={link.href}
                    label={link.label}
                    isActive={pathname === link.href}
                  />
                </li>
              ))}

              {/* Desktop CTA */}
              <li className="ml-3">
                <motion.a
                  href="/contact"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-semibold text-white"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(0,210,255,0.22) 0%, rgba(157,80,187,0.22) 100%)",
                    border: "1px solid rgba(0,210,255,0.35)",
                    boxShadow:
                      "0 0 18px rgba(0,210,255,0.12), inset 0 0 10px rgba(0,210,255,0.04)",
                    filter: "drop-shadow(0 2px 10px rgba(0,0,0,0.8))",
                    letterSpacing: "0.04em",
                    textShadow: "0 0 16px rgba(0,210,255,0.4)",
                  }}
                  transition={LIQUID_SPRING}
                >
                  Get Started
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 12 12"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M2 6h8M6 2l4 4-4 4"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </motion.a>
              </li>
            </ul>

            {/* Mobile hamburger toggle */}
            <div onClick={() => setMobileOpen((v) => !v)}>
              <HamburgerIcon open={mobileOpen} />
            </div>
          </div>
        </motion.nav>
      </header>

      {/* Mobile overlay + panel — rendered outside the sticky header
          so it can correctly cover the full viewport */}
      <MobileMenu open={mobileOpen} pathname={pathname} />
    </>
  );
}
