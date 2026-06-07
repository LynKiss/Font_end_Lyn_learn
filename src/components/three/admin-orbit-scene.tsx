'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Line, Sparkles, Text } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import type { Group } from 'three';

const nodes = [
  { label: 'CMS', color: '#2563eb', pos: [-1.9, 0.75, 0] as const },
  { label: 'SRS', color: '#0f766e', pos: [1.85, 0.65, -0.1] as const },
  { label: 'AI', color: '#b7791f', pos: [-1.45, -1.0, 0.1] as const },
  { label: 'XP', color: '#475569', pos: [1.35, -1.05, 0] as const },
];

function AdminOrbit() {
  const ref = useRef<Group>(null);
  const lines = useMemo(
    () => nodes.map((node) => [[0, 0, 0], node.pos] as [[number, number, number], readonly [number, number, number]]),
    [],
  );

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.28) * 0.25;
      ref.current.rotation.x = Math.cos(state.clock.elapsedTime * 0.18) * 0.08;
    }
  });

  return (
    <group ref={ref}>
      <mesh>
        <icosahedronGeometry args={[0.68, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.2} metalness={0.36} emissive="#2563eb" emissiveIntensity={0.18} />
      </mesh>
      {[1.2, 1.72, 2.24].map((radius, index) => (
        <mesh key={radius} rotation={[Math.PI / 2 + index * 0.3, index * 0.45, 0]}>
          <torusGeometry args={[radius, 0.008, 12, 120]} />
          <meshStandardMaterial color={index === 0 ? '#2563eb' : index === 1 ? '#0f766e' : '#b7791f'} emissiveIntensity={0.2} />
        </mesh>
      ))}
      {lines.map((points, index) => (
        <Line key={index} points={points as [number, number, number][]} color="#94a3b8" lineWidth={1} transparent opacity={0.55} />
      ))}
      {nodes.map((node, index) => (
        <Float key={node.label} speed={1 + index * 0.12} floatIntensity={0.3} rotationIntensity={0.2}>
          <group position={node.pos}>
            <mesh>
              <boxGeometry args={[0.72, 0.42, 0.08]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.28} metalness={0.1} />
            </mesh>
            <mesh position={[-0.24, 0, 0.07]}>
              <sphereGeometry args={[0.055, 18, 18]} />
              <meshStandardMaterial color={node.color} emissive={node.color} emissiveIntensity={0.4} />
            </mesh>
            <Text position={[0.1, 0, 0.08]} fontSize={0.1} color="#0f172a" anchorX="center" anchorY="middle">
              {node.label}
            </Text>
          </group>
        </Float>
      ))}
    </group>
  );
}

export default function AdminOrbitScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5.2], fov: 42 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
    >
      <ambientLight intensity={0.8} />
      <directionalLight position={[3, 3, 4]} intensity={1.4} />
      <pointLight position={[-3, 2, 2]} intensity={0.6} color="#0f766e" />
      <pointLight position={[3, -2, 2]} intensity={0.45} color="#b7791f" />
      <AdminOrbit />
      <Sparkles count={36} scale={5.5} size={1.4} speed={0.25} color="#64748b" />
    </Canvas>
  );
}
