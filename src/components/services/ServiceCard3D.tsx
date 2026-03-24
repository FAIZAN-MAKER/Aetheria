"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ScrollControls,
  useScroll as useDreiScroll,
} from "@react-three/drei";
import { EffectComposer, DepthOfField, Bloom, Vignette } from "@react-three/postprocessing";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  animate,
  type SpringOptions,
} from "framer-motion";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";

// ─── Constants ──────────────────────────────────────────────────────────────

const MAGNETIC_RADIUS = 44;
const MAGNETIC_STRENGTH = 7;
const MAGNETIC_SPRING: SpringOptions = { stiffness: 300, damping: 24, mass: 0.5 };

const STAR_COUNT = 2800;
const DUST_COUNT = 600;

const sections = [
  {
    title: "3D Product Design",
    description:
      "From concept to launch-grade visuals, we sculpt tactile product narratives in realtime with premium material systems.",
  },
  {
    title: "Immersive WebXR",
    description:
      "Spatial journeys that merge browser-native XR performance with cinematic direction — storytelling beyond the flat screen.",
  },
  {
    title: "Motion Branding",
    description:
      "Animated identity ecosystems designed for memorable rhythm, from hero sequences to interface micro-choreography.",
  },
  {
    title: "Spatial Computing",
    description:
      "We prototype future-facing interactions where content, context, and dimensional interfaces converge into one fluid experience.",
  },
] as const;

// ─── Magnetic CTA ────────────────────────────────────────────────────────────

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
        rawX.set((dx / (dist || 1)) * pull);
        rawY.set((dy / (dist || 1)) * pull);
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
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.97 }}
      className="group relative inline-flex items-center gap-2 px-7 py-3 text-[13px] font-medium tracking-[0.18em] uppercase text-white/70 transition-colors hover:text-white"
    >
      {/* Hairline border */}
      <span
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{ border: "1px solid rgba(0,210,255,0.28)" }}
      />
      {/* Hover glow */}
      <span
        className="pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ boxShadow: "0 0 24px 4px rgba(0,210,255,0.15)" }}
      />
      {label}
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="opacity-60">
        <path d="M2 6h8M7 3l3 3-3 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </motion.a>
  );
}

// ─── Star-field (InstancedMesh / Points) ─────────────────────────────────────

function StarField() {
  const pointsRef = useRef<THREE.Points>(null);
  const dustRef = useRef<THREE.Points>(null);
  const scroll = useDreiScroll();

  // Stars — small, white, spread deep in Z
  const starGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(STAR_COUNT * 3);
    const colors = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 60;
      positions[i3 + 1] = (Math.random() - 0.5) * 60;
      positions[i3 + 2] = -Math.random() * 80;
      // Subtle cyan/purple tint
      const t = Math.random();
      colors[i3] = 0.55 + t * 0.45;          // R
      colors[i3 + 1] = 0.7 + (1 - t) * 0.3; // G
      colors[i3 + 2] = 1.0;                  // B
    }
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, []);

  // Dust — larger, coloured, tighter cone
  const dustGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(DUST_COUNT * 3);
    const colors = new Float32Array(DUST_COUNT * 3);
    for (let i = 0; i < DUST_COUNT; i++) {
      const i3 = i * 3;
      const theta = Math.random() * Math.PI * 2;
      const r = 1 + Math.random() * 5;
      positions[i3] = Math.cos(theta) * r;
      positions[i3 + 1] = Math.sin(theta) * r;
      positions[i3 + 2] = -(Math.random() * 55 + 2);
      const cyan = Math.random() > 0.5;
      colors[i3] = cyan ? 0 : 0.62;
      colors[i3 + 1] = cyan ? 0.82 : 0.31;
      colors[i3 + 2] = cyan ? 1 : 0.73;
    }
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, []);

  const starMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.08,
        vertexColors: true,
        transparent: true,
        opacity: 0.75,
        sizeAttenuation: true,
        depthWrite: false,
      }),
    []
  );

  const dustMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.18,
        vertexColors: true,
        transparent: true,
        opacity: 0.45,
        sizeAttenuation: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useFrame((state) => {
    const progress = scroll.offset;
    const targetZ = 6 - progress * 46;
    // Parallax drift from mouse
    const tx = state.pointer.x * 1.2;
    const ty = state.pointer.y * 0.8;
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, tx, 0.04);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, ty, 0.04);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, 0.07);
    state.camera.lookAt(0, 0, -18);

    // Slow particle rotation for depth
    if (pointsRef.current) {
      pointsRef.current.rotation.z = state.clock.elapsedTime * 0.006;
    }
    if (dustRef.current) {
      dustRef.current.rotation.z = -state.clock.elapsedTime * 0.011;
    }
  });

  return (
    <>
      <points ref={pointsRef} geometry={starGeometry} material={starMat} />
      <points ref={dustRef} geometry={dustGeometry} material={dustMat} />
    </>
  );
}

