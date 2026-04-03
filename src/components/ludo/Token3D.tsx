'use client';

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  PlayerColor, PLAYER_HEX, PLAYER_DARK_HEX,
  TRACK, HOME_COLS_CORRECTED, YARD_POSITIONS, CENTER_POS,
  TRACK_LENGTH, gridTo3D, getTrackPos,
} from '@/lib/ludo-constants';
import { TokenState } from '@/store/gameStore';

// ─── Mouse (RED) ──────────────────────────────────────────────────────────────
// Round body, round ears, thin tail, pink coloring
function MouseFigure({ color, dark }: { color: string; dark: string }) {
  return (
    <group>
      {/* body */}
      <mesh castShadow position={[0, 0.22, 0]}>
        <sphereGeometry args={[0.22, 14, 12]} />
        <meshStandardMaterial color={color} roughness={0.75} metalness={0.05} />
      </mesh>
      {/* head */}
      <mesh castShadow position={[0, 0.52, 0.1]}>
        <sphereGeometry args={[0.155, 12, 10]} />
        <meshStandardMaterial color={color} roughness={0.75} metalness={0.05} />
      </mesh>
      {/* left ear */}
      <mesh castShadow position={[-0.1, 0.68, 0.06]}>
        <sphereGeometry args={[0.075, 10, 8]} />
        <meshStandardMaterial color={color} roughness={0.7} metalness={0.04} />
      </mesh>
      <mesh castShadow position={[-0.1, 0.68, 0.06]}>
        <sphereGeometry args={[0.048, 8, 6]} />
        <meshStandardMaterial color="#ffb0c0" roughness={0.6} metalness={0} />
      </mesh>
      {/* right ear */}
      <mesh castShadow position={[0.1, 0.68, 0.06]}>
        <sphereGeometry args={[0.075, 10, 8]} />
        <meshStandardMaterial color={color} roughness={0.7} metalness={0.04} />
      </mesh>
      <mesh castShadow position={[0.1, 0.68, 0.06]}>
        <sphereGeometry args={[0.048, 8, 6]} />
        <meshStandardMaterial color="#ffb0c0" roughness={0.6} metalness={0} />
      </mesh>
      {/* eyes */}
      <mesh position={[-0.055, 0.535, 0.148]}>
        <sphereGeometry args={[0.022, 7, 7]} />
        <meshStandardMaterial color="#111111" roughness={0.2} metalness={0.1} />
      </mesh>
      <mesh position={[0.055, 0.535, 0.148]}>
        <sphereGeometry args={[0.022, 7, 7]} />
        <meshStandardMaterial color="#111111" roughness={0.2} metalness={0.1} />
      </mesh>
      {/* nose */}
      <mesh position={[0, 0.505, 0.17]}>
        <sphereGeometry args={[0.018, 6, 5]} />
        <meshStandardMaterial color="#ff6080" roughness={0.5} metalness={0} />
      </mesh>
      {/* tail — thin curved cylinder */}
      <mesh castShadow position={[0, 0.16, -0.21]} rotation={[0.55, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.006, 0.3, 6]} />
        <meshStandardMaterial color={dark} roughness={0.7} metalness={0.05} />
      </mesh>
    </group>
  );
}

