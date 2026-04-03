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

// ─── shared palette ──────────────────────────────────────────────────────────
const SKIN    = '#e8c4a0';
const SKIN_D  = '#d4a87a'; // darker skin (shadows)
const SILVER  = '#c8c8d8';
const SILVER_D= '#8888a0';
const GOLD_C  = '#f0c040';
const GOLD_D  = '#b08820';

// ─── Knight (RED) ─────────────────────────────────────────────────────────────
// Heavy medieval armour, full helmet with red plume, kite shield
function KnightFigure({ color, dark }: { color: string; dark: string }) {
  return (
    <group>
      {/* ── boots ── */}
      <mesh castShadow position={[-0.072, 0.025, 0.01]}>
        <boxGeometry args={[0.085, 0.05, 0.12]} />
        <meshStandardMaterial color={SILVER_D} metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh castShadow position={[0.072, 0.025, 0.01]}>
        <boxGeometry args={[0.085, 0.05, 0.12]} />
        <meshStandardMaterial color={SILVER_D} metalness={0.8} roughness={0.25} />
      </mesh>

      {/* ── greaves (lower legs) ── */}
      <mesh castShadow position={[-0.072, 0.135, 0]}>
        <cylinderGeometry args={[0.05, 0.055, 0.22, 8]} />
        <meshStandardMaterial color={SILVER} metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh castShadow position={[0.072, 0.135, 0]}>
        <cylinderGeometry args={[0.05, 0.055, 0.22, 8]} />
        <meshStandardMaterial color={SILVER} metalness={0.85} roughness={0.2} />
      </mesh>

      {/* ── tassets (hip armour) ── */}
      <mesh castShadow position={[0, 0.265, 0]}>
        <cylinderGeometry args={[0.115, 0.108, 0.09, 8]} />
        <meshStandardMaterial color={dark} metalness={0.55} roughness={0.45} />
      </mesh>

      {/* ── breastplate ── */}
      <mesh castShadow position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.12, 0.115, 0.22, 10]} />
        <meshStandardMaterial color={SILVER} metalness={0.88} roughness={0.18} />
      </mesh>
      {/* ── heraldry emblem on chest ── */}
      <mesh castShadow position={[0, 0.39, 0.121]}>
        <sphereGeometry args={[0.028, 8, 8]} />
        <meshStandardMaterial color={color} metalness={0.5} roughness={0.4}
          emissive={color} emissiveIntensity={0.25} />
      </mesh>

      {/* ── pauldrons (shoulder armour) ── */}
      <mesh castShadow position={[-0.175, 0.45, 0]}>
        <sphereGeometry args={[0.082, 10, 10]} />
        <meshStandardMaterial color={SILVER} metalness={0.9} roughness={0.15} />
      </mesh>
      <mesh castShadow position={[0.175, 0.45, 0]}>
        <sphereGeometry args={[0.082, 10, 10]} />
        <meshStandardMaterial color={SILVER} metalness={0.9} roughness={0.15} />
      </mesh>

      {/* ── left arm (shield side, bent forward) ── */}
      <mesh castShadow position={[-0.19, 0.35, 0.035]} rotation={[0.25, 0, 0.38]}>
        <cylinderGeometry args={[0.042, 0.048, 0.19, 8]} />
        <meshStandardMaterial color={SILVER} metalness={0.85} roughness={0.2} />
      </mesh>
      {/* ── right arm ── */}
      <mesh castShadow position={[0.19, 0.35, 0]} rotation={[0, 0, -0.35]}>
        <cylinderGeometry args={[0.042, 0.048, 0.19, 8]} />
        <meshStandardMaterial color={SILVER} metalness={0.85} roughness={0.2} />
      </mesh>

      {/* ── gorget (neck guard) ── */}
      <mesh castShadow position={[0, 0.51, 0]}>
        <cylinderGeometry args={[0.052, 0.06, 0.07, 8]} />
        <meshStandardMaterial color={SILVER_D} metalness={0.8} roughness={0.25} />
      </mesh>

      {/* ── great helm ── */}
      <mesh castShadow position={[0, 0.615, 0]}>
        <sphereGeometry args={[0.118, 14, 12]} />
        <meshStandardMaterial color={SILVER} metalness={0.92} roughness={0.1} />
      </mesh>
      {/* ── visor slit ── */}
      <mesh position={[0, 0.595, 0.1]}>
        <boxGeometry args={[0.09, 0.022, 0.018]} />
        <meshStandardMaterial color="#111122" metalness={0.95} roughness={0.05} />
      </mesh>
      {/* ── nose guard ── */}
      <mesh position={[0, 0.598, 0.112]}>
        <boxGeometry args={[0.02, 0.055, 0.018]} />
        <meshStandardMaterial color={SILVER_D} metalness={0.9} roughness={0.12} />
      </mesh>
      {/* ── red plume ── */}
      <mesh castShadow position={[0, 0.76, -0.015]} rotation={[0.2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.012, 0.22, 6]} />
        <meshStandardMaterial color={color} roughness={0.95} />
      </mesh>
      <mesh castShadow position={[0, 0.83, -0.02]} rotation={[0.35, 0, 0]}>
        <coneGeometry args={[0.025, 0.07, 6]} />
        <meshStandardMaterial color={color} roughness={0.95} />
      </mesh>

      {/* ── kite shield ── */}
      <mesh castShadow position={[-0.23, 0.34, 0.12]} rotation={[0.1, 0.55, 0.05]}>
        <boxGeometry args={[0.115, 0.2, 0.025]} />
        <meshStandardMaterial color={color} metalness={0.45} roughness={0.5} />
      </mesh>
      {/* shield boss */}
      <mesh castShadow position={[-0.215, 0.34, 0.135]} rotation={[0.1, 0.55, 0.05]}>
        <sphereGeometry args={[0.027, 8, 8]} />
        <meshStandardMaterial color={SILVER} metalness={0.9} roughness={0.15} />
      </mesh>
    </group>
  );
}

