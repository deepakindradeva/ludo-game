/**
 * ╔══════════════════════════════════════════════════════════════╗
 * ║              LUDO 3D  —  DESIGN TOKENS                      ║
 * ║                                                              ║
 * ║  All visual decisions live here.                            ║
 * ║  Modify values and re-run the dev server to see changes.    ║
 * ╚══════════════════════════════════════════════════════════════╝
 */

// ─────────────────────────────────────────────────────────────────────────────
// 1.  PLAYERS
//     Primary colour shown on tokens, HUD chips, track cells, center triangles.
//     Dark variant used for borders/shadows.
// ─────────────────────────────────────────────────────────────────────────────
export const PLAYER_COLORS = {
  red: {
    primary: '#e8341c',
    dark:    '#b01c0a',
    /** Tailwind bg class used in HUD chips (must match primary) */
    twBg:    'bg-red-500',
    /** Tailwind text class for contrast on primary bg */
    twText:  'text-red-100',
  },
  blue: {
    primary: '#1a80d4',
    dark:    '#1256a0',
    twBg:    'bg-blue-500',
    twText:  'text-blue-100',
  },
  yellow: {
    primary: '#f5c40a',
    dark:    '#b08820',
    twBg:    'bg-yellow-400',
    twText:  'text-yellow-900',
  },
  green: {
    primary: '#28b843',
    dark:    '#1a7a2e',
    twBg:    'bg-green-500',
    twText:  'text-green-100',
  },
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// 2.  APP SHELL
//     Page background, header, nav.
// ─────────────────────────────────────────────────────────────────────────────
export const APP = {
  /** Full-screen background gradient (LudoGame wrapper + loading screen) */
  bgGradient: 'linear-gradient(160deg,#1e3a5f 0%,#0f2040 100%)',
  /** Title text shadow */
  titleShadow: '0 2px 12px rgba(0,0,0,0.6)',
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// 3.  HUD  (scoreboard strip, dice bar, overlays)
// ─────────────────────────────────────────────────────────────────────────────
export const HUD = {
  /** Semi-transparent panel background (scoreboard chips, dice bar) */
  panelBg:          'rgba(0,0,0,0.55)',
  /** Darker variant used for active/focused panels */
  panelBgActive:    'rgba(0,0,0,0.70)',
  /** Panel border */
  panelBorder:      'rgba(255,255,255,0.10)',
  /** Active turn ring */
  activeBorder:     'rgba(255,255,255,0.40)',

  /** Score / accent number colour */
  accentColor:      '#fde047',   // yellow-300

  /** Winner modal background */
  modalBg:          'rgba(0,0,0,0.85)',
  /** Winner modal backdrop */
  modalBackdrop:    'rgba(0,0,0,0.65)',
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// 4.  BOARD — CANVAS  (BoardFlat.tsx draws a 1500×1500 canvas)
//     N = 15 grid cells,  C = 100 px per cell
// ─────────────────────────────────────────────────────────────────────────────
export const BOARD = {

  /** Grass background fill across the whole canvas */
  grassBg:      '#5a9e3c',
  /** Grass tuft / blade colour scattered over the surface */
  grassTuft:    '#2d7a1e',

  // ── Corner zone base colours (6×6 squares behind each habitat) ──────────
  corners: {
    yellow: '#c8a040',   // TL — cat tower background
    blue:   '#1060b0',   // TR — rabbit burrow background
    green:  '#1e7a30',   // BL — frog pond background
    red:    '#b03018',   // BR — mouse nest background
  },

  // ── Track pebble cells ────────────────────────────────────────────────────
  pebble: {
    /** Highlight stop of the radial gradient (light end) */
    gradLight: '#e8d5b8',
    /** Shadow stop of the radial gradient (dark end) */
    gradDark:  '#c4a07a',
    /** Border colour for un-tinted cells */
    border:    '#8b6a40',
    /** Drop shadow under each cell */
    shadow:    'rgba(0,0,0,0.35)',
  },

  // ── Inner yard pads (white rounded rect inside each corner) ─────────────
  yardPad: {
    fill:   'rgba(255,255,255,0.18)',
    stroke: 'rgba(255,255,255,0.25)',
    radius: 18,              // px — corner radius of the rounded rect
  },

  // ── Yard token circles (the four slots per player in their corner) ───────
  yardCircle: {
    fill:        'rgba(255,255,255,0.90)',
    strokeWidth: 10,         // px (= C * 0.10)
    radius:      36,         // px (= C * 0.36)
    shadow:      'rgba(0,0,0,0.35)',
  },

  // ── Center 3×3 triangles ─────────────────────────────────────────────────
  center: {
    /** Translucent white circle drawn on top of the four triangles */
    circleFill: 'rgba(255,255,255,0.15)',
  },

  // ── Stars ────────────────────────────────────────────────────────────────
  star: {
    /** Safe-cell star (non-start SAFE_CELLS): semi-transparent white */
    safeFill:      'rgba(255,255,255,0.70)',
    /** Star safe-cell star (STAR_SAFE_CELLS): gold */
    starSafeFill:  '#f5c020',
    /** Home-column entry star: bright white */
    homeFill:      'rgba(255,255,255,0.85)',
    /** Star outline/stroke */
    outlineColor:  'rgba(120,80,0,0.5)',
    /** Inner radius as fraction of outer radius */
    innerRatio:    0.42,
  },

  // ── Grid overlay ─────────────────────────────────────────────────────────
  grid: {
    lineColor:  'rgba(0,0,0,0.06)',
    lineWidth:  1,
  },

  // ── Board outer border ───────────────────────────────────────────────────
  border: {
    color:  'rgba(0,0,0,0.50)',
    width:  6,
  },

  // ── Mushrooms scattered at canvas edges ──────────────────────────────────
  mushroom: {
    stem:   '#f0e8d0',
    cap:    '#c82020',
    spots:  'rgba(255,255,255,0.80)',
  },

} as const;

// ─────────────────────────────────────────────────────────────────────────────
// 5.  HABITATS  (the art drawn inside each corner)
// ─────────────────────────────────────────────────────────────────────────────
export const HABITATS = {

  // ── Cat tower (Yellow — TL) ───────────────────────────────────────────────
  catTower: {
    wood:     '#c8a060',
    woodDark: '#8b6030',
    carpet:   '#c06040',
    yarn:     '#e04080',
    yarnDark: '#c02060',
  },

  // ── Rabbit burrow (Blue — TR) ─────────────────────────────────────────────
  rabbitBurrow: {
    soil:    '#3d2b1f',
    burrow:  '#1a0f0a',
    grass:   '#3a9a28',
    carrot:  '#f07020',
    leaf:    '#28a020',
  },

  // ── Frog pond (Green — BL) ────────────────────────────────────────────────
  frogPond: {
    waterInner: '#5ed4e8',
    waterOuter: '#2880a0',
    ripple:     'rgba(255,255,255,0.25)',
    lilyPad:    '#2d8a3e',
    lilyFlower: '#ff80a0',
  },

  // ── Mouse nest (Red — BR) ─────────────────────────────────────────────────
  mouseNest: {
    mound:        '#c8a870',
    moundTexture: '#a07840',
    cheese:       '#f0c020',
    cheeseHole:   '#b08810',
  },

} as const;

// ─────────────────────────────────────────────────────────────────────────────
// 6.  3-D SCENE  (Three.js materials in LudoScene + BoardFlat)
// ─────────────────────────────────────────────────────────────────────────────
export const SCENE_3D = {

  // ── Wooden board frame ────────────────────────────────────────────────────
  frame: {
    primary:   { color: '#5a3810', roughness: 0.78, metalness: 0.06 },
    rim:       { color: '#3d2508', roughness: 0.85, metalness: 0.08 },
  },

  // ── Forest floor / ground plane ───────────────────────────────────────────
  ground:     { color: '#3d8a28', roughness: 0.95, metalness: 0 },

  // ── Tree materials ────────────────────────────────────────────────────────
  tree: {
    trunk:        { color: '#5a3010', roughness: 0.90, metalness: 0.02 },
    canopyLow:    { color: '#1a5c0e', roughness: 0.85, metalness: 0.02 },
    canopyMid:    { color: '#226614', roughness: 0.82, metalness: 0.02 },
    canopyTop:    { color: '#2d7a1a', roughness: 0.80, metalness: 0.02 },
  },

  // ── Lighting ─────────────────────────────────────────────────────────────
  lights: {
    ambient:        { color: '#d4f0b0', intensity: 1.8 },
    sun:            { color: '#ffffff', intensity: 1.3 },
    sunFill:        { color: '#ffe8b0', intensity: 0.55 },
    skyFill:        { color: '#b0d8ff', intensity: 0.28 },
  },

  // ── Fog ──────────────────────────────────────────────────────────────────
  fog: {
    color: '#2d5a1b',
    near:  18,
    far:   40,
  },

  // ── Background canvas colour (gl clear) ──────────────────────────────────
  bgColor: '#3d6e20',

} as const;

// ─────────────────────────────────────────────────────────────────────────────
// 7.  TYPOGRAPHY  (reference — actual classes live in the components)
//     Edit these to see the intended scale; components use Tailwind classes
//     that should be kept in sync with these values.
// ─────────────────────────────────────────────────────────────────────────────
export const TYPOGRAPHY = {
  /** App header / game title */
  title:       { size: 'text-lg',  weight: 'font-black', spacing: 'tracking-[0.25em]' },
  /** Section headings */
  heading:     { size: 'text-base', weight: 'font-bold',  spacing: 'tracking-wider'    },
  /** Player labels inside HUD chips */
  playerLabel: { size: 'text-xs',  weight: 'font-bold'                                 },
  /** Sub-labels (animal names, helper text) */
  subLabel:    { size: 'text-[10px]'                                                    },
  /** Score numbers */
  score:       { size: 'text-lg',  weight: 'font-black', extras: 'tabular-nums'        },
  /** Buttons */
  button:      { size: 'text-sm',  weight: 'font-bold'                                 },
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// 8.  ANIMATION
// ─────────────────────────────────────────────────────────────────────────────
export const ANIMATION = {
  /** Camera lerp speed (0–1) — higher = snappier reset transition */
  cameraLerpSpeed: 0.10,
  /** Threshold (world units) at which camera is considered "arrived" */
  cameraSnapThreshold: 0.05,
} as const;
