'use client';

import { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface Dice3DProps {
  value: number;
  rolling: boolean;
  onClick: () => void;
  disabled: boolean;
}

// Dice face dot positions for each face value
const DOT_POSITIONS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-0.22, -0.22], [0.22, 0.22]],
  3: [[-0.22, -0.22], [0, 0], [0.22, 0.22]],
  4: [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]],
  5: [[-0.22, -0.22], [0.22, -0.22], [0, 0], [-0.22, 0.22], [0.22, 0.22]],
  6: [[-0.22, -0.28], [0.22, -0.28], [-0.22, 0], [0.22, 0], [-0.22, 0.28], [0.22, 0.28]],
};

// Rotation to show each face value on top
const FACE_ROTATIONS: Record<number, [number, number, number]> = {
  1: [0, 0, 0],
  2: [Math.PI / 2, 0, 0],
  3: [0, 0, -Math.PI / 2],
  4: [0, 0, Math.PI / 2],
  5: [-Math.PI / 2, 0, 0],
  6: [Math.PI, 0, 0],
};

export function Dice3D({ value, rolling, onClick, disabled }: Dice3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const spinRef = useRef({ vx: 0, vy: 0, vz: 0 });
  const [hovered, setHovered] = useState(false);
  const targetRotation = useRef(new THREE.Euler(...FACE_ROTATIONS[value]));

  useEffect(() => {
    if (rolling) {
      spinRef.current = {
        vx: (Math.random() - 0.5) * 20,
        vy: (Math.random() - 0.5) * 20,
        vz: (Math.random() - 0.5) * 20,
      };
    } else {
      spinRef.current = { vx: 0, vy: 0, vz: 0 };
      targetRotation.current.set(...FACE_ROTATIONS[value]);
    }
  }, [rolling, value]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    if (rolling) {
      spinRef.current.vx *= 0.95;
      spinRef.current.vy *= 0.95;
      spinRef.current.vz *= 0.95;
      groupRef.current.rotation.x += spinRef.current.vx * delta;
      groupRef.current.rotation.y += spinRef.current.vy * delta;
      groupRef.current.rotation.z += spinRef.current.vz * delta;
    } else {
      // Smooth snap to correct face
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x, targetRotation.current.x, delta * 5
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y, targetRotation.current.y, delta * 5
      );
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z, targetRotation.current.z, delta * 5
      );
    }

    // Hover bob
    if (hovered && !disabled) {
      groupRef.current.position.y = 0.55 + Math.sin(Date.now() * 0.004) * 0.05;
    } else {
      groupRef.current.position.y = 0.5;
    }
  });

  const size = 0.45;

  return (
    <group
      ref={groupRef}
      position={[0, 0.5, 0]}
      onClick={(e) => {
        e.stopPropagation();
        if (!disabled) onClick();
      }}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* Dice body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[size, size, size]} />
        <meshStandardMaterial
          color={disabled ? '#888888' : hovered ? '#eeeeee' : '#ffffff'}
          roughness={0.15}
          metalness={0.1}
        />
      </mesh>

      {/* Dots on top face (value) */}
      {(DOT_POSITIONS[value] || []).map(([dx, dy], i) => (
        <mesh key={i} position={[dx * size, size / 2 + 0.01, dy * size]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshStandardMaterial color="#222222" roughness={0.8} />
        </mesh>
      ))}

      {/* Bottom face dots (always 7 - current = opposite) */}
      {(DOT_POSITIONS[7 - value] || []).map(([dx, dy], i) => (
        <mesh key={`bot-${i}`} position={[dx * size, -size / 2 - 0.01, dy * size]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshStandardMaterial color="#222222" roughness={0.8} />
        </mesh>
      ))}

      {/* Glow when clickable */}
      {!disabled && (
        <mesh>
          <boxGeometry args={[size + 0.06, size + 0.06, size + 0.06]} />
          <meshStandardMaterial
            color="#4488ff"
            transparent
            opacity={hovered ? 0.2 : 0.05}
            side={THREE.BackSide}
          />
        </mesh>
      )}
    </group>
  );
}