// ─── Tunnel Ring accents (lightweight — single InstancedMesh) ─────────────

function TunnelRings() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const COUNT = 24;

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    if (!meshRef.current) return;
    for (let i = 0; i < COUNT; i++) {
      dummy.position.set(0, 0, -i * 3.2);
      dummy.rotation.set(i * 0.18, i * 0.12, 0);
      dummy.scale.setScalar(1 + (i % 5) * 0.15);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
      // Alternate cyan/purple per instance colour — requires vertex colour trick
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [dummy]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < COUNT; i++) {
      dummy.position.set(
        Math.sin(i * 1.1 + t * 0.07) * 0.15,
        Math.cos(i * 0.95 + t * 0.05) * 0.1,
        -i * 3.2
      );
      dummy.rotation.set(i * 0.18 + t * 0.02, i * 0.12 + t * 0.015, 0);
      dummy.scale.setScalar(1 + (i % 5) * 0.15);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, COUNT]}>
      <torusGeometry args={[2.6, 0.006, 3, 80]} />
      <meshBasicMaterial color="#00d2ff" transparent opacity={0.1} depthWrite={false} />
    </instancedMesh>
  );
}

// ─── Postprocessing (DoF + Bloom + Vignette) ─────────────────────────────────

function CinematicEffects() {
  const { size } = useThree();
  const isMobile = size.width < 768;
  return (
    <EffectComposer multisampling={isMobile ? 0 : 2}>
      <DepthOfField
        focusDistance={0.012}   // focus lives ~mid-ground where text hovers
        focalLength={0.06}
        bokehScale={isMobile ? 1.5 : 3.2}
        height={isMobile ? 360 : 720}
      />
      <Bloom
        luminanceThreshold={0.22}
        luminanceSmoothing={0.9}
        intensity={isMobile ? 0.6 : 1.1}
        mipmapBlur
      />
      <Vignette eskil={false} offset={0.12} darkness={0.85} />
    </EffectComposer>
  );
}

// ─── Outlined + Fill Typography ──────────────────────────────────────────────

function LetterReveal({
  text,
  fillProgress,       // 0 → 1: how much of the gradient fill shows
  className,
}: {
  text: string;
  fillProgress: number;
  className?: string;
}) {
  const letters = Array.from(text);
  const container = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.045 } },
  };
  const letterVar = {
    hidden: { opacity: 0, y: 28, filter: "blur(8px)" },
    visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
  };

  // SVG gradient fill trick: clip-path progress
  const gradientId = `grad-${text.replace(/\s/g, "")}`;

  return (
    <div className={`relative select-none ${className ?? ""}`}>
      {/* Outlined base */}
      <motion.div
        variants={container}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-15%" }}
        className="flex flex-wrap justify-center gap-x-[0.04em]"
        aria-label={text}
      >
        {letters.map((char, i) => (
          <motion.span
            key={i}
            variants={letterVar}
            className="inline-block"
            style={{
              WebkitTextStroke: "1px rgba(255,255,255,0.22)",
              color: "transparent",
              position: "relative",
            }}
          >
            {/* Gradient fill layer — clipped by fill progress */}
            <span
              className="pointer-events-none absolute inset-0 overflow-hidden"
              style={{
                clipPath: `inset(0 ${100 - fillProgress * 100}% 0 0)`,
                transition: "clip-path 0.05s linear",
                WebkitTextStroke: "0px",
                background: "linear-gradient(90deg,#00d2ff,#9d50bb)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                color: "transparent",
                whiteSpace: "pre",
              }}
              aria-hidden
            >
              {char}
            </span>
            {char === " " ? "\u00A0" : char}
          </motion.span>
        ))}
      </motion.div>
    </div>
  );
}

// ─── Overlay Section (no border box) ─────────────────────────────────────────

