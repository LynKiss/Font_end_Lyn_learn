'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { useRef } from 'react';
import type { Group, Mesh } from 'three';

const modules = [
  { color: '#2563eb', position: [-2.05, 1.0, 0.1] as const },
  { color: '#0f766e', position: [2.05, 0.9, -0.1] as const },
  { color: '#b7791f', position: [-1.7, -1.1, -0.05] as const },
  { color: '#475569', position: [1.8, -1.0, 0.12] as const },
];

function HeroHub() {
  const group = useRef<Group>(null);
  const core = useRef<Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.rotation.y = Math.sin(t * 0.28) * 0.28;
      group.current.rotation.x = Math.cos(t * 0.18) * 0.08;
    }
    if (core.current) {
      core.current.rotation.x = t * 0.45;
      core.current.rotation.y = t * 0.62;
    }
  });

  return (
    <group ref={group}>
      <mesh ref={core}>
        <octahedronGeometry args={[0.82, 1]} />
        <meshStandardMaterial color="#f8fafc" emissive="#2563eb" emissiveIntensity={0.28} roughness={0.18} metalness={0.45} />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.22, 0.018, 16, 120]} />
        <meshStandardMaterial color="#2563eb" emissive="#2563eb" emissiveIntensity={0.35} />
      </mesh>
      <mesh rotation={[0.92, 0.4, 0]}>
        <torusGeometry args={[1.82, 0.014, 16, 120]} />
        <meshStandardMaterial color="#0f766e" emissive="#0f766e" emissiveIntensity={0.28} />
      </mesh>
      <mesh rotation={[0.3, -0.62, 0.8]}>
        <torusGeometry args={[2.35, 0.012, 16, 120]} />
        <meshStandardMaterial color="#b7791f" emissive="#b7791f" emissiveIntensity={0.22} />
      </mesh>

      {modules.map((module, index) => (
        <group key={module.color} position={module.position}>
          <mesh>
            <boxGeometry args={[0.92, 0.44, 0.12]} />
            <meshStandardMaterial color="#ffffff" roughness={0.25} metalness={0.12} />
          </mesh>
          <mesh position={[-0.26, 0, 0.1]}>
            <sphereGeometry args={[0.08, 24, 24]} />
            <meshStandardMaterial color={module.color} emissive={module.color} emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0.18, 0, 0.1]}>
            <boxGeometry args={[0.34 + index * 0.04, 0.055, 0.04]} />
            <meshStandardMaterial color={module.color} emissive={module.color} emissiveIntensity={0.25} />
          </mesh>
        </group>
      ))}

      {Array.from({ length: 26 }).map((_, index) => {
        const angle = (index / 26) * Math.PI * 2;
        const radius = 3.05 + (index % 3) * 0.22;
        return (
          <mesh key={index} position={[Math.cos(angle) * radius, Math.sin(angle) * radius * 0.62, -0.7]}>
            <boxGeometry args={[0.032, 0.18 + (index % 3) * 0.06, 0.032]} />
            <meshStandardMaterial color={index % 3 === 0 ? '#2563eb' : index % 3 === 1 ? '#0f766e' : '#b7791f'} />
          </mesh>
        );
      })}
    </group>
  );
}

export default function HeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 0.1, 5.4], fov: 43 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
    >
      <ambientLight intensity={0.78} />
      <directionalLight position={[3, 4, 5]} intensity={1.5} />
      <pointLight position={[-4, 2, 2]} intensity={0.7} color="#0f766e" />
      <pointLight position={[3, -3, 2]} intensity={0.65} color="#b7791f" />
      <HeroHub />
      <Sparkles count={48} scale={6.5} size={1.6} speed={0.25} color="#64748b" />
    </Canvas>
  );
}
