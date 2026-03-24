"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom, DepthOfField } from "@react-three/postprocessing";
import { useMemo, useRef } from "react";
import { useScroll, useSpring } from "framer-motion";
import * as THREE from "three";
import { damp, dampC } from "maath/easing";

const HELIX_ROWS = 52;
const STRAND_RADIUS = 0.97;
const PARTICLE_COUNT = 420;

const CYAN = new THREE.Color("#00d2ff");
const VIOLET = new THREE.Color("#9d50bb");
const WHITE = new THREE.Color("#ffffff");
const _color = new THREE.Color();
const _mat4 = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _axisY = new THREE.Vector3(0, 1, 0);

function DnaHelix({ activeIndex }: { activeIndex: number }) {
  const strandARef = useRef<THREE.InstancedMesh>(null);
  const strandBRef = useRef<THREE.InstancedMesh>(null);
  const rungsRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  const { scrollYProgress } = useScroll();
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 60, damping: 24, mass: 0.5 });

  const helixData = useMemo(() =>
    Array.from({ length: HELIX_ROWS }, (_, i) => {
      const t = i * 0.32;
      const y = (i - HELIX_ROWS / 2) * 0.22;
      return {
        y,
        xA: Math.sin(t) * STRAND_RADIUS,
        zA: Math.cos(t) * STRAND_RADIUS,
        xB: Math.sin(t + Math.PI) * STRAND_RADIUS,
        zB: Math.cos(t + Math.PI) * STRAND_RADIUS,
      };
    }), []);

  const rungLength = STRAND_RADIUS * 2;

  useFrame((state, delta) => {
    if (!groupRef.current || !strandARef.current || !strandBRef.current || !rungsRef.current) return;

    const t = state.clock.elapsedTime;
    const progress = smoothScroll.get();
    const targetSpeedMult = activeIndex >= 0 ? 1.35 : 1.0;
    const rotY = t * (0.33 * targetSpeedMult) + progress * 1.2;
    const rotX = Math.sin(t * 0.35) * 0.12;

    damp(groupRef.current.rotation, "y", rotY, 0.18, delta);
    damp(groupRef.current.rotation, "x", rotX, 0.22, delta);
    damp(groupRef.current.position, "y", -progress * 2.4, 0.12, delta);
    damp(groupRef.current.position, "x", Math.sin(progress * Math.PI * 2) * 0.35, 0.08, delta);

    const targetColorA = activeIndex === 1 ? VIOLET : CYAN;
    const targetColorB = activeIndex === 1 ? CYAN : VIOLET;
    const emissiveTarget = activeIndex === 1 ? VIOLET : CYAN;
    const pulseIntensityA = activeIndex === 0 ? 2.6 : 1.5;
    const pulseIntensityB = activeIndex === 1 ? 2.6 : 1.5;

    helixData.forEach((p, i) => {
      _scale.set(1, 1, 1);

      _pos.set(p.xA, p.y, p.zA);
      _quat.identity();
      _mat4.compose(_pos, _quat, _scale);
      strandARef.current!.setMatrixAt(i, _mat4);

      _color.copy(CYAN);
      dampC(_color, targetColorA, 0.08, delta);
      strandARef.current!.setColorAt(i, _color);

      _pos.set(p.xB, p.y, p.zB);
      _mat4.compose(_pos, _quat, _scale);
      strandBRef.current!.setMatrixAt(i, _mat4);

      _color.copy(VIOLET);
      dampC(_color, targetColorB, 0.08, delta);
      strandBRef.current!.setColorAt(i, _color);

      const cx = (p.xA + p.xB) / 2;
      const cz = (p.zA + p.zB) / 2;
      const angle = Math.atan2(p.xB - p.xA, p.zB - p.zA);
      _pos.set(cx, p.y, cz);
      _quat.setFromAxisAngle(_axisY, angle);
      _mat4.compose(_pos, _quat, _scale);
      rungsRef.current!.setMatrixAt(i, _mat4);
    });

    strandARef.current.instanceMatrix.needsUpdate = true;
    strandBRef.current.instanceMatrix.needsUpdate = true;
    rungsRef.current.instanceMatrix.needsUpdate = true;
    if (strandARef.current.instanceColor) strandARef.current.instanceColor.needsUpdate = true;
    if (strandBRef.current.instanceColor) strandBRef.current.instanceColor.needsUpdate = true;

    const aMatRef = strandARef.current.material as THREE.MeshStandardMaterial;
    const bMatRef = strandBRef.current.material as THREE.MeshStandardMaterial;
    const rMatRef = rungsRef.current.material as THREE.MeshStandardMaterial;

    dampC(aMatRef.emissive, emissiveTarget, 0.1, delta);
    aMatRef.emissiveIntensity = THREE.MathUtils.lerp(aMatRef.emissiveIntensity, pulseIntensityA, delta * 3);
    dampC(bMatRef.emissive, emissiveTarget, 0.1, delta);
    bMatRef.emissiveIntensity = THREE.MathUtils.lerp(bMatRef.emissiveIntensity, pulseIntensityB, delta * 3);
    dampC(rMatRef.emissive, emissiveTarget, 0.1, delta);
  });

  return (
    <group ref={groupRef}>
      <instancedMesh ref={strandARef} args={[undefined, undefined, HELIX_ROWS]} castShadow>
        <sphereGeometry args={[0.08, 18, 18]} />
        <meshStandardMaterial
          vertexColors
          emissive={CYAN}
          emissiveIntensity={1.6}
          roughness={0.08}
          metalness={0.45}
          toneMapped={false}
        />
      </instancedMesh>

      <instancedMesh ref={strandBRef} args={[undefined, undefined, HELIX_ROWS]}>
        <sphereGeometry args={[0.08, 18, 18]} />
        <meshStandardMaterial
          vertexColors
          emissive={VIOLET}
          emissiveIntensity={1.6}
          roughness={0.08}
          metalness={0.45}
          toneMapped={false}
        />
      </instancedMesh>

      <instancedMesh ref={rungsRef} args={[undefined, undefined, HELIX_ROWS]}>
        <cylinderGeometry args={[0.012, 0.012, rungLength, 8]} />
        <meshStandardMaterial
          color={WHITE}
          emissive={CYAN}
          emissiveIntensity={0.55}
          opacity={0.42}
          transparent
          toneMapped={false}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  );
}

