'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { PLAYER_HEX, TRACK, SAFE_CELLS, PLAYER_START } from '@/lib/ludo-constants';

// ─── Dimensions ───────────────────────────────────────────────────────────────
const N   = 15;           // 15×15 grid
const S   = 1500;         // canvas pixel size
const C   = S / N;        // pixels per cell  (100)

// pixel centre of a grid cell
const cx = (col: number) => col * C + C * 0.5;
const cy = (row: number) => row * C + C * 0.5;

// colours from reference image
const YELLOW = PLAYER_HEX.yellow;   // '#f5c40a'
const BLUE   = PLAYER_HEX.blue;     // '#1a80d4'
const GREEN  = PLAYER_HEX.green;    // '#28b843'
const RED    = PLAYER_HEX.red;      // '#e8341c'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fillCell(ctx: CanvasRenderingContext2D, col: number, row: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(col * C, row * C, C, C);
}

/** Raised white track cell with bevel lighting (the folded-paper look) */
function raisedCell(ctx: CanvasRenderingContext2D, col: number, row: number) {
  const x = col * C, y = row * C;
  // base white
  ctx.fillStyle = '#f5f5f5';
  ctx.fillRect(x, y, C, C);
  // top highlight strip
  const grad = ctx.createLinearGradient(x, y, x, y + C);
  grad.addColorStop(0,    'rgba(255,255,255,0.95)');
  grad.addColorStop(0.12, 'rgba(255,255,255,0.5)');
  grad.addColorStop(0.5,  'rgba(255,255,255,0.0)');
  grad.addColorStop(0.88, 'rgba(0,0,0,0.04)');
  grad.addColorStop(1,    'rgba(0,0,0,0.12)');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, C, C);
  // left highlight strip
  const gradL = ctx.createLinearGradient(x, y, x + C, y);
  gradL.addColorStop(0,    'rgba(255,255,255,0.6)');
  gradL.addColorStop(0.12, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = gradL;
  ctx.fillRect(x, y, C, C);
}

/** Rounded rectangle path */
function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y,     x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x,     y + h, r);
  ctx.arcTo(x,     y + h, x,     y,     r);
  ctx.arcTo(x,     y,     x + w, y,     r);
  ctx.closePath();
}

/** 6-pointed star */
function star(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, filled: boolean) {
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const a    = (i * Math.PI) / 6 - Math.PI / 2;
    const rad  = i % 2 === 0 ? r : r * 0.42;
    i === 0
      ? ctx.moveTo(x + rad * Math.cos(a), y + rad * Math.sin(a))
      : ctx.lineTo(x + rad * Math.cos(a), y + rad * Math.sin(a));
  }
  ctx.closePath();
  if (filled) { ctx.fillStyle = color; ctx.fill(); }
  ctx.strokeStyle = color;
  ctx.lineWidth   = r * 0.18;
  ctx.stroke();
}

/** Yard circle: white fill + thick coloured ring */
function yardCircle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.save();
  ctx.shadowColor   = 'rgba(0,0,0,0.28)';
  ctx.shadowBlur    = r * 0.55;
  ctx.shadowOffsetY = r * 0.12;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth   = r * 0.32;
  ctx.stroke();
  ctx.restore();
}

/** L-bracket direction marker at a track entry cell */
function lMarker(
  ctx: CanvasRenderingContext2D,
  col: number, row: number,
  dir: 'right' | 'left' | 'down' | 'up',
  color: string,
) {
  const x = col * C, y = row * C;
  const arm = C * 0.28;
  const thk = C * 0.10;
  const pad = C * 0.16;
  ctx.fillStyle = color;
  ctx.beginPath();
  switch (dir) {
    case 'right': // ⌐ top-left corner
      ctx.rect(x + pad,           y + pad,           arm, thk);
      ctx.rect(x + pad,           y + pad,           thk, arm);
      break;
    case 'left': // ¬ top-right corner
      ctx.rect(x + C - pad - arm, y + pad,           arm, thk);
      ctx.rect(x + C - pad - thk, y + pad,           thk, arm);
      break;
    case 'down': // top-left going down-right (same as right variant)
      ctx.rect(x + pad,           y + pad,           arm, thk);
      ctx.rect(x + pad,           y + pad,           thk, arm);
      break;
    case 'up': // bottom-right corner
      ctx.rect(x + C - pad - arm, y + C - pad - thk, arm, thk);
      ctx.rect(x + C - pad - thk, y + C - pad - arm, thk, arm);
      break;
  }
  ctx.fill();
}