// ─── Captain (BLUE) ───────────────────────────────────────────────────────────
// Naval captain — long coat, gold epaulettes, wide tricorne hat
function CaptainFigure({ color, dark }: { color: string; dark: string }) {
  return (
    <group>
      {/* ── boots ── */}
      <mesh castShadow position={[-0.07, 0.028, 0.01]}>
        <boxGeometry args={[0.08, 0.056, 0.115]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.7} metalness={0.3} />
      </mesh>
      <mesh castShadow position={[0.07, 0.028, 0.01]}>
        <boxGeometry args={[0.08, 0.056, 0.115]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.7} metalness={0.3} />
      </mesh>

      {/* ── trouser legs ── */}
      <mesh castShadow position={[-0.07, 0.16, 0]}>
        <cylinderGeometry args={[0.048, 0.052, 0.23, 8]} />
        <meshStandardMaterial color="#1e1e3a" roughness={0.85} metalness={0.05} />
      </mesh>
      <mesh castShadow position={[0.07, 0.16, 0]}>
        <cylinderGeometry args={[0.048, 0.052, 0.23, 8]} />
        <meshStandardMaterial color="#1e1e3a" roughness={0.85} metalness={0.05} />
      </mesh>

      {/* ── long coat body ── */}
      <mesh castShadow position={[0, 0.37, 0]}>
        <cylinderGeometry args={[0.118, 0.13, 0.32, 10]} />
        <meshStandardMaterial color={color} roughness={0.8} metalness={0.05} />
      </mesh>
      {/* ── coat front buttons ── */}
      {[-0.1, 0, 0.1].map((yOff, i) => (
        <mesh key={i} position={[0, 0.4 + yOff, 0.12]}>
          <sphereGeometry args={[0.012, 6, 6]} />
          <meshStandardMaterial color={GOLD_C} metalness={0.9} roughness={0.1} />
        </mesh>
      ))}

      {/* ── gold epaulettes ── */}
      <mesh castShadow position={[-0.17, 0.48, 0]}>
        <cylinderGeometry args={[0.075, 0.065, 0.04, 12]} />
        <meshStandardMaterial color={GOLD_C} metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh castShadow position={[0.17, 0.48, 0]}>
        <cylinderGeometry args={[0.075, 0.065, 0.04, 12]} />
        <meshStandardMaterial color={GOLD_C} metalness={0.9} roughness={0.1} />
      </mesh>
      {/* fringe drops */}
      {[-0.055, -0.018, 0.018, 0.055].map((xo, i) => (
        <group key={i}>
          <mesh castShadow position={[-0.17 + xo, 0.44, 0]}>
            <cylinderGeometry args={[0.007, 0.004, 0.055, 5]} />
            <meshStandardMaterial color={GOLD_D} metalness={0.85} roughness={0.15} />
          </mesh>
          <mesh castShadow position={[0.17 + xo, 0.44, 0]}>
            <cylinderGeometry args={[0.007, 0.004, 0.055, 5]} />
            <meshStandardMaterial color={GOLD_D} metalness={0.85} roughness={0.15} />
          </mesh>
        </group>
      ))}

      {/* ── arms ── */}
      <mesh castShadow position={[-0.188, 0.36, 0]} rotation={[0, 0, 0.32]}>
        <cylinderGeometry args={[0.044, 0.05, 0.2, 8]} />
        <meshStandardMaterial color={dark} roughness={0.8} metalness={0.05} />
      </mesh>
      <mesh castShadow position={[0.188, 0.36, 0]} rotation={[0, 0, -0.32]}>
        <cylinderGeometry args={[0.044, 0.05, 0.2, 8]} />
        <meshStandardMaterial color={dark} roughness={0.8} metalness={0.05} />
      </mesh>
      {/* cuffs */}
      <mesh castShadow position={[-0.225, 0.26, 0]}>
        <cylinderGeometry args={[0.045, 0.042, 0.03, 8]} />
        <meshStandardMaterial color={GOLD_C} metalness={0.85} roughness={0.15} />
      </mesh>
      <mesh castShadow position={[0.225, 0.26, 0]}>
        <cylinderGeometry args={[0.045, 0.042, 0.03, 8]} />
        <meshStandardMaterial color={GOLD_C} metalness={0.85} roughness={0.15} />
      </mesh>

      {/* ── neck / cravat ── */}
      <mesh castShadow position={[0, 0.535, 0]}>
        <cylinderGeometry args={[0.042, 0.048, 0.06, 8]} />
        <meshStandardMaterial color="#e8e8e8" roughness={0.9} metalness={0} />
      </mesh>

      {/* ── head ── */}
      <mesh castShadow position={[0, 0.63, 0]}>
        <sphereGeometry args={[0.105, 14, 12]} />
        <meshStandardMaterial color={SKIN} roughness={0.75} metalness={0} />
      </mesh>
      {/* ── face features ── */}
      <mesh position={[-0.035, 0.63, 0.098]}>
        <sphereGeometry args={[0.014, 6, 6]} />
        <meshStandardMaterial color="#3a3a5a" roughness={0.5} metalness={0} />
      </mesh>
      <mesh position={[0.035, 0.63, 0.098]}>
        <sphereGeometry args={[0.014, 6, 6]} />
        <meshStandardMaterial color="#3a3a5a" roughness={0.5} metalness={0} />
      </mesh>

      {/* ── tricorne brim ── */}
      <mesh castShadow position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.19, 0.19, 0.025, 3, 1, false, Math.PI / 6]} />
        <meshStandardMaterial color="#0d0d1a" roughness={0.75} metalness={0.15} />
      </mesh>
      {/* ── hat crown ── */}
      <mesh castShadow position={[0, 0.76, 0]}>
        <cylinderGeometry args={[0.1, 0.12, 0.1, 10]} />
        <meshStandardMaterial color="#0d0d1a" roughness={0.75} metalness={0.15} />
      </mesh>
      {/* ── hat band ── */}
      <mesh castShadow position={[0, 0.72, 0]}>
        <torusGeometry args={[0.115, 0.012, 6, 20]} />
        <meshStandardMaterial color={GOLD_C} metalness={0.9} roughness={0.1} />
      </mesh>
      {/* ── hat cockade feather ── */}
      <mesh castShadow position={[-0.12, 0.77, -0.02]} rotation={[0.1, 0.2, -0.5]}>
        <cylinderGeometry args={[0.012, 0.005, 0.16, 5]} />
        <meshStandardMaterial color="#ffffff" roughness={0.98} />
      </mesh>
    </group>
  );
}