// ─── Cat (YELLOW) ─────────────────────────────────────────────────────────────
// Pointed ears, curling tail, orange coloring
function CatFigure({ color, dark }: { color: string; dark: string }) {
  return (
    <group>
      {/* body */}
      <mesh castShadow position={[0, 0.21, 0]}>
        <sphereGeometry args={[0.21, 14, 12]} />
        <meshStandardMaterial color={color} roughness={0.75} metalness={0.04} />
      </mesh>
      {/* head */}
      <mesh castShadow position={[0, 0.49, 0.09]}>
        <sphereGeometry args={[0.155, 12, 10]} />
        <meshStandardMaterial color={color} roughness={0.75} metalness={0.04} />
      </mesh>
      {/* left pointed ear */}
      <mesh castShadow position={[-0.1, 0.65, 0.07]} rotation={[0, 0, -0.35]}>
        <coneGeometry args={[0.055, 0.13, 8]} />
        <meshStandardMaterial color={color} roughness={0.72} metalness={0.03} />
      </mesh>
      <mesh castShadow position={[-0.1, 0.65, 0.07]} rotation={[0, 0, -0.35]}>
        <coneGeometry args={[0.03, 0.08, 6]} />
        <meshStandardMaterial color="#ffb0a0" roughness={0.6} metalness={0} />
      </mesh>
      {/* right pointed ear */}
      <mesh castShadow position={[0.1, 0.65, 0.07]} rotation={[0, 0, 0.35]}>
        <coneGeometry args={[0.055, 0.13, 8]} />
        <meshStandardMaterial color={color} roughness={0.72} metalness={0.03} />
      </mesh>
      <mesh castShadow position={[0.1, 0.65, 0.07]} rotation={[0, 0, 0.35]}>
        <coneGeometry args={[0.03, 0.08, 6]} />
        <meshStandardMaterial color="#ffb0a0" roughness={0.6} metalness={0} />
      </mesh>
      {/* eyes */}
      <mesh position={[-0.055, 0.505, 0.145]}>
        <sphereGeometry args={[0.022, 7, 7]} />
        <meshStandardMaterial color="#1a5a10" roughness={0.2} metalness={0.05} />
      </mesh>
      <mesh position={[0.055, 0.505, 0.145]}>
        <sphereGeometry args={[0.022, 7, 7]} />
        <meshStandardMaterial color="#1a5a10" roughness={0.2} metalness={0.05} />
      </mesh>
      {/* nose */}
      <mesh position={[0, 0.478, 0.165]}>
        <sphereGeometry args={[0.016, 6, 5]} />
        <meshStandardMaterial color="#ff8060" roughness={0.5} metalness={0} />
      </mesh>
      {/* curling tail */}
      <mesh castShadow position={[0.16, 0.15, -0.19]} rotation={[-0.3, 0.6, 0.4]}>
        <torusGeometry args={[0.12, 0.016, 6, 20, Math.PI * 1.4]} />
        <meshStandardMaterial color={dark} roughness={0.7} metalness={0.04} />
      </mesh>
    </group>
  );
}

// ─── Rabbit (BLUE) ────────────────────────────────────────────────────────────
// Long upright ears, round body, pom tail, blue coloring
function RabbitFigure({ color, dark }: { color: string; dark: string }) {
  return (
    <group>
      {/* body */}
      <mesh castShadow position={[0, 0.22, 0]}>
        <sphereGeometry args={[0.22, 14, 12]} />
        <meshStandardMaterial color={color} roughness={0.8} metalness={0.03} />
      </mesh>
      {/* head */}
      <mesh castShadow position={[0, 0.52, 0.08]}>
        <sphereGeometry args={[0.155, 12, 10]} />
        <meshStandardMaterial color={color} roughness={0.8} metalness={0.03} />
      </mesh>
      {/* left long ear */}
      <mesh castShadow position={[-0.085, 0.75, 0.04]} rotation={[0.1, 0, -0.12]}>
        <capsuleGeometry args={[0.038, 0.21, 6, 10]} />
        <meshStandardMaterial color={color} roughness={0.78} metalness={0.03} />
      </mesh>
      <mesh castShadow position={[-0.085, 0.75, 0.04]} rotation={[0.1, 0, -0.12]}>
        <capsuleGeometry args={[0.02, 0.16, 4, 8]} />
        <meshStandardMaterial color="#ffaacc" roughness={0.65} metalness={0} />
      </mesh>
      {/* right long ear */}
      <mesh castShadow position={[0.085, 0.75, 0.04]} rotation={[0.1, 0, 0.12]}>
        <capsuleGeometry args={[0.038, 0.21, 6, 10]} />
        <meshStandardMaterial color={color} roughness={0.78} metalness={0.03} />
      </mesh>
      <mesh castShadow position={[0.085, 0.75, 0.04]} rotation={[0.1, 0, 0.12]}>
        <capsuleGeometry args={[0.02, 0.16, 4, 8]} />
        <meshStandardMaterial color="#ffaacc" roughness={0.65} metalness={0} />
      </mesh>
      {/* eyes */}
      <mesh position={[-0.055, 0.535, 0.145]}>
        <sphereGeometry args={[0.022, 7, 7]} />
        <meshStandardMaterial color="#cc2060" roughness={0.2} metalness={0.05} />
      </mesh>
      <mesh position={[0.055, 0.535, 0.145]}>
        <sphereGeometry args={[0.022, 7, 7]} />
        <meshStandardMaterial color="#cc2060" roughness={0.2} metalness={0.05} />
      </mesh>
      {/* nose */}
      <mesh position={[0, 0.508, 0.168]}>
        <sphereGeometry args={[0.018, 6, 5]} />
        <meshStandardMaterial color="#ff6090" roughness={0.5} metalness={0} />
      </mesh>
      {/* fluffy pom tail */}
      <mesh castShadow position={[0, 0.19, -0.22]}>
        <sphereGeometry args={[0.07, 10, 8]} />
        <meshStandardMaterial color={dark} roughness={0.9} metalness={0.01} />
      </mesh>
    </group>
  );
}