// ─── Main draw ────────────────────────────────────────────────────────────────
function drawBoard(ctx: CanvasRenderingContext2D) {

  // ══ 1. White base ═══════════════════════════════════════════════════════════
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, S, S);

  // ══ 2. Raised track cells (white cross — all cells of the cross arms) ══════
  //   Vertical strip: cols 6 and 8, all rows (excluding 6×6 corner zones)
  for (let r = 0; r < N; r++) {
    const inYellowZone = r < 6;
    const inGreenZone  = r > 8;
    for (const c of [6, 8]) {
      if (c < 6 || c > 8) { // these are always in the cross, skip corner overlap
        if (inYellowZone || inGreenZone) continue; // inside corner zone — skip
      }
      raisedCell(ctx, c, r);
    }
    // col 7 will be painted by home columns later — skip here
  }
  //   Horizontal strip: rows 6 and 8, all cols except corner zones and center
  for (const r of [6, 8]) {
    for (let c = 0; c < N; c++) {
      if (c >= 6 && c <= 8) continue; // col 6/8 already done, col 7 = home col
      // skip corner zones
      if (r < 6 && (c < 6 || c > 8)) continue;
      if (r > 8 && (c < 6 || c > 8)) continue;
      raisedCell(ctx, c, r);
    }
  }
  //   Row 7 left/right extremes (entry turn cells)
  raisedCell(ctx, 0,  7);
  raisedCell(ctx, 14, 7);
  //   Row 7, col 6 (where Yellow home col meets the cross)
  raisedCell(ctx, 6, 7);
  //   Row 7, col 8 (where Red home col meets the cross)
  raisedCell(ctx, 8, 7);

  // ══ 3. Solid corner zones (6×6) ════════════════════════════════════════════
  //   Yellow = top-left,  Blue = top-right
  //   Green  = bot-left,  Red  = bot-right
  const zones: [number, number, string][] = [
    [0, 0,   YELLOW],  // TL
    [9, 0,   BLUE  ],  // TR
    [0, 9,   GREEN ],  // BL
    [9, 9,   RED   ],  // BR
  ];
  for (const [startC, startR, color] of zones) {
    ctx.fillStyle = color;
    ctx.fillRect(startC * C, startR * C, 6 * C, 6 * C);
  }

  // ══ 4. Inner white pads (4×4 rounded rect inside each corner) ═══════════════
  const INS = 14;   // pixel inset from corner zone edge
  const PSZ = 4 * C - INS * 2;
  const padOrigins: [number, number][] = [
    [C + INS,      C + INS     ],  // TL yellow
    [10 * C + INS, C + INS     ],  // TR blue
    [C + INS,      10 * C + INS],  // BL green
    [10 * C + INS, 10 * C + INS],  // BR red
  ];
  for (const [ox, oy] of padOrigins) {
    ctx.fillStyle = '#ffffff';
    rrect(ctx, ox, oy, PSZ, PSZ, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // ══ 5. Home-column coloured arms ════════════════════════════════════════════
  //   Yellow → row 7, cols 1-6  (left arm going RIGHT toward center)
  for (let c = 1; c <= 6; c++) fillCell(ctx, c, 7, YELLOW);
  //   Blue   → col 7, rows 1-6  (top arm going DOWN toward center)
  for (let r = 1; r <= 6; r++) fillCell(ctx, 7, r, BLUE);
  //   Green  → col 7, rows 8-13 (bottom arm going UP toward center)
  for (let r = 8; r <= 13; r++) fillCell(ctx, 7, r, GREEN);
  //   Red    → row 7, cols 8-13 (right arm going LEFT toward center)
  for (let c = 8; c <= 13; c++) fillCell(ctx, c, 7, RED);

  // ══ 6. Center 3×3 — 4 coloured triangles ═══════════════════════════════════
  //   The centre block spans cols 6-8, rows 6-8 (pixels 600–900 both axes)
  {
    const L = 6 * C, R = 9 * C, T = 6 * C, B = 9 * C;
    const MX = 7.5 * C, MY = 7.5 * C;

    // Yellow — left triangle (comes from left/Yellow side)
    ctx.fillStyle = YELLOW;
    ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(L, B); ctx.lineTo(MX, MY); ctx.closePath(); ctx.fill();

    // Blue — top triangle
    ctx.fillStyle = BLUE;
    ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(R, T); ctx.lineTo(MX, MY); ctx.closePath(); ctx.fill();

    // Green — bottom triangle
    ctx.fillStyle = GREEN;
    ctx.beginPath(); ctx.moveTo(L, B); ctx.lineTo(R, B); ctx.lineTo(MX, MY); ctx.closePath(); ctx.fill();

    // Red — right triangle
    ctx.fillStyle = RED;
    ctx.beginPath(); ctx.moveTo(R, T); ctx.lineTo(R, B); ctx.lineTo(MX, MY); ctx.closePath(); ctx.fill();
  }

  // ══ 7. Yard circles ══════════════════════════════════════════════════════════
  const yards: [string, [number, number][]][] = [
    [YELLOW, [[2,1],[4,1],[2,3],[4,3]]],
    [BLUE,   [[10,1],[12,1],[10,3],[12,3]]],
    [GREEN,  [[2,11],[4,11],[2,13],[4,13]]],
    [RED,    [[10,11],[12,11],[10,13],[12,13]]],
  ];
  for (const [color, positions] of yards) {
    for (const [c, r] of positions) {
      yardCircle(ctx, cx(c), cy(r), C * 0.36, color);
    }
  }

  // ══ 8. Safe-cell stars (non-start safe cells only) ══════════════════════════
  //   SAFE_CELLS indices: {0,8,13,21,26,34,39,47}
  //   Player starts (skip these — they get L-markers): 0=green,13=yellow,26=blue,39=red
  const startSet = new Set(Object.values(PLAYER_START));
  TRACK.forEach(([c, r], idx) => {
    if (!SAFE_CELLS.has(idx)) return;
    if (startSet.has(idx)) return;  // start cells get L-marker
    star(ctx, cx(c), cy(r), C * 0.26, '#555555', false);
  });

  // ══ 9. L-bracket entry markers ══════════════════════════════════════════════
  //   yellow (start=13) → TRACK[13]=[0,6]  enters going RIGHT
  { const [c, r] = TRACK[PLAYER_START.yellow]; lMarker(ctx, c, r, 'right', YELLOW); }
  //   blue   (start=26) → TRACK[26]=[7,0]  enters going DOWN (shows at top)
  { const [c, r] = TRACK[PLAYER_START.blue];   lMarker(ctx, c, r, 'down',  BLUE);   }
  //   green  (start=0)  → TRACK[0]=[6,13] enters going UP (shows at bottom)
  { const [c, r] = TRACK[PLAYER_START.green];  lMarker(ctx, c, r, 'up',    GREEN);  }
  //   red    (start=39) → TRACK[39]=[14,6] enters going LEFT
  { const [c, r] = TRACK[PLAYER_START.red];    lMarker(ctx, c, r, 'left',  RED);    }

  // ══ 10. White accent stars at home-column entry cells ═══════════════════════
  star(ctx, cx(1),  cy(7),  C * 0.2, '#ffffff', true);  // yellow entry
  star(ctx, cx(7),  cy(1),  C * 0.2, '#ffffff', true);  // blue entry
  star(ctx, cx(7),  cy(13), C * 0.2, '#ffffff', true);  // green entry
  star(ctx, cx(13), cy(7),  C * 0.2, '#ffffff', true);  // red entry

  // ══ 11. Grid lines ═══════════════════════════════════════════════════════════
  ctx.strokeStyle = 'rgba(0,0,0,0.11)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= N; i++) {
    ctx.beginPath(); ctx.moveTo(i * C, 0); ctx.lineTo(i * C, S); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i * C); ctx.lineTo(S, i * C); ctx.stroke();
  }

  // ══ 12. Board border ═════════════════════════════════════════════════════════
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 5;
  ctx.strokeRect(2.5, 2.5, S - 5, S - 5);
}

