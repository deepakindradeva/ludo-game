'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import {
  TRACK, HOME_COLS_CORRECTED, YARD_POSITIONS, CENTER_POS,
  SAFE_CELLS, PLAYER_HEX, PLAYER_ZONE_HEX, PLAYER_START,
  PlayerColor, PLAYERS, gridTo3D,
} from '@/lib/ludo-constants';

const BOARD_H = 0.10;
const Y      = BOARD_H / 2;        // top face of board
const CELL_T = 0.025;              // cell tile thickness
const CS     = 0.97;               // cell size (slight gap)

// ─── primitive builders ───────────────────────────────────────────────────────
function Tile({
  col, row, color, h = CELL_T, opacity = 1,
}: {
  col: number; row: number; color: string; h?: number; opacity?: number;
}) {
  const [x, z] = gridTo3D(col, row);
  return (
    <mesh position={[x, Y + h / 2, z]} receiveShadow>
      <boxGeometry args={[CS, h, CS]} />
      <meshStandardMaterial color={color} roughness={0.55} metalness={0.02}
        transparent={opacity < 1} opacity={opacity} />
    </mesh>
  );
}

// ─── Safe-cell star (6-pointed outline ring) ──────────────────────────────────
function SafeStar({ col, row }: { col: number; row: number }) {
  const [x, z] = gridTo3D(col, row);
  return (
    <>
      <mesh position={[x, Y + CELL_T + 0.008, z]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.28, 0.04, 6, 6]} />
        <meshStandardMaterial color="#555555" roughness={0.4} />
      </mesh>
      <mesh position={[x, Y + CELL_T + 0.008, z]} rotation={[-Math.PI / 2, Math.PI / 6, 0]}>
        <torusGeometry args={[0.15, 0.04, 6, 6]} />
        <meshStandardMaterial color="#555555" roughness={0.4} />
      </mesh>
    </>
  );
}

// ─── Arrow marker for player entry cells ──────────────────────────────────────
function ArrowMarker({
  col, row, angle, color,
}: {
  col: number; row: number; angle: number; color: string;
}) {
  const [x, z] = gridTo3D(col, row);
  return (
    <mesh position={[x, Y + CELL_T + 0.01, z]} rotation={[-Math.PI / 2, 0, angle]}>
      <coneGeometry args={[0.22, 0.34, 3, 1]} />
      <meshStandardMaterial color={color} roughness={0.3} emissive={color} emissiveIntensity={0.2} />
    </mesh>
  );
}

// ─── Yard token circle ────────────────────────────────────────────────────────
function YardCircle({ col, row, color }: { col: number; row: number; color: string }) {
  const [x, z] = gridTo3D(col, row);
  return (
    <mesh position={[x, Y + CELL_T + 0.012, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.3, 0.3, 0.018, 32]} />
      <meshStandardMaterial color={color} roughness={0.45} metalness={0.15} />
    </mesh>
  );
}

// ─── Center triangle ──────────────────────────────────────────────────────────
function CenterTriangle({ color, rotation }: { color: string; rotation: number }) {
  const [cx, cz] = gridTo3D(CENTER_POS[0], CENTER_POS[1]);
  return (
    <mesh position={[cx, Y + CELL_T + 0.012, cz]} rotation={[-Math.PI / 2, 0, rotation]}>
      <coneGeometry args={[0.56, 1.12, 3, 1]} />
      <meshStandardMaterial color={color} roughness={0.3} metalness={0.15}
        emissive={color} emissiveIntensity={0.08} side={THREE.DoubleSide} />
    </mesh>
  );
}

