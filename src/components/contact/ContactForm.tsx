"use client";

import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { useState, useRef, useCallback } from "react";
import MagneticButton from "@/components/ui/MagneticButton";
import { sendSignal } from "@/app/actions/sendEmail";

type ContactFormProps = {
  onFocusField: (index: number) => void;
  onBlurField: () => void;
  onSubmitSuccess: () => void;
  isSubmitted: boolean;
};

const NOISE_SVG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E")`;

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.1,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      staggerChildren: 0.05,
      staggerDirection: -1,
    },
  },
};

const itemVariant = {
  hidden: { opacity: 0, y: 18, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
  },
  exit: {
    opacity: 0,
    y: -12,
    filter: "blur(4px)",
    transition: { duration: 0.3, ease: [0.4, 0, 1, 1] },
  },
};

const glitchVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.2,
    },
  },
};

const letterVariant = {
  hidden: { opacity: 0, y: 8 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: "easeOut" },
  },
};

function GlitchText({ text, className }: { text: string; className?: string }) {
  return (
    <motion.span
      className={className}
      variants={glitchVariants}
      initial="hidden"
      animate="show"
      style={{ display: "inline-flex", flexWrap: "wrap" }}
    >
      {text.split("").map((char, i) => (
        <motion.span key={i} variants={letterVariant}>
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </motion.span>
  );
}

function MagneticInput({
  type = "text",
  value,
  onChange,
  onFocus,
  onBlur,
  placeholder,
  required,
  focusColor,
  as: Tag = "input",
  rows,
}: {
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onFocus: () => void;
  onBlur: () => void;
  placeholder: string;
  required?: boolean;
  focusColor: string;
  as?: "input" | "textarea";
  rows?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  // 1. Declare ALL hooks at the top level
  const borderX = useMotionValue(0);
  const borderY = useMotionValue(0);
  const springX = useSpring(borderX, { stiffness: 180, damping: 22 });
  const springY = useSpring(borderY, { stiffness: 180, damping: 22 });

  // Hook for the container's magnetic pull
  const pullX = useMotionValue(0);
  const springPullX = useSpring(pullX, { stiffness: 300, damping: 30 });

  const [isFocused, setIsFocused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    borderX.set(x);
    borderY.set(y);

    // Update the pull value only if hovered and not focused
    if (!isFocused) {
        pullX.set(x * 0.1); // Subtle pull effect
    }
  }, [borderX, borderY, pullX, isFocused]);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    borderX.set(0);
    borderY.set(0);
    pullX.set(0);
  }, [borderX, borderY, pullX]);

  const baseClass = `w-full bg-black/20 px-4 text-sm text-white/90 outline-none placeholder:text-white/28 transition-all duration-300 ${Tag === "textarea" ? "resize-none py-3" : "h-12"}`;

  return (
    <motion.div
      ref={containerRef}
      className="relative rounded-xl overflow-hidden"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{ x: springPullX }}
      animate={{ scale: isFocused ? 1.008 : 1 }}
      transition={{ duration: 0.2 }}
    >
      <motion.div
        className="absolute inset-0 rounded-xl pointer-events-none"
        animate={{
          boxShadow: isFocused
            ? `0 0 0 1px ${focusColor}88, 0 0 24px ${focusColor}22`
            : isHovered
            ? `0 0 0 1px rgba(255,255,255,0.12)`
            : `0 0 0 1px rgba(255,255,255,0.07)`,
        }}
        transition={{ duration: 0.25 }}
      />
      <div
        className="absolute inset-0 rounded-xl pointer-events-none"
        style={{
          background: NOISE_SVG,
          backgroundSize: "128px 128px",
        }}
      />
      {Tag === "textarea" ? (
        <textarea
          value={value}
          onChange={onChange as any}
          onFocus={() => { setIsFocused(true); onFocus(); }}
          onBlur={() => { setIsFocused(false); onBlur(); }}
          placeholder={placeholder}
          required={required}
          rows={rows}
          className={baseClass}
          style={{ backdropFilter: "blur(12px)" }}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={onChange as any}
          onFocus={() => { setIsFocused(true); onFocus(); }}
          onBlur={() => { setIsFocused(false); onBlur(); }}
          placeholder={placeholder}
          required={required}
          className={baseClass}
          style={{ backdropFilter: "blur(12px)" }}
        />
      )}
    </motion.div>
  );
}