// ─── Three.js component ───────────────────────────────────────────────────────
export function BoardFlat() {
  const texture = useMemo(() => {
    const canvas  = document.createElement('canvas');
    canvas.width  = S;
    canvas.height = S;
    drawBoard(canvas.getContext('2d')!);

    const tex      = new THREE.CanvasTexture(canvas);
    // flipY = true (default): canvas row 0 (top = Yellow/Blue) → top of plane
    tex.flipY      = true;
    tex.anisotropy = 16;
    tex.needsUpdate = true;
    return tex;
  }, []);

  return (
    <>
      {/* The board as a flat plane in XZ — must sit above the frame's top face */}
      {/* Frame top face = position.y + height/2 = -0.12 + 0.06 = -0.06; board at 0.01 is safely above */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.01, 0]}
        receiveShadow
      >
        <planeGeometry args={[15, 15]} />
        <meshBasicMaterial map={texture} />
      </mesh>

      {/* Wooden frame — lowered so its top face (y = -0.12 + 0.06 = -0.06) is well below the board */}
      <mesh position={[0, -0.12, 0]} receiveShadow castShadow>
        <boxGeometry args={[15.8, 0.12, 15.8]} />
        <meshStandardMaterial color="#7a4518" roughness={0.76} metalness={0.06} />
      </mesh>
      <mesh position={[0, -0.12, 0]}>
        <boxGeometry args={[16.3, 0.1, 16.3]} />
        <meshStandardMaterial color="#5c3210" roughness={0.85} metalness={0.08} />
      </mesh>
    </>
  );
}
