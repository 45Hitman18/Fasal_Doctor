'use client';

import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

function FloatingPhone({ mouse }: { mouse: React.MutableRefObject<[number, number]> }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();
    
    // Bobbing + slow rotation
    meshRef.current.position.y = Math.sin(time * 1.5) * 0.15 + 0.2;
    meshRef.current.rotation.y = time * 0.5;
    
    // Mouse parallax tilt
    const targetX = (mouse.current[0] * Math.PI) / 12;
    const targetY = (mouse.current[1] * Math.PI) / 12;
    meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, targetY, 0.05);
    meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, -targetX, 0.05);
  });

  return (
    <group>
      {/* Phone Body */}
      <RoundedBox
        ref={meshRef}
        args={[0.6, 1.2, 0.06]} // width, height, depth
        radius={0.04} // corner radius
        smoothness={4}
      >
        <meshStandardMaterial
          color="#e2e8f0"
          roughness={0.1}
          metalness={0.8}
        />
        {/* Phone Screen */}
        <mesh position={[0, 0, 0.031]}>
          <planeGeometry args={[0.52, 1.12]} />
          <meshBasicMaterial color="#22c55e" />
        </mesh>
      </RoundedBox>
    </group>
  );
}

function OrbitingCards() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const time = state.clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      const radius = 1.5 + idx * 0.25;
      const speed = 0.5 + idx * 0.15;
      const angle = time * speed + idx;
      child.position.x = Math.cos(angle) * radius;
      child.position.z = Math.sin(angle) * radius;
      child.position.y = Math.sin(time + idx) * 0.3;
    });
  });

  return (
    <group ref={groupRef}>
      {[...Array(6)].map((_, i) => (
        <mesh key={i}>
          <planeGeometry args={[0.2, 0.15]} />
          <meshBasicMaterial 
            color={i % 2 === 0 ? "#ef4444" : "#22c55e"} 
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

function ParticleField() {
  const pointsRef = useRef<THREE.Points>(null);
  const particleCount = 200;
  const positions = useRef(new Float32Array(particleCount * 3));

  // Initialize particles
  useState(() => {
    for (let i = 0; i < particleCount; i++) {
      positions.current[i * 3] = (Math.random() - 0.5) * 5;     // X
      positions.current[i * 3 + 1] = Math.random() * 6 - 3;     // Y
      positions.current[i * 3 + 2] = (Math.random() - 0.5) * 5; // Z
    }
  });

  useFrame(() => {
    if (!pointsRef.current) return;
    const geom = pointsRef.current.geometry;
    const posArray = geom.attributes.position.array as Float32Array;

    for (let i = 0; i < particleCount; i++) {
      posArray[i * 3 + 1] += 0.01; // Float up
      
      // Reset when going above y > 3
      if (posArray[i * 3 + 1] > 3) {
        posArray[i * 3 + 1] = -3;
        posArray[i * 3] = (Math.random() - 0.5) * 5;
      }
    }
    geom.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions.current}
          itemSize={3}
        />
      </bufferGeometry>
      <PointMaterial
        transparent
        color="#22c55e"
        size={0.04}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

export default function Hero3D() {
  const mouse = useRef<[number, number]>([0, 0]);

  const handleMouseMove = (e: React.MouseEvent) => {
    mouse.current = [
      (e.clientX / window.innerWidth) * 2 - 1,
      -(e.clientY / window.innerHeight) * 2 + 1,
    ];
  };

  return (
    <div 
      className="w-full h-[450px] md:h-[550px] relative cursor-pointer"
      onMouseMove={handleMouseMove}
    >
      <Canvas camera={{ position: [0, 0, 4.5], fov: 45 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={1.2} color="#fffaed" />
        <pointLight position={[0, 1, 1]} intensity={2.0} color="#22c55e" />
        <FloatingPhone mouse={mouse} />
        <OrbitingCards />
        <ParticleField />
      </Canvas>
    </div>
  );
}