// ─── Maharaja / King (YELLOW) ─────────────────────────────────────────────────
// Regal Indian king — flowing robes, ornate turban with gem crown, jewels
function KingFigure({ color, dark }: { color: string; dark: string }) {
  const ROBE  = color;
  const RUBY  = '#e03030';
  const JEWEL = '#30a0e0';

  return (
    <group>
      {/* ── sandals ── */}
      <mesh castShadow position={[-0.072, 0.018, 0.01]}>
        <boxGeometry args={[0.085, 0.036, 0.11]} />
        <meshStandardMaterial color={GOLD_D} metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh castShadow position={[0.072, 0.018, 0.01]}>
        <boxGeometry args={[0.085, 0.036, 0.11]} />
        <meshStandardMaterial color={GOLD_D} metalness={0.7} roughness={0.3} />
      </mesh>

      {/* ── lower robe (wide cone) ── */}
      <mesh castShadow position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.155, 0.17, 0.3, 10]} />
        <meshStandardMaterial color={ROBE} roughness={0.85} metalness={0.05} />
      </mesh>
      {/* ── robe gold trim bottom ── */}
      <mesh castShadow position={[0, 0.025, 0]}>
        <torusGeometry args={[0.165, 0.012, 6, 24]} />
        <meshStandardMaterial color={GOLD_C} metalness={0.9} roughness={0.1} />
      </mesh>

      {/* ── upper robe / torso ── */}
      <mesh castShadow position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.125, 0.155, 0.24, 10]} />
        <meshStandardMaterial color={dark} roughness={0.82} metalness={0.05} />
      </mesh>
      {/* ── jewel necklace ── */}
      {[-0.06, -0.02, 0.02, 0.06].map((xo, i) => (
        <mesh key={i} castShadow position={[xo, 0.49, 0.124]}>
          <sphereGeometry args={[0.016, 6, 6]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? RUBY : JEWEL}
            metalness={0.2} roughness={0.1}
            emissive={i % 2 === 0 ? RUBY : JEWEL} emissiveIntensity={0.4}
          />
        </mesh>
      ))}

      {/* ── wide sleeves ── */}
      <mesh castShadow position={[-0.2, 0.38, 0]} rotation={[0, 0, 0.28]}>
        <cylinderGeometry args={[0.065, 0.06, 0.22, 8]} />
        <meshStandardMaterial color={ROBE} roughness={0.85} metalness={0.05} />
      </mesh>
      <mesh castShadow position={[0.2, 0.38, 0]} rotation={[0, 0, -0.28]}>
        <cylinderGeometry args={[0.065, 0.06, 0.22, 8]} />
        <meshStandardMaterial color={ROBE} roughness={0.85} metalness={0.05} />
      </mesh>
      {/* ── gold bangles ── */}
      <mesh castShadow position={[-0.23, 0.285, 0]}>
        <torusGeometry args={[0.055, 0.01, 6, 16]} />
        <meshStandardMaterial color={GOLD_C} metalness={0.92} roughness={0.08} />
      </mesh>
      <mesh castShadow position={[0.23, 0.285, 0]}>
        <torusGeometry args={[0.055, 0.01, 6, 16]} />
        <meshStandardMaterial color={GOLD_C} metalness={0.92} roughness={0.08} />
      </mesh>

      {/* ── neck ── */}
      <mesh castShadow position={[0, 0.54, 0]}>
        <cylinderGeometry args={[0.04, 0.046, 0.06, 8]} />
        <meshStandardMaterial color={SKIN} roughness={0.75} metalness={0} />
      </mesh>

      {/* ── head ── */}
      <mesh castShadow position={[0, 0.625, 0]}>
        <sphereGeometry args={[0.105, 14, 12]} />
        <meshStandardMaterial color={SKIN_D} roughness={0.72} metalness={0} />
      </mesh>
      {/* ── eyes ── */}
      <mesh position={[-0.035, 0.635, 0.097]}>
        <sphereGeometry args={[0.013, 6, 6]} />
        <meshStandardMaterial color="#111111" roughness={0.3} metalness={0} />
      </mesh>
      <mesh position={[0.035, 0.635, 0.097]}>
        <sphereGeometry args={[0.013, 6, 6]} />
        <meshStandardMaterial color="#111111" roughness={0.3} metalness={0} />
      </mesh>

      {/* ── turban base ── */}
      <mesh castShadow position={[0, 0.715, 0]}>
        <sphereGeometry args={[0.125, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshStandardMaterial color={ROBE} roughness={0.85} metalness={0.05} side={THREE.DoubleSide} />
      </mesh>
      {/* ── turban wrap ring ── */}
      <mesh castShadow position={[0, 0.705, 0]}>
        <torusGeometry args={[0.115, 0.022, 6, 20]} />
        <meshStandardMaterial color={dark} roughness={0.8} metalness={0.08} />
      </mesh>
      {/* ── turban top knot ── */}
      <mesh castShadow position={[0, 0.8, 0]}>
        <sphereGeometry args={[0.045, 10, 8]} />
        <meshStandardMaterial color={dark} roughness={0.8} metalness={0.08} />
      </mesh>

      {/* ── crown / jigha (jewelled brooch on turban) ── */}
      <mesh castShadow position={[0, 0.75, 0.12]}>
        <cylinderGeometry args={[0.025, 0.022, 0.07, 6]} />
        <meshStandardMaterial color={GOLD_C} metalness={0.95} roughness={0.08} />
      </mesh>
      {/* ── centre gem ── */}
      <mesh castShadow position={[0, 0.787, 0.127]}>
        <sphereGeometry args={[0.022, 8, 8]} />
        <meshStandardMaterial color={RUBY} metalness={0.1} roughness={0.05}
          emissive={RUBY} emissiveIntensity={0.8} />
      </mesh>
      {/* ── side gems on jigha ── */}
      {[-1, 1].map((s, i) => (
        <mesh key={i} castShadow position={[s * 0.028, 0.755, 0.118]}>
          <sphereGeometry args={[0.013, 6, 6]} />
          <meshStandardMaterial color={JEWEL} metalness={0.1} roughness={0.05}
            emissive={JEWEL} emissiveIntensity={0.6} />
        </mesh>
      ))}
    </group>
  );
}

