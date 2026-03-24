"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

/**
 * HeroText — floats over the CrystalScene canvas.
 * - No dark background box; text uses drop-shadow for legibility.
 * - Fades out and translates up as the user scrolls into the Services section.
 */
export default function HeroText() {
  const ref = useRef<HTMLDivElement>(null);

  const { scrollY } = useScroll();

  // Over the first 320px of scroll: fade from 1→0, move 0→-60px
  const opacity = useTransform(scrollY, [0, 320], [1, 0]);
  const y = useTransform(scrollY, [0, 320], [0, -60]);

  return (
    <motion.div
      ref={ref}
      style={{ opacity, y }}
      className="pointer-events-none absolute inset-0 flex items-center justify-center px-6"
    >
      <div className="text-center">
        <p
          className="text-xs uppercase tracking-[0.45em] text-white/70"
          style={{ filter: "drop-shadow(0 0 12px rgba(0,210,255,0.6))" }}
        >
          Creative 3D Agency
        </p>

        <h1
          className="mt-3 bg-gradient-to-r from-[#00d2ff] to-[#9d50bb] bg-clip-text text-5xl font-semibold text-transparent md:text-7xl"
          style={{ filter: "drop-shadow(0 0 32px rgba(0,210,255,0.35))" }}
        >
          Aetheria
        </h1>

        <p
          className="mx-auto mt-4 max-w-xl text-base text-white/85 md:text-lg"
          style={{
            textShadow:
              "0 1px 24px rgba(0,0,0,0.9), 0 0 8px rgba(0,0,0,0.7)",
          }}
        >
          We design cinematic digital worlds where brands feel alive in motion,
          depth, and light.
        </p>

        {/* Scroll cue */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="mx-auto mt-10 flex h-8 w-5 items-start justify-center rounded-full border border-white/25 pt-1.5"
          aria-hidden="true"
        >
          <span className="h-1.5 w-0.5 rounded-full bg-white/50" />
        </motion.div>
      </div>
    </motion.div>
  );
}