export default function ContactForm({
  onFocusField,
  onBlurField,
  onSubmitSuccess,
  isSubmitted,
}: ContactFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [vision, setVision] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting || isSubmitted) return;
    setIsSubmitting(true);
    const result = await sendSignal({ name, email, vision });
    if (result.success) {
      setIsSubmitting(false);
      onSubmitSuccess();
    } else {
      setIsSubmitting(false);
      alert("Signal Interrupted. Please check your connection.");
    }
  };

  return (
    <div className="relative z-20 mx-auto w-full max-w-xl">
      <AnimatePresence mode="wait">
        {isSubmitted ? (
          <motion.div
            key="success"
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            exit="exit"
            className="rounded-2xl overflow-hidden relative"
            style={{
              background: "linear-gradient(135deg, rgba(0,210,255,0.04) 0%, rgba(157,80,187,0.04) 100%)",
              border: "1px solid rgba(255,255,255,0.08)",
              backdropFilter: "blur(20px)",
            }}
          >
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ backgroundImage: NOISE_SVG, backgroundSize: "128px 128px", opacity: 0.6 }}
            />
            <div className="relative p-8 md:p-10">
              <motion.p variants={itemVariant} className="text-[10px] uppercase tracking-[0.5em] text-cyan-300/70">
                Transmission Complete
              </motion.p>
              <motion.h2
                variants={itemVariant}
                className="mt-4 text-3xl font-black tracking-tight"
                style={{ background: "linear-gradient(90deg, #00d2ff, #9d50bb)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
              >
                <GlitchText text="Signal Received" />
              </motion.h2>
              <motion.p variants={itemVariant} className="mt-4 max-w-md text-sm leading-7 text-white/65">
                The studio has locked onto your message. We will respond with a tailored concept soon.
              </motion.p>
              <motion.div variants={itemVariant} className="mt-6 h-px w-16 bg-gradient-to-r from-cyan-400/60 to-transparent" />
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            onSubmit={handleSubmit}
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            exit="exit"
            className="rounded-2xl overflow-hidden relative"
            style={{
              background: "linear-gradient(135deg, rgba(255,255,255,0.025) 0%, rgba(0,210,255,0.02) 50%, rgba(157,80,187,0.025) 100%)",
              border: "1px solid rgba(255,255,255,0.07)",
              backdropFilter: "blur(20px)",
            }}
          >
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ backgroundImage: NOISE_SVG, backgroundSize: "128px 128px", opacity: 0.5 }}
            />

            <div className="relative p-6 md:p-8">
              <motion.p variants={itemVariant} className="text-[10px] uppercase tracking-[0.5em] text-white/38">
                Contact
              </motion.p>
              <motion.h2 variants={itemVariant} className="mt-3 text-3xl font-black tracking-tight text-white/90">
                Open a Signal
              </motion.h2>
              <motion.p variants={itemVariant} className="mt-3 text-sm leading-7 text-white/55">
                Share your project intent and our team will map a cinematic execution plan.
              </motion.p>

              <motion.div variants={itemVariant} className="mt-7 space-y-4">
                <MagneticInput
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onFocus={() => onFocusField(0)}
                  onBlur={onBlurField}
                  placeholder="Name"
                  required
                  focusColor="#00d2ff"
                />
                <MagneticInput
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => onFocusField(1)}
                  onBlur={onBlurField}
                  placeholder="Email"
                  required
                  focusColor="#9d50bb"
                />
                <MagneticInput
                  as="textarea"
                  value={vision}
                  onChange={(e) => setVision(e.target.value)}
                  onFocus={() => onFocusField(2)}
                  onBlur={onBlurField}
                  placeholder="The Vision"
                  required
                  rows={6}
                  focusColor="#4ca8df"
                />
              </motion.div>

              <motion.div variants={itemVariant} className="mt-7">
                <MagneticButton
                  type="submit"
                  label={isSubmitting ? "Sending..." : "Send Signal"}
                  disabled={isSubmitting}
                  className="w-full"
                />
              </motion.div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