// ─── Frog (GREEN) ─────────────────────────────────────────────────────────────
// Wide squashed body, bulging eyes on top, green coloring
function FrogFigure({ color, dark }: { color: string; dark: string }) {
  return (
    <group>
      {/* squashed body */}
      <mesh castShadow position={[0, 0.14, 0]}>
        <sphereGeometry args={[0.24, 14, 12]} />
        <meshStandardMaterial color={color} roughness={0.7} metalness={0.06} />
      </mesh>
      {/* lighter belly */}
      <mesh castShadow position={[0, 0.14, 0.16]}>
        <sphereGeometry args={[0.16, 10, 8]} />
        <meshStandardMaterial color="#a8e890" roughness={0.65} metalness={0.04} />
      </mesh>
      {/* head — slightly forward */}
      <mesh castShadow position={[0, 0.35, 0.1]}>
        <sphereGeometry args={[0.175, 12, 10]} />
        <meshStandardMaterial color={color} roughness={0.7} metalness={0.06} />
      </mesh>
      {/* bulging left eye on top */}
      <mesh castShadow position={[-0.1, 0.54, 0.09]}>
        <sphereGeometry args={[0.06, 10, 8]} />
        <meshStandardMaterial color={color} roughness={0.68} metalness={0.06} />
      </mesh>
      <mesh position={[-0.1, 0.555, 0.14]}>
        <sphereGeometry args={[0.038, 8, 6]} />
        <meshStandardMaterial color="#222200" roughness={0.15} metalness={0.1} />
      </mesh>
      {/* bulging right eye on top */}
      <mesh castShadow position={[0.1, 0.54, 0.09]}>
        <sphereGeometry args={[0.06, 10, 8]} />
        <meshStandardMaterial color={color} roughness={0.68} metalness={0.06} />
      </mesh>
      <mesh position={[0.1, 0.555, 0.14]}>
        <sphereGeometry args={[0.038, 8, 6]} />
        <meshStandardMaterial color="#222200" roughness={0.15} metalness={0.1} />
      </mesh>
      {/* wide mouth line */}
      <mesh position={[0, 0.32, 0.175]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.18, 0.018, 0.012]} />
        <meshStandardMaterial color={dark} roughness={0.8} metalness={0.02} />
      </mesh>
      {/* front left foot */}
      <mesh castShadow position={[-0.22, 0.05, 0.12]} rotation={[0.4, 0, 0.3]}>
        <sphereGeometry args={[0.055, 8, 6]} />
        <meshStandardMaterial color={dark} roughness={0.72} metalness={0.05} />
      </mesh>
      {/* front right foot */}
      <mesh castShadow position={[0.22, 0.05, 0.12]} rotation={[0.4, 0, -0.3]}>
        <sphereGeometry args={[0.055, 8, 6]} />
        <meshStandardMaterial color={dark} roughness={0.72} metalness={0.05} />
      </mesh>
    </group>
  );
}

// ─── position helper ─────────────────────────────────────────────────────────
const BOARD_H = 0.12;

