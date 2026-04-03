'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { PLAYER_HEX, TRACK, SAFE_CELLS, STAR_SAFE_CELLS, PLAYER_START } from '@/lib/ludo-constants';

// ─── Dimensions ───────────────────────────────────────────────────────────────
const N   = 15;           // 15×15 grid
const S   = 1500;         // canvas pixel size
const C   = S / N;        // pixels per cell  (100)

// pixel centre of a grid cell
const cx = (col: number) => col * C + C * 0.5;
const cy = (row: number) => row * C + C * 0.5;

const YELLOW = PLAYER_HEX.yellow;
const BLUE   = PLAYER_HEX.blue;
const GREEN  = PLAYER_HEX.green;
const RED    = PLAYER_HEX.red;

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Stone pebble track cell */
function pebbleCell(ctx: CanvasRenderingContext2D, col: number, row: number, tint?: string) {
  const x = col * C, y = row * C;
  const pad = C * 0.06;
  const rx = x + pad, ry = y + pad, rw = C - pad * 2, rh = C - pad * 2, r = C * 0.22;

  // shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;

  // base fill
  const grad = ctx.createRadialGradient(rx + rw * 0.38, ry + rh * 0.32, rw * 0.05, rx + rw * 0.5, ry + rh * 0.5, rw * 0.72);
  if (tint) {
    grad.addColorStop(0, lighten(tint, 0.55));
    grad.addColorStop(1, lighten(tint, 0.15));
  } else {
    grad.addColorStop(0, '#e8d5b8');
    grad.addColorStop(1, '#c4a07a');
  }

  roundRect(ctx, rx, ry, rw, rh, r);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.restore();

  // border
  roundRect(ctx, rx, ry, rw, rh, r);
  ctx.strokeStyle = tint ? darken(tint, 0.3) : '#8b6a40';
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

function lighten(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 0xff) + (255 - ((n >> 16) & 0xff)) * amount));
  const g = Math.min(255, Math.round(((n >> 8) & 0xff) + (255 - ((n >> 8) & 0xff)) * amount));
  const b = Math.min(255, Math.round((n & 0xff) + (255 - (n & 0xff)) * amount));
  return `rgb(${r},${g},${b})`;
}

function darken(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 0xff) * (1 - amount));
  const g = Math.round(((n >> 8) & 0xff) * (1 - amount));
  const b = Math.round((n & 0xff) * (1 - amount));
  return `rgb(${r},${g},${b})`;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** 5-point star centered at (x,y) with outer radius r */
function star5(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string) {
  const inner = r * 0.42;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : inner;
    i === 0
      ? ctx.moveTo(x + rad * Math.cos(angle), y + rad * Math.sin(angle))
      : ctx.lineTo(x + rad * Math.cos(angle), y + rad * Math.sin(angle));
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,80,0,0.5)';
  ctx.lineWidth = r * 0.12;
  ctx.stroke();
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
    case 'right':
      ctx.rect(x + pad,           y + pad,           arm, thk);
      ctx.rect(x + pad,           y + pad,           thk, arm);
      break;
    case 'left':
      ctx.rect(x + C - pad - arm, y + pad,           arm, thk);
      ctx.rect(x + C - pad - thk, y + pad,           thk, arm);
      break;
    case 'down':
      ctx.rect(x + pad,           y + pad,           arm, thk);
      ctx.rect(x + pad,           y + pad,           thk, arm);
      break;
    case 'up':
      ctx.rect(x + C - pad - arm, y + C - pad - thk, arm, thk);
      ctx.rect(x + C - pad - thk, y + C - pad - arm, thk, arm);
      break;
  }
  ctx.fill();
}