// ─── Board3D ──────────────────────────────────────────────────────────────────
export function Board3D() {
  // Build lookup maps once
  const { homeColSet, startCellMap } = useMemo(() => {
    const homeColSet  = new Map<string, PlayerColor>();
    const startCellMap = new Map<string, PlayerColor>();

    for (const player of PLAYERS) {
      HOME_COLS_CORRECTED[player].forEach(([c, r]) => homeColSet.set(`${c},${r}`, player));
      const si = PLAYER_START[player];
      const [sc, sr] = TRACK[si];
      startCellMap.set(`${sc},${sr}`, player);
    }

    return { homeColSet, startCellMap };
  }, []);

  // Build per-cell color table
  const cellColors = useMemo(() => {
    const out = new Map<string, string>();

    for (let r = 0; r < 15; r++) {
      for (let c = 0; c < 15; c++) {
        const k = `${c},${r}`;

        // ── corner yard zones (6×6) ──
        if (r <= 5 && c <= 5) { out.set(k, PLAYER_ZONE_HEX.red);    continue; }
        if (r <= 5 && c >= 9) { out.set(k, PLAYER_ZONE_HEX.green);  continue; }
        if (r >= 9 && c <= 5) { out.set(k, PLAYER_ZONE_HEX.blue);   continue; }
        if (r >= 9 && c >= 9) { out.set(k, PLAYER_ZONE_HEX.yellow); continue; }

        // ── home columns (coloured arms of the cross) ──
        if (homeColSet.has(k)) {
          out.set(k, PLAYER_HEX[homeColSet.get(k)!]);
          continue;
        }

        // ── center cell ──
        if (c === 7 && r === 7) { out.set(k, '#e0e0e0'); continue; }

        // ── track / cross cells = white ──
        const inCross = (r >= 6 && r <= 8) || (c >= 6 && c <= 8);
        if (inCross) { out.set(k, '#ffffff'); continue; }

        // default (should not be visible)
        out.set(k, '#f0f0f0');
      }
    }
    return out;
  }, [homeColSet]);

  // Arrow angles: entry direction for each player
  // Red enters going RIGHT (→) = angle 0 in XZ plane cone pointing +X
  // Green enters going DOWN ↓ = -π/2 (cone tip toward +Z)
  // Yellow enters going LEFT ← = π
  // Blue enters going UP ↑ = π/2
  const arrowAngle: Record<PlayerColor, number> = {
    red:    -Math.PI / 2,   // → right  (cone tip in +X → need -π/2 after -π/2 rotation)
    green:  0,              // ↓ down
    yellow: Math.PI / 2,   // ← left
    blue:   Math.PI,        // ↑ up
  };

  return (
    <group>
      {/* ── Board base (wood surround) ── */}
      <mesh position={[0, 0, 0]} receiveShadow castShadow>
        <boxGeometry args={[16, BOARD_H, 16]} />
        <meshStandardMaterial color="#1a1008" roughness={0.85} metalness={0.1} />
      </mesh>

      {/* ── Board surface (base cream for cross area) ── */}
      <mesh position={[0, Y + 0.001, 0]} receiveShadow>
        <boxGeometry args={[15, 0.005, 15]} />
        <meshStandardMaterial color="#f8f8f8" roughness={0.6} />
      </mesh>

      {/* ── All 15×15 coloured tiles ── */}
      {Array.from(cellColors.entries()).map(([key, color]) => {
        const [cs, rs] = key.split(',').map(Number);
        return <Tile key={key} col={cs} row={rs} color={color} />;
      })}

      {/* ── Inner white yard pads (4×4 within 6×6 corner) ── */}
      {([
        { player: 'red'    as PlayerColor, anchorCol: 1, anchorRow: 1 },
        { player: 'green'  as PlayerColor, anchorCol: 9, anchorRow: 1 },
        { player: 'yellow' as PlayerColor, anchorCol: 9, anchorRow: 9 },
        { player: 'blue'   as PlayerColor, anchorCol: 1, anchorRow: 9 },
      ]).map(({ player, anchorCol, anchorRow }) => {
        // centre of the 4×4 inner pad (cols anchorCol..anchorCol+3)
        const midC = anchorCol + 1.5;
        const midR = anchorRow + 1.5;
        const [x, z] = gridTo3D(midC, midR);
        return (
          <mesh key={player} position={[x, Y + CELL_T * 0.55, z]} receiveShadow>
            <boxGeometry args={[3.88, CELL_T * 0.7, 3.88]} />
            <meshStandardMaterial color="#ffffff" roughness={0.5} />
          </mesh>
        );
      })}

      {/* ── Yard token circles ── */}
      {PLAYERS.map(player =>
        YARD_POSITIONS[player].map(([col, row], i) => (
          <YardCircle key={`${player}-${i}`} col={col} row={row}
            color={PLAYER_HEX[player]} />
        ))
      )}

      {/* ── Safe-cell stars on main track (non-start cells) ── */}
      {TRACK.map(([col, row], idx) => {
        const k = `${col},${row}`;
        if (!SAFE_CELLS.has(idx)) return null;
        if (startCellMap.has(k)) return null;   // start cells get arrow instead
        return <SafeStar key={idx} col={col} row={row} />;
      })}

      {/* ── Player entry arrows ── */}
      {PLAYERS.map(player => {
        const si = PLAYER_START[player];
        const [col, row] = TRACK[si];
        return (
          <ArrowMarker key={player} col={col} row={row}
            angle={arrowAngle[player]} color={PLAYER_HEX[player]} />
        );
      })}

      {/* ── Center 4 triangles ── */}
      <CenterTriangle color={PLAYER_HEX.red}    rotation={Math.PI / 2} />
      <CenterTriangle color={PLAYER_HEX.green}  rotation={-Math.PI / 2} />
      <CenterTriangle color={PLAYER_HEX.yellow} rotation={Math.PI} />
      <CenterTriangle color={PLAYER_HEX.blue}   rotation={0} />

      {/* ── Subtle grid lines ── */}
      <gridHelper args={[15, 15, '#00000018', '#00000010']}
        position={[0, Y + CELL_T + 0.002, 0]} />
    </group>
  );
}
