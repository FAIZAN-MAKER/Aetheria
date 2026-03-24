"use client";

import { Canvas, useFrame, useThree, extend } from "@react-three/fiber";
import { Environment, MeshDistortMaterial, Sparkles } from "@react-three/drei";
import { Bloom, EffectComposer, Vignette, ChromaticAberration } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { useEffect, useRef, useState, useMemo } from "react";
import { damp, dampC } from "maath/easing";
import * as THREE from "three";
import { useSpring, animated } from "@react-spring/three";

const CYAN = new THREE.Color("#00d2ff");
const PURPLE = new THREE.Color("#9d50bb");
const BLEND = new THREE.Color("#4ca8df");
const IDLE = new THREE.Color("#1a8ccc");
const WHITE = new THREE.Color("#ffffff");

function CameraRig({ isSubmitted }: { isSubmitted: boolean }) {
  const { camera } = useThree();
  const t = useRef(0);
  const hasOrbited = useRef(false);

  useFrame((state, delta) => {
    t.current += delta;

    if (!hasOrbited.current) {
      const progress = Math.min(t.current / 3.2, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      camera.position.x = THREE.MathUtils.lerp(2.5, 0, ease);
      camera.position.z = THREE.MathUtils.lerp(7, 4.5, ease);
      camera.lookAt(0, 0, 0);
      if (progress >= 1) hasOrbited.current = true;
    } else {
      const idleX = Math.sin(t.current * 0.15) * 0.4;
      const idleY = Math.cos(t.current * 0.1) * 0.2;
      damp(camera.position, "x", isSubmitted ? 0 : idleX, 0.5, delta);
      damp(camera.position, "y", isSubmitted ? 0 : idleY, 0.5, delta);
      camera.lookAt(0, 0, 0);
    }
  });

  return null;
}

function Monolith({
  activeIndex,
  isSubmitted,
}: {
  activeIndex: number;
  isSubmitted: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const coreMatRef = useRef<any>(null);
  const shellMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const pointARef = useRef<THREE.PointLight>(null);
  const pointBRef = useRef<THREE.PointLight>(null);
  const pointCRef = useRef<THREE.PointLight>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const implodePhase = useRef(false);
  const bangPhase = useRef(false);
  const phaseTimer = useRef(0);

  useEffect(() => {
    if (isSubmitted) {
      implodePhase.current = true;
      phaseTimer.current = 0;
      setTimeout(() => {
        implodePhase.current = false;
        bangPhase.current = true;
      }, 600);
    }
  }, [isSubmitted]);

  const targetColor = useMemo(() => {
    if (activeIndex === 0) return CYAN;
    if (activeIndex === 1) return PURPLE;
    if (activeIndex === 2) return BLEND;
    return IDLE;
  }, [activeIndex]);

  useFrame((state, delta) => {
    if (!groupRef.current || !coreMatRef.current || !shellMatRef.current || !pointARef.current || !pointBRef.current || !pointCRef.current) return;

    phaseTimer.current += delta;
    const t = state.clock.elapsedTime;
    const isActive = activeIndex >= 0;

    const heartbeatFreq = isActive ? 2.8 : 1.1;
    const heartbeatAmp = isActive ? 0.14 : 0.06;
    const heartbeat = Math.sin(t * heartbeatFreq) * heartbeatAmp + Math.sin(t * heartbeatFreq * 2) * (heartbeatAmp * 0.4);

    let targetScale = 1.8 + heartbeat;
    let targetDistort = 0.38 + Math.sin(t * 1.4) * 0.06;
    let targetSpeed = isActive ? 5.5 : 3.2;
    let targetEmissive = isActive ? 1.4 : 0.7;
    let targetShellOpacity = isActive ? 0.12 : 0.05;

    if (implodePhase.current) {
      targetScale = THREE.MathUtils.lerp(targetScale, 0.1, Math.min(phaseTimer.current * 1.8, 1));
      targetDistort = 1.2;
      targetSpeed = 18;
      targetEmissive = 4.0;
    } else if (bangPhase.current) {
      targetScale = 16;
      targetDistort = 0.02;
      targetSpeed = 0.5;
      targetEmissive = 3.5;
      targetShellOpacity = 0.0;
    }

    const targetY = isSubmitted ? 0 : Math.sin(t * 0.85) * 0.22;
    damp(groupRef.current.position, "y", targetY, 0.2, delta);
    damp(groupRef.current.rotation, "y", t * (isSubmitted ? 0.08 : 0.22), 0.15, delta);
    damp(groupRef.current.scale, "x", targetScale, isSubmitted ? 0.08 : 0.18, delta);
    damp(groupRef.current.scale, "y", targetScale, isSubmitted ? 0.08 : 0.18, delta);
    damp(groupRef.current.scale, "z", targetScale, isSubmitted ? 0.08 : 0.18, delta);

    dampC(coreMatRef.current.color, bangPhase.current ? WHITE : targetColor, 0.14, delta);
    dampC(coreMatRef.current.emissive, bangPhase.current ? WHITE : targetColor, 0.1, delta);
    damp(coreMatRef.current, "emissiveIntensity", targetEmissive, 0.18, delta);
    damp(shellMatRef.current, "opacity", targetShellOpacity, 0.22, delta);
    damp(coreMatRef.current, "distort", targetDistort, 0.2, delta);
    damp(coreMatRef.current, "speed", targetSpeed, 0.18, delta);

    dampC(pointARef.current.color, targetColor, 0.1, delta);
    dampC(pointBRef.current.color, targetColor, 0.1, delta);
    dampC(pointCRef.current.color, targetColor, 0.1, delta);
    damp(pointARef.current, "intensity", bangPhase.current ? 300 : isActive ? 80 : 40, 0.15, delta);
    damp(pointBRef.current, "intensity", bangPhase.current ? 200 : isActive ? 55 : 28, 0.15, delta);
    damp(pointCRef.current, "intensity", bangPhase.current ? 150 : isActive ? 40 : 18, 0.15, delta);

    if (ringRef.current && ringMatRef.current) {
      const ringPulse = Math.sin(t * 2.2) * 0.3 + 1.0;
      ringRef.current.rotation.x = t * 0.3;
      ringRef.current.rotation.z = t * 0.18;
      damp(ringMatRef.current, "opacity", isActive ? 0.18 * ringPulse : 0.06, 0.2, delta);
    }
  });

  return (
    <>
      <ambientLight intensity={0.08} />
      <pointLight ref={pointARef} position={[3, 2.5, 3]} decay={2} />
      <pointLight ref={pointBRef} position={[-3, -2, 2]} decay={2} />
      <pointLight ref={pointCRef} position={[0, 4, -2]} decay={2} />

      <group ref={groupRef}>
        <mesh ref={meshRef}>
          <icosahedronGeometry args={[1, 48]} />
          <MeshDistortMaterial
            ref={coreMatRef}
            metalness={0.95}
            roughness={0.02}
            distort={0.38}
            speed={3.2}
            toneMapped={false}
            envMapIntensity={2.2}
          />
        </mesh>

        <mesh scale={1.22}>
          <icosahedronGeometry args={[1, 8]} />
          <meshBasicMaterial
            ref={shellMatRef}
            color="#00d2ff"
            transparent
            opacity={0.05}
            wireframe
            depthWrite={false}
          />
        </mesh>

        <mesh ref={ringRef} scale={2.1}>
          <torusGeometry args={[1, 0.003, 8, 96]} />
          <meshBasicMaterial
            ref={ringMatRef}
            color="#00d2ff"
            transparent
            opacity={0.06}
            depthWrite={false}
          />
        </mesh>
      </group>

      <Sparkles
        count={60}
        scale={6}
        size={0.6}
        speed={0.3}
        opacity={activeIndex >= 0 ? 0.7 : 0.2}
        color={activeIndex === 1 ? "#9d50bb" : "#00d2ff"}
      />

      <EffectComposer multisampling={0} disableNormalPass>
        <Bloom
          luminanceThreshold={0.15}
          mipmapBlur
          intensity={activeIndex >= 0 ? 2.4 : 1.4}
          levels={8}
        />
        <ChromaticAberration
          blendFunction={BlendFunction.NORMAL}
          offset={new THREE.Vector2(activeIndex >= 0 ? 0.0018 : 0.0006, activeIndex >= 0 ? 0.0018 : 0.0006)}
          radialModulation={false}
          modulationOffset={0}
        />
        <Vignette eskil={false} offset={0.08} darkness={0.85} />
      </EffectComposer>
    </>
  );
}

function Scene({ activeIndex, isSubmitted }: { activeIndex: number; isSubmitted: boolean }) {
  const { gl } = useThree();

  useEffect(() => {
    gl.toneMappingExposure = isSubmitted ? 2.2 : 1.0;
  }, [gl, isSubmitted]);

  return (
    <>
      <color attach="background" args={["#050508"]} />
      <fogExp2 attach="fog" args={["#050508", 0.04]} />
      <Environment preset="city" />
      <CameraRig isSubmitted={isSubmitted} />
      <Monolith activeIndex={activeIndex} isSubmitted={isSubmitted} />
    </>
  );
}

export default function ContactScene({
  activeIndex,
  isSubmitted,
}: {
  activeIndex: number;
  isSubmitted: boolean;
}) {
  return (
    <Canvas
      camera={{ position: [2.5, 0, 7], fov: 42 }}
      dpr={[1, 1.5]}
      gl={{
        antialias: false,
        powerPreference: "high-performance",
        stencil: false,
        depth: true,
      }}
    >
      <Scene activeIndex={activeIndex} isSubmitted={isSubmitted} />
    </Canvas>
  );
}