// ─── Ranger (GREEN) ───────────────────────────────────────────────────────────
// Forest ranger — hooded cloak, leather armour, quiver, lean athletic build
function RangerFigure({ color, dark }: { color: string; dark: string }) {
  const LEATHER = '#7a5230';
  const LEATHER_D = '#4a3015';
  const CLOTH  = color;

  return (
    <group>
      {/* ── leather boots ── */}
      <mesh castShadow position={[-0.07, 0.03, 0.01]}>
        <boxGeometry args={[0.078, 0.06, 0.12]} />
        <meshStandardMaterial color={LEATHER_D} roughness={0.7} metalness={0.15} />
      </mesh>
      <mesh castShadow position={[0.07, 0.03, 0.01]}>
        <boxGeometry args={[0.078, 0.06, 0.12]} />
        <meshStandardMaterial color={LEATHER_D} roughness={0.7} metalness={0.15} />
      </mesh>

      {/* ── leggings ── */}
      <mesh castShadow position={[-0.068, 0.16, 0]}>
        <cylinderGeometry args={[0.046, 0.05, 0.22, 8]} />
        <meshStandardMaterial color={LEATHER} roughness={0.75} metalness={0.1} />
      </mesh>
      <mesh castShadow position={[0.068, 0.16, 0]}>
        <cylinderGeometry args={[0.046, 0.05, 0.22, 8]} />
        <meshStandardMaterial color={LEATHER} roughness={0.75} metalness={0.1} />
      </mesh>

      {/* ── leather belt ── */}
      <mesh castShadow position={[0, 0.278, 0]}>
        <torusGeometry args={[0.11, 0.016, 6, 20]} />
        <meshStandardMaterial color={LEATHER_D} roughness={0.65} metalness={0.2} />
      </mesh>
      {/* belt buckle */}
      <mesh castShadow position={[0, 0.278, 0.112]}>
        <boxGeometry args={[0.03, 0.025, 0.01]} />
        <meshStandardMaterial color="#888866" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* ── tunic / torso ── */}
      <mesh castShadow position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.108, 0.112, 0.22, 10]} />
        <meshStandardMaterial color={dark} roughness={0.9} metalness={0.02} />
      </mesh>
      {/* ── chest leather armour patch ── */}
      <mesh castShadow position={[0, 0.39, 0.108]}>
        <boxGeometry args={[0.1, 0.14, 0.02]} />
        <meshStandardMaterial color={LEATHER} roughness={0.72} metalness={0.12} />
      </mesh>

      {/* ── arms ── */}
      <mesh castShadow position={[-0.185, 0.36, 0]} rotation={[0, 0, 0.3]}>
        <cylinderGeometry args={[0.041, 0.046, 0.19, 8]} />
        <meshStandardMaterial color={dark} roughness={0.88} metalness={0.02} />
      </mesh>
      <mesh castShadow position={[0.185, 0.36, 0]} rotation={[0, 0, -0.3]}>
        <cylinderGeometry args={[0.041, 0.046, 0.19, 8]} />
        <meshStandardMaterial color={dark} roughness={0.88} metalness={0.02} />
      </mesh>
      {/* ── bracers ── */}
      <mesh castShadow position={[-0.22, 0.27, 0]}>
        <cylinderGeometry args={[0.042, 0.04, 0.055, 8]} />
        <meshStandardMaterial color={LEATHER} roughness={0.65} metalness={0.15} />
      </mesh>
      <mesh castShadow position={[0.22, 0.27, 0]}>
        <cylinderGeometry args={[0.042, 0.04, 0.055, 8]} />
        <meshStandardMaterial color={LEATHER} roughness={0.65} metalness={0.15} />
      </mesh>

      {/* ── quiver on back ── */}
      <mesh castShadow position={[0.085, 0.38, -0.12]} rotation={[0.25, 0, 0.2]}>
        <cylinderGeometry args={[0.03, 0.025, 0.2, 7]} />
        <meshStandardMaterial color={LEATHER} roughness={0.68} metalness={0.12} />
      </mesh>
      {/* arrow shafts */}
      {[-0.01, 0, 0.01].map((xo, i) => (
        <mesh key={i} castShadow position={[0.085 + xo, 0.5, -0.12]} rotation={[0.25, 0, 0.2]}>
          <cylinderGeometry args={[0.004, 0.004, 0.1, 4]} />
          <meshStandardMaterial color="#8b6914" roughness={0.8} metalness={0.1} />
        </mesh>
      ))}

      {/* ── neck ── */}
      <mesh castShadow position={[0, 0.515, 0]}>
        <cylinderGeometry args={[0.04, 0.045, 0.055, 8]} />
        <meshStandardMaterial color={SKIN} roughness={0.78} metalness={0} />
      </mesh>

      {/* ── head ── */}
      <mesh castShadow position={[0, 0.61, 0]}>
        <sphereGeometry args={[0.1, 14, 12]} />
        <meshStandardMaterial color={SKIN} roughness={0.73} metalness={0} />
      </mesh>
      {/* ── eyes ── */}
      <mesh position={[-0.033, 0.622, 0.093]}>
        <sphereGeometry args={[0.013, 6, 6]} />
        <meshStandardMaterial color="#3a5a20" roughness={0.4} metalness={0} />
      </mesh>
      <mesh position={[0.033, 0.622, 0.093]}>
        <sphereGeometry args={[0.013, 6, 6]} />
        <meshStandardMaterial color="#3a5a20" roughness={0.4} metalness={0} />
      </mesh>

      {/* ── hood shell (outer) ── */}
      <mesh castShadow position={[0, 0.68, -0.02]}>
        <sphereGeometry args={[0.155, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
        <meshStandardMaterial color={CLOTH} roughness={0.92} metalness={0.01} side={THREE.DoubleSide} />
      </mesh>
      {/* ── hood inner (darker) ── */}
      <mesh castShadow position={[0, 0.675, -0.018]}>
        <sphereGeometry args={[0.145, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
        <meshStandardMaterial color={dark} roughness={0.95} metalness={0.01} side={THREE.BackSide} />
      </mesh>
      {/* ── cloak drape from shoulders ── */}
      <mesh castShadow position={[0, 0.39, -0.065]} rotation={[-0.15, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.18, 0.3, 10]} />
        <meshStandardMaterial color={CLOTH} roughness={0.92} metalness={0.01} />
      </mesh>
      {/* ── leaf-shaped cloak clasp ── */}
      <mesh castShadow position={[0, 0.495, 0.1]}>
        <sphereGeometry args={[0.02, 6, 6]} />
        <meshStandardMaterial color="#c0a030" metalness={0.88} roughness={0.12}
          emissive="#806010" emissiveIntensity={0.3} />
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
  // group placed at board surface; figure built upward from y=0 locally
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
function CharacterFigure({ player, color, dark }: { player: PlayerColor; color: string; dark: string }) {
  switch (player) {
    case 'red':    return <KnightFigure  color={color} dark={dark} />;
    case 'blue':   return <CaptainFigure color={color} dark={dark} />;
    case 'yellow': return <KingFigure    color={color} dark={dark} />;
    case 'green':  return <RangerFigure  color={color} dark={dark} />;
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
      // gentle idle sway
      groupRef.current.rotation.y = Math.sin(idleT.current * 0.4) * 0.06;
    }

    groupRef.current.position.copy(pos);
  });

  if (state.phase === 'done') return null;

  return (
    <group
      ref={groupRef}
      position={currentPos.current}
      onClick={(e) => { e.stopPropagation(); if (isMovable) onClick(); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}
    >
      <CharacterFigure player={player} color={color} dark={dark} />

      {/* selection glow ring on ground */}
      {isMovable && (
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.18, 0.3, 32]} />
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
