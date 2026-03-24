"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import ContactForm from "@/components/contact/ContactForm";
import ContactScene from "@/components/contact/ContactScene";

const pageVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      duration: 0.6,
      ease: "easeOut",
      staggerChildren: 0.14,
      delayChildren: 0.3,
    },
  },
};

const headerItem = {
  hidden: { opacity: 0, y: 24, filter: "blur(8px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
  },
};

const scanlineVariant = {
  hidden: { scaleX: 0, opacity: 0 },
  show: {
    scaleX: 1,
    opacity: 1,
    transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.5 },
  },
};

export default function ContactPage() {
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmitSuccess = () => {
    setIsSubmitted(true);
    setTimeout(() => setShowSuccess(true), 850);
  };

  return (
    <section className="relative min-h-screen overflow-hidden bg-[#050508] text-white">
      <motion.div
        className="grid min-h-screen grid-cols-1 lg:grid-cols-2"
        variants={pageVariants}
        initial="hidden"
        animate="show"
      >
        <div className="fixed inset-0 z-0 lg:sticky lg:top-0 lg:h-screen">
          <div className="absolute inset-0">
            <ContactScene activeIndex={activeIndex} isSubmitted={isSubmitted} />
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#050508] via-[#050508]/75 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#050508] via-[#050508]/75 to-transparent" />

          <motion.div
            variants={scanlineVariant}
            className="pointer-events-none absolute left-0 right-0 top-1/2 h-px origin-left"
            style={{ background: "linear-gradient(90deg, transparent, rgba(0,210,255,0.15), transparent)" }}
          />
        </div>

        <div className="relative z-20 col-start-1 lg:col-start-2">
          <div className="mx-auto flex min-h-screen w-[min(92%,620px)] items-center py-28 lg:py-20">
            <div className="w-full">
              <motion.div variants={headerItem} className="flex items-center gap-3">
                <div className="h-px w-6 bg-cyan-400/60" />
                <p className="text-[10px] uppercase tracking-[0.48em] text-white/35">Aetheria Studio</p>
              </motion.div>

              <motion.h1
                variants={headerItem}
                className="mt-4 text-[clamp(2.5rem,6vw,4.4rem)] font-black leading-[0.95] tracking-tight text-white/90"
              >
                Contact
              </motion.h1>

              <motion.p
                variants={headerItem}
                className="mt-4 max-w-lg text-sm leading-7 text-white/55"
              >
                Align your concept with our visual systems team to produce a high-impact digital atmosphere.
              </motion.p>

              <motion.div
                variants={headerItem}
                className="mt-2 h-px w-full max-w-lg origin-left"
                style={{ background: "linear-gradient(90deg, rgba(0,210,255,0.2), transparent)" }}
              />

              <motion.div variants={headerItem} className="mt-8">
                <ContactForm
                  onFocusField={setActiveIndex}
                  onBlurField={() => setActiveIndex(-1)}
                  onSubmitSuccess={handleSubmitSuccess}
                  isSubmitted={showSuccess}
                />
              </motion.div>

              <motion.div variants={headerItem} className="mt-8 flex items-center gap-4">
                <div className="h-1.5 w-1.5 rounded-full bg-cyan-400/50 animate-pulse" />
                <p className="text-[10px] uppercase tracking-[0.4em] text-white/20">Systems Online</p>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {isSubmitted && !showSuccess && (
          <motion.div
            key="signal-bloom"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.3, 0.8, 1, 0.6, 1] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, times: [0, 0.2, 0.4, 0.6, 0.8, 1], ease: "easeOut" }}
            className="pointer-events-none fixed inset-0 z-40 bg-white"
          />
        )}
      </AnimatePresence>
    </section>
  );
}
