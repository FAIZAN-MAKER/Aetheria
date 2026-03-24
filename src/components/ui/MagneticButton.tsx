"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import { useCallback, useEffect, useRef } from "react";

const MAGNET_RADIUS = 120;
const MAGNET_PULL = 18;

type MagneticButtonProps = {
  label: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
};

export default function MagneticButton({
  label,
  type = "button",
  disabled = false,
  onClick,
  className = "",
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 22, mass: 0.5 });
  const y = useSpring(rawY, { stiffness: 260, damping: 22, mass: 0.5 });

  const handleMouseMove = useCallback(
    (event: MouseEvent) => {
      const el = ref.current;
      if (!el || disabled) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = event.clientX - cx;
      const dy = event.clientY - cy;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < MAGNET_RADIUS) {
        const factor = (1 - distance / MAGNET_RADIUS) * MAGNET_PULL;
        rawX.set((dx / (distance || 1)) * factor);
        rawY.set((dy / (distance || 1)) * factor);
      } else {
        rawX.set(0);
        rawY.set(0);
      }
    },
    [disabled, rawX, rawY]
  );

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [handleMouseMove]);

  return (
    <motion.button
      ref={ref}
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{ x, y }}
      whileHover={{ scale: disabled ? 1 : 1.03 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      className={`group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-white/[0.05] px-8 text-xs font-semibold uppercase tracking-[0.26em] text-white/85 backdrop-blur-[8px] transition-colors duration-300 hover:border-cyan-300/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_25%,rgba(0,210,255,0.3),transparent_35%),radial-gradient(circle_at_85%_70%,rgba(157,80,187,0.24),transparent_35%)] opacity-70 transition-opacity duration-500 group-hover:opacity-100" />
      <span className="relative">{label}</span>
    </motion.button>
  );
}
