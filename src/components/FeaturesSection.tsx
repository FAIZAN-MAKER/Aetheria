"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Canvas } from "@react-three/fiber";
import { Float, PresentationControls, Icosahedron, TorusKnot, Octahedron } from "@react-three/drei";
import { useMemo } from "react";

type Feature = {
  title: string;
  description: string;
  tone: string;
  icon: "ico" | "knot" | "octa";
};

const features: Feature[] = [
  {
    title: "Creative Strategy",
    description:
      "Narrative architecture, brand positioning, and visual direction shaped for premium digital campaigns.",
    tone: "from-[#00d2ff]/35 to-[#9d50bb]/20",
    icon: "ico",
  },
  {
    title: "3D Development",
    description:
      "Production-grade realtime pipelines with React Three Fiber, optimized for high-end web performance.",
    tone: "from-[#9d50bb]/35 to-[#00d2ff]/20",
    icon: "knot",
  },
  {
    title: "Digital Experience",
    description:
      "Immersive interfaces where motion, depth, and interaction design merge into cinematic storytelling.",
    tone: "from-[#00d2ff]/30 to-[#9d50bb]/30",
    icon: "octa",
  },
];

function FeatureIcon({ icon }: { icon: Feature["icon"] }) {
  const mesh = useMemo(() => {
    if (icon === "knot") return <TorusKnot args={[0.6, 0.2, 140, 16]} />;
    if (icon === "octa") return <Octahedron args={[0.88, 0]} />;
    return <Icosahedron args={[0.82, 1]} />;
  }, [icon]);

  return (
    <Canvas camera={{ position: [0, 0, 3], fov: 52 }}>
      <ambientLight intensity={0.8} />
      <pointLight position={[3, 3, 4]} intensity={20} color="#00d2ff" />
      <pointLight position={[-3, -2, 3]} intensity={14} color="#9d50bb" />
      <PresentationControls global speed={1.6} polar={[-0.35, 0.35]} azimuth={[-0.45, 0.45]}>
        <Float speed={2.1} rotationIntensity={0.8} floatIntensity={1.2}>
          {mesh}
          <meshStandardMaterial color="#d5f9ff" metalness={0.88} roughness={0.12} />
        </Float>
      </PresentationControls>
    </Canvas>
  );
}

function TiltCard({ feature, index }: { feature: Feature; index: number }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), {
    stiffness: 160,
    damping: 18,
  });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), {
    stiffness: 160,
    damping: 18,
  });

  return (
    <motion.article
      className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl"
      style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, delay: index * 0.08, ease: "easeOut" }}
      whileHover={{ y: -6, scale: 1.01 }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onMouseLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      <div className={`pointer-events-none absolute inset-0 bg-linear-to-br ${feature.tone} opacity-60`} />
      <div className="relative h-48 w-full">
        <FeatureIcon icon={feature.icon} />
      </div>
      <div className="relative px-6 pb-7">
        <h3 className="text-2xl font-semibold text-white">{feature.title}</h3>
        <p className="mt-3 text-sm leading-7 text-white/75">{feature.description}</p>
      </div>
    </motion.article>
  );
}

export default function FeaturesSection() {
  return (
    <section className="relative overflow-hidden bg-linear-to-b from-[#050505] via-[#070710] to-[#050508] px-4 pb-24 pt-20 md:pt-28">
      <div className="mx-auto w-[min(95%,1180px)]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="mb-10 md:mb-14"
        >
          <p className="text-xs uppercase tracking-[0.42em] text-white/55">Services</p>
          <h2 className="mt-3 bg-linear-to-r from-[#00d2ff] to-[#9d50bb] bg-clip-text text-4xl font-semibold text-transparent md:text-6xl">
            Eclipse Capabilities
          </h2>
        </motion.div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {features.map((feature, index) => (
            <TiltCard key={feature.title} feature={feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
