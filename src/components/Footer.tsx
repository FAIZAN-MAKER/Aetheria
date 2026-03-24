"use client";

import Link from "next/link";
import { motion, useMotionValue, useSpring, type SpringOptions } from "framer-motion";
import { useCallback, useEffect, useRef } from "react";

const MAGNETIC_RADIUS = 40;
const MAGNETIC_STRENGTH = 6;

const MAGNETIC_SPRING: SpringOptions = {
  stiffness: 280,
  damping: 22,
  mass: 0.6,
};

function MagneticLink({ href, label }: { href: string; label: string }) {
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
        const nx = dist > 0 ? dx / dist : 0;
        const ny = dist > 0 ? dy / dist : 0;
        rawX.set(nx * pull);
        rawY.set(ny * pull);
      } else {
        rawX.set(0);
        rawY.set(0);
      }
    },
    [rawX, rawY]
  );

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [handleMouseMove]);

  return (
    <motion.a
      ref={ref}
      href={href}
      style={{ x, y }}
      className="rounded-full px-4 py-2 text-sm text-white/50 transition-colors hover:text-white"
    >
      {label}
    </motion.a>
  );
}

export default function Footer() {
  return (
    <footer className="relative z-50 border-t border-white/10 bg-[#050508] px-4 py-10">
      <style>{`
        @keyframes aetheria-shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 300% center; }
        }
        .aetheria-footer-logo {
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
          filter: drop-shadow(0 0 14px rgba(0,210,255,0.35));
        }
      `}</style>
      <div className="mx-auto grid w-[min(95%,1180px)] gap-8 md:grid-cols-3 md:items-center">
        <div>
          <Link href="/" className="aetheria-footer-logo text-xl font-semibold tracking-[0.18em]">
            AETHERIA
          </Link>
        </div>
        <div className="flex flex-wrap items-center justify-start gap-1 md:justify-center">
          <MagneticLink href="/services" label="Services" />
          <MagneticLink href="/about" label="About" />
          <MagneticLink href="/contact" label="Contact" />
        </div>
        <div className="justify-self-start rounded-2xl border border-white/10 bg-white/3 px-4 py-3 md:justify-self-end">
          <div className="flex items-center gap-2">
            <motion.span
              className="h-2.5 w-2.5 rounded-full bg-emerald-400"
              animate={{ opacity: [0.45, 1, 0.45], scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
            />
            <p className="text-sm text-white/85">System: Optimal</p>
          </div>
          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-white/45">Lahore, PK</p>
        </div>
      </div>
    </footer>
  );
}
