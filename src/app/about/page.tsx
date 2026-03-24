"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  MotionValue,
} from "framer-motion";
import DnaScene from "@/components/about/DnaScene";

const story = [
  {
    heading: "We Design for Wonder",
    text: "Aetheria blends cinematic thinking with technical precision to build memorable digital atmospheres.",
    tag: "Philosophy",
  },
  {
    heading: "We Engineer in Real-Time",
    text: "From shader choreography to dynamic storytelling systems, every interaction is crafted to feel tactile.",
    tag: "Craft",
  },
  {
    heading: "We Scale Signature Aesthetics",
    text: "Our process translates high-end visuals into robust design systems ready for global campaigns.",
    tag: "Systems",
  },
] as const;

function GlassReflection({
  rotateX,
  rotateY,
  isActive,
  accentColor,
}: {
  rotateX: MotionValue<number>;
  rotateY: MotionValue<number>;
  isActive: boolean;
  accentColor: string;
}) {
  const gradX = useTransform(rotateY, [-4, 4], ["0%", "100%"]);
  const gradY = useTransform(rotateX, [6, -6], ["0%", "100%"]);

  return (
    <>
      <motion.span
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-700"
        style={{
          opacity: isActive ? 1 : 0,
          background: `radial-gradient(ellipse at var(--rx) var(--ry), ${accentColor}18 0%, transparent 68%)`,
          // @ts-expect-error - Framer motion handles MotionValues in CSS variables
          "--rx": gradX,
          // @ts-expect-error - Framer motion handles MotionValues in CSS variables
          "--ry": gradY,
        } as React.CSSProperties}
      />
      <motion.span
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{
          background: `linear-gradient(115deg, rgba(255,255,255,0.055) 0%, transparent 55%, rgba(255,255,255,0.018) 100%)`,
          backgroundPosition: useTransform(
            [gradX, gradY],
            ([x, y]) => `${x} ${y}`
          ),
        }}
      />
      <span
        className="pointer-events-none absolute inset-px rounded-[inherit]"
        style={{
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.07) 0%, transparent 40%)",
        }}
      />
    </>
  );
}

function StoryBlock({
  heading,
  text,
  tag,
  index,
  activeIndex,
  onActivate,
}: {
  heading: string;
  text: string;
  tag: string;
  index: number;
  activeIndex: number;
  onActivate: (index: number) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.55, margin: "-18% 0px -30% 0px" });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.4 });

  const rotateX = useTransform(smooth, [0, 1], [6, -6]);
  const rotateY = useTransform(smooth, [0, 1], [-4, 4]);
  const shimmer = useTransform(smooth, [0, 1], ["0% 50%", "100% 50%"]);

  const isActive = activeIndex === index;
  const accentColor = index === 1 ? "#9d50bb" : "#00d2ff";
  const borderColor = isActive
    ? index === 1
      ? "rgba(157,80,187,0.75)"
      : "rgba(0,210,255,0.75)"
    : "rgba(255,255,255,0.09)";

  // FIX: Explicitly type these as <number>
  const mouseX = useMotionValue<number>(0);
  const mouseY = useMotionValue<number>(0);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      mouseX.set(e.clientX - rect.left - rect.width / 2);
      mouseY.set(e.clientY - rect.top - rect.height / 2);
    },
    [mouseX, mouseY]
  );

  const handleMouseLeave = useCallback(() => {
    mouseX.set(0);
    mouseY.set(0);
  }, [mouseX, mouseY]);

  useEffect(() => {
    if (inView) onActivate(index);
  }, [inView, index, onActivate]);

  return (
    <motion.article
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 1200,
        borderColor,
      }}
      className="relative mb-28 max-w-2xl overflow-hidden rounded-2xl border bg-white/[0.028] px-7 py-8 backdrop-blur-[6px] transition-[border-color] duration-700 md:mb-36 md:px-10 md:py-10"
      animate={{ opacity: isActive ? 1 : 0.72 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <GlassReflection
        rotateX={rotateX}
        rotateY={rotateY}
        isActive={isActive}
        accentColor={accentColor}
      />

      <div className="relative">
        <div className="mb-4 flex items-center gap-3">
          <span
            className="h-px w-5"
            style={{ background: accentColor, opacity: isActive ? 1 : 0.4, transition: "opacity 0.5s" }}
          />
          <p
            className="text-[10px] font-semibold uppercase tracking-[0.42em]"
            style={{ color: accentColor, opacity: isActive ? 0.9 : 0.5, transition: "opacity 0.5s" }}
          >
            {tag}
          </p>
          <span
            className="ml-auto text-[10px] font-medium tabular-nums tracking-widest text-white/25"
          >
            0{index + 1}
          </span>
        </div>

        <motion.h2
          animate={isActive ? { opacity: 1, y: 0 } : { opacity: 0.55, y: 10 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="bg-clip-text text-[clamp(1.6rem,3.5vw,2.8rem)] font-black leading-[1.04] tracking-tight text-transparent"
          style={{
            backgroundImage: `linear-gradient(92deg, #00d2ff 0%, #ffffff 48%, #9d50bb 100%)`,
            backgroundSize: "200% 100%",
            backgroundPosition: shimmer,
          }}
        >
          {heading}
        </motion.h2>

        <motion.p
          animate={isActive ? { opacity: 0.82, y: 0 } : { opacity: 0.44, y: 6 }}
          transition={{ duration: 0.65, ease: "easeOut", delay: 0.06 }}
          className="mt-4 text-[15px] leading-[1.82] text-white/75"
        >
          {text}
        </motion.p>

        <motion.div
          animate={isActive ? { scaleX: 1, opacity: 1 } : { scaleX: 0.3, opacity: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          className="mt-6 h-px origin-left"
          style={{ background: `linear-gradient(90deg, ${accentColor}, transparent)` }}
        />
      </div>
    </motion.article>
  );
}

function PageHeader() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
      className="mb-20 pl-1 md:pl-4"
    >
      <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.5em] text-white/35">
        Aetheria Studio
      </p>
      <h1
        className="text-[clamp(2.4rem,6vw,4.8rem)] font-black leading-[0.96] tracking-tight text-white/90"
      >
        About
        <br />
        <span
          className="bg-clip-text text-transparent"
          style={{
            backgroundImage: "linear-gradient(92deg, #00d2ff 0%, #9d50bb 100%)",
          }}
        >
          the Vision
        </span>
      </h1>
    </motion.div>
  );
}

export default function AboutPage() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section className="relative min-h-[320vh] bg-[#050508]">
      <div className="fixed inset-0 z-0 opacity-95">
        <DnaScene activeIndex={activeIndex} />
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-40 bg-gradient-to-b from-[#050508] via-[#050508]/85 to-transparent" />

      <div className="relative z-20 mx-auto w-[min(95%,1160px)] px-4 py-28 md:py-32">
        <div className="max-w-[58%] pl-1 md:pl-4">
          <div className="h-[12vh]" />
          <PageHeader />
          {story.map((item, i) => (
            <StoryBlock
              key={item.heading}
              heading={item.heading}
              text={item.text}
              tag={item.tag}
              index={i}
              activeIndex={activeIndex}
              onActivate={setActiveIndex}
            />
          ))}
          <div className="h-[30vh]" />
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-52 bg-gradient-to-t from-[#050508] via-[#050508]/85 to-transparent" />
    </section>
  );
}