function BioDust({ activeIndex }: { activeIndex: number }) {
  const ref = useRef<THREE.Points>(null);
  const { scrollYProgress } = useScroll();
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 50, damping: 20, mass: 0.6 });

  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 1.4 + Math.random() * 2.2;
      positions[i3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = (Math.random() - 0.5) * 12;
      positions[i3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const t = Math.random();
      colors[i3] = t < 0.5 ? 0 : 0.61;
      colors[i3 + 1] = t < 0.5 ? 0.82 : 0.31;
      colors[i3 + 2] = 1.0;
    }
    return { positions, colors };
  }, []);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [positions, colors]);

  const material = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.038,
        vertexColors: true,
        transparent: true,
        opacity: 0.55,
        sizeAttenuation: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useFrame((state, delta) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const scroll = smoothScroll.get();
    ref.current.rotation.y = t * 0.04 + scroll * 0.8;
    ref.current.rotation.x = Math.sin(t * 0.12) * 0.06 + scroll * 0.2;
    damp(ref.current.position, "y", scroll * -1.2, 0.15, delta);
    material.opacity = THREE.MathUtils.lerp(material.opacity, activeIndex >= 0 ? 0.65 : 0.45, delta * 2);
  });

  return <points ref={ref} geometry={geometry} material={material} />;
}

function Lights({ activeIndex }: { activeIndex: number }) {
  const lightARef = useRef<THREE.PointLight>(null);
  const lightBRef = useRef<THREE.PointLight>(null);

  useFrame((_, delta) => {
    if (!lightARef.current || !lightBRef.current) return;
    const targetA = activeIndex === 1 ? VIOLET : CYAN;
    const targetB = activeIndex === 1 ? CYAN : VIOLET;
    const targetIntA = activeIndex >= 0 ? 90 : 65;
    const targetIntB = activeIndex >= 0 ? 70 : 50;
    dampC(lightARef.current.color, targetA, 0.08, delta);
    dampC(lightBRef.current.color, targetB, 0.08, delta);
    damp(lightARef.current, "intensity", targetIntA, 0.1, delta);
    damp(lightBRef.current, "intensity", targetIntB, 0.1, delta);
  });

  return (
    <>
      <pointLight ref={lightARef} position={[3, 3, 3]} color={CYAN} intensity={65} decay={2} />
      <pointLight ref={lightBRef} position={[-3, -3, 2]} color={VIOLET} intensity={50} decay={2} />
    </>
  );
}

function CinematicEffects() {
  const { size } = useThree();
  const isMobile = size.width < 768;
  return (
    <EffectComposer multisampling={isMobile ? 0 : 2}>
      <DepthOfField
        focusDistance={0.0}
        focalLength={0.08}
        bokehScale={isMobile ? 2 : 4}
        height={isMobile ? 360 : 680}
      />
      <Bloom
        luminanceThreshold={0.18}
        luminanceSmoothing={0.92}
        intensity={isMobile ? 0.9 : 1.5}
        mipmapBlur
      />
    </EffectComposer>
  );
}

export default function DnaScene({ activeIndex }: { activeIndex: number }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 48 }}
      dpr={[1, 1.5]}
      gl={{
        powerPreference: "high-performance",
        antialias: false,
        stencil: false,
      }}
    >
      <color attach="background" args={["#050508"]} />
      <primitive object={new THREE.FogExp2("#050508", 0.022)} attach="fog" />
      <ambientLight intensity={0.12} />
      <Lights activeIndex={activeIndex} />
      <DnaHelix activeIndex={activeIndex} />
      <BioDust activeIndex={activeIndex} />
      <CinematicEffects />
    </Canvas>
  );
}