function OverlaySection({
  title,
  description,
  start,
  end,
}: {
  title: string;
  description: string;
  start: number;
  end: number;
}) {
  const { scrollYProgress } = useScroll();

  const opacity = useTransform(scrollYProgress, [start, start + 0.06, end - 0.04, end], [0, 1, 1, 0]);
  const y = useTransform(scrollYProgress, [start, start + 0.1], [40, 0]);
  const blur = useTransform(scrollYProgress, [start, start + 0.07], [12, 0]);
  const filter = useTransform(blur, (v: number) => `blur(${v}px)`);

  // Fill gradient as we scroll through the visible range
  const rawFill = useTransform(scrollYProgress, [start + 0.03, end - 0.06], [0, 1]);
  const [fillProgress, setFillProgress] = useState(0);

  useEffect(() => {
    const unsub = rawFill.on("change", (v) => setFillProgress(Math.max(0, Math.min(1, v))));
    return unsub;
  }, [rawFill]);

  return (
    <motion.section
      style={{ opacity, y, filter }}
      className="mx-auto flex min-h-[80vh] w-[min(94%,1040px)] flex-col items-center justify-center gap-8 text-center"
    >
      {/* Giant outlined title */}
      <LetterReveal
        text={title}
        fillProgress={fillProgress}
        className="text-[clamp(2.8rem,8vw,7rem)] font-black leading-[0.96] tracking-tight"
      />

      {/* Description — fades in slightly after title */}
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-10%" }}
        transition={{ duration: 0.7, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-xl text-[15px] leading-[1.85] tracking-wide text-white/40"
      >
        {description}
      </motion.p>

      {/* Subtle horizontal rule */}
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: "-10%" }}
        transition={{ duration: 0.9, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="h-px w-24 origin-left"
        style={{ background: "linear-gradient(90deg,#00d2ff,#9d50bb)" }}
      />

      <MagneticLink href="/contact" label="Discover" />
    </motion.section>
  );
}

// ─── Scene root (inside Canvas) ──────────────────────────────────────────────

function Scene() {
  return (
    <>
      <color attach="background" args={["#050508"]} />
      {/* FogExp2 for infinite-depth feel */}
      <primitive object={new THREE.FogExp2("#050508", 0.018)} attach="fog" />

      {/* Lighting — keep minimal; stars are emissive / additive */}
      <ambientLight intensity={0.08} />
      <pointLight position={[0, 0, 4]} color="#00d2ff" intensity={6} decay={2} />
      <pointLight position={[0, 0, -10]} color="#9d50bb" intensity={4} decay={2} />

      <ScrollControls pages={4} damping={0.14}>
        <StarField />
        <TunnelRings />
      </ScrollControls>

      <CinematicEffects />
    </>
  );
}

// ─── Root Export ──────────────────────────────────────────────────────────────

export default function ServiceCard3D() {
  const { scrollYProgress } = useScroll();
  const canvasOpacity = useTransform(scrollYProgress, [0.95, 1], [1, 0]);

  return (
    <section className="relative min-h-[400vh] bg-[#050508] text-white">
      <motion.div className="pointer-events-none fixed inset-0 top-[72px] z-0" style={{ opacity: canvasOpacity }}>
        <Canvas
          camera={{ position: [0, 0, 6], fov: 50 }}
          dpr={[1, 1.5]}
          gl={{
            powerPreference: "high-performance",
            antialias: false,          // DoF+Bloom handle perceived quality
            stencil: false,
            depth: true,
          }}
        >
          <Scene />
        </Canvas>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-linear-to-b from-[#050508] via-[#050508]/80 to-transparent" />
      </motion.div>

      {/* HTML overlay — pointer-events transparent so scroll still works on canvas */}
      <div className="relative z-10 pt-16" style={{ pointerEvents: "none" }}>
        <div className="h-[25vh]" />
        {/* Re-enable pointer events only on interactive children */}
        {sections.map((s, i) => (
          <div key={i} style={{ pointerEvents: "auto" }}>
            <OverlaySection
              title={s.title}
              description={s.description}
              start={i === 0 ? 0.08 : i * 0.22 + 0.02}
              end={i === 0 ? 0.26 : i * 0.22 + 0.2}
            />
          </div>
        ))}
        <div className="h-[40vh]" />
      </div>
    </section>
  );
}