/** Scatter grass tufts randomly over a rect area */
function grassTufts(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, count: number, seed: number) {
  let s = seed;
  const rng = () => { s = (s * 1664525 + 1013904223) & 0xffffffff; return (s >>> 0) / 0xffffffff; };
  ctx.fillStyle = '#2d7a1e';
  for (let i = 0; i < count; i++) {
    const tx = x + rng() * w;
    const ty = y + rng() * h;
    const sz = 4 + rng() * 6;
    ctx.beginPath();
    ctx.ellipse(tx, ty, sz * 1.4, sz * 0.7, rng() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Draw a small mushroom at (x,y) */
function mushroom(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  // stem
  ctx.fillStyle = '#f0e8d0';
  ctx.beginPath();
  ctx.ellipse(x, y + r * 0.3, r * 0.35, r * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  // cap
  ctx.fillStyle = '#c82020';
  ctx.beginPath();
  ctx.arc(x, y - r * 0.1, r, Math.PI, Math.PI * 2);
  ctx.fill();
  // spots
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  [[0, -r * 0.4], [-r * 0.38, -r * 0.15], [r * 0.38, -r * 0.15]].forEach(([ox, oy]) => {
    ctx.beginPath();
    ctx.arc(x + ox, y + oy, r * 0.14, 0, Math.PI * 2);
    ctx.fill();
  });
}

// ─── Habitat corner renderers ──────────────────────────────────────────────────

/** Mouse nest (Red — BR corner) */
function drawMouseNest(ctx: CanvasRenderingContext2D, ox: number, oy: number) {
  // mound
  ctx.fillStyle = '#c8a870';
  ctx.beginPath();
  ctx.ellipse(ox + 2 * C, oy + 2 * C, C * 1.5, C * 1.1, 0, 0, Math.PI * 2);
  ctx.fill();
  // texture lines on mound
  ctx.strokeStyle = '#a07840';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(ox + 2 * C, oy + 2 * C, C * (0.5 + i * 0.27), C * (0.35 + i * 0.19), 0, Math.PI * 0.9, Math.PI * 2.1);
    ctx.stroke();
  }
  // cheese triangles
  const cheeses: [number, number][] = [[ox + C * 0.6, oy + C * 3.4], [ox + C * 3.2, oy + C * 0.7], [ox + C * 3.5, oy + C * 3.6], [ox + C * 0.8, oy + C * 1.0]];
  for (const [cx2, cy2] of cheeses) {
    const sz = C * 0.28;
    ctx.fillStyle = '#f0c020';
    ctx.beginPath();
    ctx.moveTo(cx2, cy2 - sz);
    ctx.lineTo(cx2 - sz * 0.87, cy2 + sz * 0.5);
    ctx.lineTo(cx2 + sz * 0.87, cy2 + sz * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b08810';
    ctx.beginPath();
    ctx.arc(cx2 - sz * 0.18, cy2 + sz * 0.1, sz * 0.12, 0, Math.PI * 2);
    ctx.arc(cx2 + sz * 0.25, cy2 + sz * 0.28, sz * 0.09, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Cat tower (Yellow — TL corner) */
function drawCatTower(ctx: CanvasRenderingContext2D, ox: number, oy: number) {
  const WOOD = '#c8a060';
  const WOOD_D = '#8b6030';
  const CARPET = '#c06040';
  // base platform
  ctx.fillStyle = WOOD;
  roundRect(ctx, ox + C * 0.35, oy + C * 3.5, C * 3.3, C * 0.55, 10);
  ctx.fill();
  ctx.fillStyle = CARPET;
  roundRect(ctx, ox + C * 0.35, oy + C * 3.5, C * 3.3, C * 0.35, 10);
  ctx.fill();
  // post
  ctx.fillStyle = WOOD_D;
  ctx.fillRect(ox + C * 1.8, oy + C * 0.8, C * 0.4, C * 2.7);
  // middle platform
  ctx.fillStyle = WOOD;
  roundRect(ctx, ox + C * 0.7, oy + C * 2.1, C * 2.6, C * 0.45, 8);
  ctx.fill();
  ctx.fillStyle = CARPET;
  roundRect(ctx, ox + C * 0.7, oy + C * 2.1, C * 2.6, C * 0.28, 8);
  ctx.fill();
  // top perch
  ctx.fillStyle = WOOD;
  roundRect(ctx, ox + C * 1.0, oy + C * 0.5, C * 2.0, C * 0.4, 8);
  ctx.fill();
  ctx.fillStyle = CARPET;
  roundRect(ctx, ox + C * 1.0, oy + C * 0.5, C * 2.0, C * 0.25, 8);
  ctx.fill();
  // yarn ball
  ctx.fillStyle = '#e04080';
  ctx.beginPath();
  ctx.arc(ox + C * 0.65, oy + C * 3.2, C * 0.22, 0, Math.PI * 2);
  ctx.fill();
  for (let a = 0; a < Math.PI; a += Math.PI / 4) {
    ctx.strokeStyle = '#c02060';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(ox + C * 0.65, oy + C * 3.2, C * 0.22, a, a + Math.PI * 0.8);
    ctx.stroke();
  }
}

/** Rabbit burrow (Blue — TR corner) */
function drawRabbitBurrow(ctx: CanvasRenderingContext2D, ox: number, oy: number) {
  // soil mound
  ctx.fillStyle = '#3d2b1f';
  ctx.beginPath();
  ctx.ellipse(ox + 2 * C, oy + 2.2 * C, C * 1.7, C * 1.3, 0, 0, Math.PI * 2);
  ctx.fill();
  // burrow entrance
  ctx.fillStyle = '#1a0f0a';
  ctx.beginPath();
  ctx.ellipse(ox + 2 * C, oy + 2.6 * C, C * 0.55, C * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();
  // grass rim
  ctx.strokeStyle = '#3a9a28';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(ox + 2 * C, oy + 2.2 * C, C * 1.7, Math.PI * 0.8, Math.PI * 2.2);
  ctx.stroke();
  // carrots
  const carrots: [number, number, number][] = [[ox + C * 0.55, oy + C * 0.65, 0.2], [ox + C * 3.4, oy + C * 0.7, -0.15], [ox + C * 0.7, oy + C * 3.5, 0.1], [ox + C * 3.5, oy + C * 3.4, -0.1]];
  for (const [cx2, cy2, angle] of carrots) {
    ctx.save();
    ctx.translate(cx2, cy2);
    ctx.rotate(angle);
    // body
    ctx.fillStyle = '#f07020';
    ctx.beginPath();
    ctx.moveTo(0, -C * 0.35);
    ctx.lineTo(-C * 0.12, C * 0.15);
    ctx.lineTo(C * 0.12, C * 0.15);
    ctx.closePath();
    ctx.fill();
    // leaves
    ctx.strokeStyle = '#28a020';
    ctx.lineWidth = 2.5;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(0, -C * 0.35);
      ctx.quadraticCurveTo(i * C * 0.14, -C * 0.58, i * C * 0.08, -C * 0.68);
      ctx.stroke();
    }
    ctx.restore();
  }
}

/** Frog pond (Green — BL corner) */
function drawFrogPond(ctx: CanvasRenderingContext2D, ox: number, oy: number) {
  // water
  const waterGrad = ctx.createRadialGradient(ox + 2 * C, oy + 2.2 * C, C * 0.2, ox + 2 * C, oy + 2.2 * C, C * 1.7);
  waterGrad.addColorStop(0, '#5ed4e8');
  waterGrad.addColorStop(1, '#2880a0');
  ctx.fillStyle = waterGrad;
  ctx.beginPath();
  ctx.ellipse(ox + 2 * C, oy + 2.2 * C, C * 1.7, C * 1.3, 0, 0, Math.PI * 2);
  ctx.fill();
  // ripple rings
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  for (const rr of [0.5, 0.9, 1.3]) {
    ctx.beginPath();
    ctx.ellipse(ox + 2 * C, oy + 2.2 * C, C * rr, C * rr * 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // lily pads
  const lilies: [number, number][] = [[ox + C * 1.1, oy + C * 1.6], [ox + C * 2.9, oy + C * 1.8], [ox + C * 1.5, oy + C * 2.9], [ox + C * 2.8, oy + C * 3.0]];
  for (const [lx, ly] of lilies) {
    ctx.fillStyle = '#2d8a3e';
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.arc(lx, ly, C * 0.28, 0.2, Math.PI * 2 - 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ff80a0';
    ctx.beginPath();
    ctx.arc(lx, ly, C * 0.09, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ─── Main draw ────────────────────────────────────────────────────────────────
function drawBoard(ctx: CanvasRenderingContext2D) {

  // ══ 1. Grass background ════════════════════════════════════════════════════
  ctx.fillStyle = '#5a9e3c';
  ctx.fillRect(0, 0, S, S);

  // grass tufts scattered over background (avoid center board area — we'll cover it)
  grassTufts(ctx, 0, 0, S, S, 120, 42);

  // mushrooms scattered at edges
  const mushroomPositions: [number, number][] = [
    [60, 80], [120, 1420], [1430, 70], [1460, 1440],
    [S * 0.15, S * 0.88], [S * 0.82, S * 0.15], [S * 0.9, S * 0.85], [S * 0.12, S * 0.1],
  ];
  for (const [mx, my] of mushroomPositions) {
    mushroom(ctx, mx, my, 18 + Math.sin(mx) * 5);
  }

  // ══ 2. Corner habitat zones (6×6 each) ════════════════════════════════════
  // Paint base corner colour first, then overlay habitat art
  const cornerColors: [number, number, string][] = [
    [0, 0, '#c8a040'],    // TL = yellow (cat tower)
    [9, 0, '#1060b0'],    // TR = blue (rabbit burrow)
    [0, 9, '#1e7a30'],    // BL = green (frog pond)
    [9, 9, '#b03018'],    // BR = red (mouse nest)
  ];
  for (const [sc, sr, color] of cornerColors) {
    ctx.fillStyle = color;
    ctx.fillRect(sc * C, sr * C, 6 * C, 6 * C);
    grassTufts(ctx, sc * C, sr * C, 6 * C, 6 * C, 20, sc * 17 + sr);
  }

  // Habitat art overlays
  drawCatTower(ctx, 0, 0);               // TL = yellow
  drawRabbitBurrow(ctx, 9 * C, 0);       // TR = blue
  drawFrogPond(ctx, 0, 9 * C);           // BL = green
  drawMouseNest(ctx, 9 * C, 9 * C);      // BR = red

  // ══ 3. Inner yard pads (white rounded rect inside corner) ══════════════════
  const INS = 14;
  const PSZ = 4 * C - INS * 2;
  const padOrigins: [number, number][] = [
    [C + INS, C + INS],
    [10 * C + INS, C + INS],
    [C + INS, 10 * C + INS],
    [10 * C + INS, 10 * C + INS],
  ];
  for (const [ox, oy] of padOrigins) {
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    roundRect(ctx, ox, oy, PSZ, PSZ, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    roundRect(ctx, ox, oy, PSZ, PSZ, 18);
    ctx.stroke();
  }

  // ══ 4. Pebble track cells — cross arms ═════════════════════════════════════
  // Vertical strip cols 6 and 8
  for (let r = 0; r < N; r++) {
    for (const c of [6, 8]) {
      // skip corner overlap areas
      if ((r < 6 || r > 8) && (c < 6 || c > 8)) continue;
      pebbleCell(ctx, c, r);
    }
  }
  // Horizontal strip rows 6 and 8
  for (const r of [6, 8]) {
    for (let c = 0; c < N; c++) {
      if (c >= 6 && c <= 8) continue;
      if ((r < 6 || r > 8) && (c < 6 || c > 8)) continue;
      pebbleCell(ctx, c, r);
    }
  }
  // Row 7 extremes and junction cells
  for (const c of [0, 6, 8, 14]) pebbleCell(ctx, c, 7);

  // ══ 5. Home-column coloured pebbles ════════════════════════════════════════
  for (let c = 1; c <= 6; c++) pebbleCell(ctx, c, 7, YELLOW);
  for (let r = 1; r <= 6; r++) pebbleCell(ctx, 7, r, BLUE);
  for (let r = 8; r <= 13; r++) pebbleCell(ctx, 7, r, GREEN);
  for (let c = 8; c <= 13; c++) pebbleCell(ctx, c, 7, RED);

  // ══ 6. Center 3×3 — 4 coloured triangles ══════════════════════════════════
  {
    const L = 6 * C, R = 9 * C, T = 6 * C, B = 9 * C;
    const MX = 7.5 * C, MY = 7.5 * C;

    ctx.fillStyle = YELLOW;
    ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(L, B); ctx.lineTo(MX, MY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = BLUE;
    ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(R, T); ctx.lineTo(MX, MY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = GREEN;
    ctx.beginPath(); ctx.moveTo(L, B); ctx.lineTo(R, B); ctx.lineTo(MX, MY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = RED;
    ctx.beginPath(); ctx.moveTo(R, T); ctx.lineTo(R, B); ctx.lineTo(MX, MY); ctx.closePath(); ctx.fill();

    // center circle
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    ctx.arc(MX, MY, C * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }

  // ══ 7. Yard circles ═════════════════════════════════════════════════════════
  const yards: [string, [number, number][]][] = [
    [YELLOW, [[1,1],[4,1],[1,4],[4,4]]],
    [BLUE,   [[10,1],[13,1],[10,4],[13,4]]],
    [GREEN,  [[1,10],[4,10],[1,13],[4,13]]],
    [RED,    [[10,10],[13,10],[10,13],[13,13]]],
  ];
  for (const [color, positions] of yards) {
    for (const [col, row] of positions) {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 3;
      ctx.beginPath();
      ctx.arc(cx(col), cy(row), C * 0.36, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = C * 0.10;
      ctx.stroke();
      ctx.restore();
    }
  }

  // ══ 8. Existing safe-cell stars (non-start safe cells from SAFE_CELLS) ═════
  const startSet = new Set(Object.values(PLAYER_START));
  TRACK.forEach(([col, row], idx) => {
    if (!SAFE_CELLS.has(idx)) return;
    if (startSet.has(idx)) return;
    // white outline star
    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    star5(ctx, cx(col), cy(row), C * 0.26, 'rgba(255,255,255,0.7)');
    ctx.restore();
  });

  // ══ 9. Star safe cells (STAR_SAFE_CELLS) — gold filled star ════════════════
  TRACK.forEach(([col, row], idx) => {
    if (!STAR_SAFE_CELLS.has(idx)) return;
    star5(ctx, cx(col), cy(row), C * 0.28, '#f5c020');
  });

  // ══ 10. L-bracket entry markers ═════════════════════════════════════════════
  { const [c, r] = TRACK[PLAYER_START.yellow]; lMarker(ctx, c, r, 'right', YELLOW); }
  { const [c, r] = TRACK[PLAYER_START.blue];   lMarker(ctx, c, r, 'down',  BLUE);   }
  { const [c, r] = TRACK[PLAYER_START.green];  lMarker(ctx, c, r, 'up',    GREEN);  }
  { const [c, r] = TRACK[PLAYER_START.red];    lMarker(ctx, c, r, 'left',  RED);    }

  // ══ 11. White accent stars at home-column entry cells ═══════════════════════
  star5(ctx, cx(1),  cy(7),  C * 0.18, 'rgba(255,255,255,0.85)');
  star5(ctx, cx(7),  cy(1),  C * 0.18, 'rgba(255,255,255,0.85)');
  star5(ctx, cx(7),  cy(13), C * 0.18, 'rgba(255,255,255,0.85)');
  star5(ctx, cx(13), cy(7),  C * 0.18, 'rgba(255,255,255,0.85)');

  // ══ 12. Subtle grid lines ════════════════════════════════════════════════════
  ctx.strokeStyle = 'rgba(0,0,0,0.06)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= N; i++) {
    ctx.beginPath(); ctx.moveTo(i * C, 0); ctx.lineTo(i * C, S); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i * C); ctx.lineTo(S, i * C); ctx.stroke();
  }

  // ══ 13. Board border ════════════════════════════════════════════════════════
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, S - 6, S - 6);
}

// ─── Three.js component ───────────────────────────────────────────────────────
export function BoardFlat() {
  const texture = useMemo(() => {
    const canvas  = document.createElement('canvas');
    canvas.width  = S;
    canvas.height = S;
    drawBoard(canvas.getContext('2d')!);

    const tex      = new THREE.CanvasTexture(canvas);
    tex.flipY      = true;
    tex.anisotropy = 16;
    tex.needsUpdate = true;
    return tex;
  }, []);

  return (
    <>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.01, 0]}
        receiveShadow
      >
        <planeGeometry args={[15, 15]} />
        <meshBasicMaterial map={texture} />
      </mesh>

      {/* Wooden frame */}
      <mesh position={[0, -0.12, 0]} receiveShadow castShadow>
        <boxGeometry args={[15.8, 0.12, 15.8]} />
        <meshStandardMaterial color="#5a3810" roughness={0.78} metalness={0.06} />
      </mesh>
      <mesh position={[0, -0.12, 0]}>
        <boxGeometry args={[16.3, 0.1, 16.3]} />
        <meshStandardMaterial color="#3d2508" roughness={0.85} metalness={0.08} />
      </mesh>
    </>
  );
}
