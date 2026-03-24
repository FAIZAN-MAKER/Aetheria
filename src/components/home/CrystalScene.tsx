"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import {
  MeshDistortMaterial,
  Environment,
  ContactShadows,
} from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";
import type { Mesh } from "three";

function Crystal() {
  const meshRef = useRef<Mesh>(null);

  // Track smoothed mouse position
  const mouse = useRef({ x: 0, y: 0 });
  const smoothed = useRef({ x: 0, y: 0 });

  useFrame(({ clock, pointer }) => {
    const t = clock.getElapsedTime();
    if (!meshRef.current) return;

    // Update target mouse (pointer is -1..1 NDC)
    mouse.current.x = pointer.x;
    mouse.current.y = pointer.y;

    // Lerp for smooth follow — 5% per frame at 60fps
    smoothed.current.x += (mouse.current.x - smoothed.current.x) * 0.05;
    smoothed.current.y += (mouse.current.y - smoothed.current.y) * 0.05;

    // Gentle auto-rotation base
    meshRef.current.rotation.x =
      THREE.MathUtils.lerp(meshRef.current.rotation.x, smoothed.current.y * 0.45 + t * 0.12, 0.06);
    meshRef.current.rotation.y =
      THREE.MathUtils.lerp(meshRef.current.rotation.y, smoothed.current.x * 0.45 + t * 0.22, 0.06);

    // Hover float
    meshRef.current.position.y = Math.sin(t * 1.2) * 0.22;
  });

  return (
    <mesh ref={meshRef} castShadow>
      <icosahedronGeometry args={[1.55, 20]} />
      <MeshDistortMaterial
        color="#93f7ff"
        roughness={0.04}
        metalness={0.88}
        clearcoat={1}
        clearcoatRoughness={0}
        distort={0.42}
        speed={2.2}
        envMapIntensity={2.2}
        transmission={0.96}
        thickness={0.7}
        ior={1.6}
        transparent
        opacity={0.92}
      />
    </mesh>
  );
}

export default function CrystalScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 4.8], fov: 50 }}
      dpr={[1, 1.5]} // cap DPR for 60fps performance
      gl={{ antialias: true, alpha: false }}
    >
      <color attach="background" args={["#050508"]} />
      <fog attach="fog" args={["#050508", 6, 16]} />

      {/* Premium IBL lighting replaces point lights */}
      <Environment preset="city" />

      {/* Subtle accent fill lights for the cyan/purple brand palette */}
      <pointLight position={[4, 4, 5]} color="#00d2ff" intensity={18} />
      <pointLight position={[-4, -3, 3]} color="#9d50bb" intensity={12} />

      <Crystal />

      {/* Grounded shadow beneath the crystal */}
      <ContactShadows
        position={[0, -2.2, 0]}
        opacity={0.55}
        scale={5}
        blur={2.4}
        far={4}
        color="#00d2ff"
      />
    </Canvas>
  );
}