export function getTokenWorldPos(
  player: PlayerColor,
  state: TokenState,
  tokenIndex: number
): THREE.Vector3 {
  const yBase = BOARD_H;

  if (state.phase === 'yard') {
    const [col, row] = YARD_POSITIONS[player][tokenIndex];
    const [x, z] = gridTo3D(col, row);
    return new THREE.Vector3(x, yBase, z);
  }

  if (state.phase === 'done') {
    const [x, z] = gridTo3D(CENTER_POS[0], CENTER_POS[1]);
    const off: [number, number][] = [[0.18, 0.18], [-0.18, 0.18], [0.18, -0.18], [-0.18, -0.18]];
    return new THREE.Vector3(x + off[tokenIndex][0], yBase * 0.4, z + off[tokenIndex][1]);
  }

  if (state.phase === 'home_col') {
    const homeIdx = Math.max(0, Math.min(5, state.progress - TRACK_LENGTH));
    const [col, row] = HOME_COLS_CORRECTED[player][homeIdx];
    const [x, z] = gridTo3D(col, row);
    return new THREE.Vector3(x, yBase, z);
  }

  const absPos = getTrackPos(player, state.progress);
  const [col, row] = TRACK[absPos];
  const [x, z] = gridTo3D(col, row);
  const o = 0.14;
  const off: [number, number][] = [[o, o], [-o, o], [o, -o], [-o, -o]];
  return new THREE.Vector3(x + off[tokenIndex][0], yBase, z + off[tokenIndex][1]);
}

// ─── figure selector ─────────────────────────────────────────────────────────
function AnimalFigure({ player, color, dark }: { player: PlayerColor; color: string; dark: string }) {
  switch (player) {
    case 'red':    return <MouseFigure  color={color} dark={dark} />;
    case 'yellow': return <CatFigure   color={color} dark={dark} />;
    case 'blue':   return <RabbitFigure color={color} dark={dark} />;
    case 'green':  return <FrogFigure  color={color} dark={dark} />;
  }
}

// ─── main token component ────────────────────────────────────────────────────
interface TokenProps {
  player: PlayerColor;
  tokenIndex: number;
  state: TokenState;
  isMovable: boolean;
  onClick: () => void;
}

export function Token3D({ player, tokenIndex, state, isMovable, onClick }: TokenProps) {
  const groupRef  = useRef<THREE.Group>(null);
  const currentPos = useRef<THREE.Vector3>(getTokenWorldPos(player, state, tokenIndex));
  const bounceT   = useRef(Math.random() * Math.PI * 2);
  const idleT     = useRef(Math.random() * Math.PI * 2);
  const [hovered, setHovered] = useState(false);

  const color = PLAYER_HEX[player];
  const dark  = PLAYER_DARK_HEX[player];

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    const target = getTokenWorldPos(player, state, tokenIndex);
    currentPos.current.lerp(target, Math.min(1, delta * 9));

    const pos = currentPos.current.clone();
    idleT.current += delta * 1.2;

    if (isMovable || hovered) {
      bounceT.current += delta * 5;
      pos.y += Math.abs(Math.sin(bounceT.current)) * 0.1;
      groupRef.current.rotation.y += delta * 2.5;
    } else {
      bounceT.current = 0;
      groupRef.current.rotation.y = Math.sin(idleT.current * 0.4) * 0.06;
    }

    groupRef.current.position.copy(pos);
  });

  if (state.phase === 'done') return null;

  return (
    <group
      ref={groupRef}
      position={currentPos.current}
      scale={[1.6, 1.6, 1.6]}
      onClick={(e) => { e.stopPropagation(); if (isMovable) onClick(); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}
    >
      <AnimalFigure player={player} color={color} dark={dark} />

      {/* selection glow ring on ground */}
      {isMovable && (
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.22, 0.34, 32]} />
          <meshStandardMaterial
            color="#ffffff"
            transparent
            opacity={0.55 + Math.sin(Date.now() * 0.006) * 0.3}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* point light to make figure pop when movable */}
      {isMovable && (
        <pointLight
          color={color}
          intensity={1.2}
          distance={1.5}
          position={[0, 0.5, 0]}
        />
      )}
    </group>
  );
}
