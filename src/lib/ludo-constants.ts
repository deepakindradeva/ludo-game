export const PLAYERS = ['red', 'blue', 'yellow', 'green'] as const;
export type PlayerColor = typeof PLAYERS[number];

export const TOKENS_PER_PLAYER = 4;
export const TRACK_LENGTH = 52;
export const HOME_COL_LENGTH = 6;
export const TOTAL_PATH = TRACK_LENGTH + HOME_COL_LENGTH; // 58

// ─── Corner layout (matching reference image) ────────────────────────────────
//   Yellow = top-left     Blue = top-right
//   Green  = bottom-left  Red  = bottom-right

export const PLAYER_START: Record<PlayerColor, number> = {
  yellow: 13,  // TRACK[13] = [0,6]  — left arm, enters going RIGHT
  blue:   26,  // TRACK[26] = [7,0]  — top arm,  enters going RIGHT/DOWN
  red:    39,  // TRACK[39] = [14,6] — right arm, enters going DOWN/LEFT
  green:  0,   // TRACK[0]  = [6,13] — bottom arm,enters going UP
};

// Safe cells (absolute track indices) — includes every player's start cell
export const SAFE_CELLS = new Set([0, 8, 13, 21, 26, 34, 39, 47]);

// Extra safe cells marked with a star on the board — tokens here cannot be captured
export const STAR_SAFE_CELLS = new Set([3, 10, 17, 24, 31, 38, 45, 50]);

// Vivid colours matching the reference image
export const PLAYER_HEX: Record<PlayerColor, string> = {
  yellow: '#f5c40a',
  blue:   '#1a80d4',
  green:  '#28b843',
  red:    '#e8341c',
};

export const PLAYER_DARK_HEX: Record<PlayerColor, string> = {
  yellow: '#b08820',
  blue:   '#1256a0',
  green:  '#1a7a2e',
  red:    '#b01c0a',
};

// Zone fill colours (same as player hex for solid corners)
export const PLAYER_ZONE_HEX = PLAYER_HEX;

// ─── 52-cell main track [col, row] on 15×15 grid, clockwise ─────────────────
// col 0 = left, row 0 = top
export const TRACK: [number, number][] = [
  // Green's leg (0-12): up col 6 from bottom, then left on row 8
  [6,13],[6,12],[6,11],[6,10],[6,9],[6,8],   // 0-5
  [5,8],[4,8],[3,8],[2,8],[1,8],[0,8],[0,7], // 6-12
  // Yellow's leg (13-25): right on row 6, then up col 6
  [0,6],[1,6],[2,6],[3,6],[4,6],[5,6],[6,6], // 13-19
  [6,5],[6,4],[6,3],[6,2],[6,1],[6,0],        // 20-25
  // Blue's leg (26-38): right on row 0, then down col 8
  [7,0],[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,6], // 26-33
  [9,6],[10,6],[11,6],[12,6],[13,6],               // 34-38
  // Red's leg (39-51): down col 14, then left on row 8, then down col 8
  [14,6],[14,7],[14,8],                            // 39-41
  [13,8],[12,8],[11,8],[10,8],[9,8],[8,8],          // 42-47
  [8,9],[8,10],[8,11],[8,12],                       // 48-51
];

// ─── Home column cells (first cell entered → last cell before center) ────────
// yellow (TL): row 7, going RIGHT from col 1 to col 6
// blue   (TR): col 7, going DOWN  from row 1 to row 6
// green  (BL): col 7, going UP    from row 13 to row 8
// red    (BR): row 7, going LEFT  from col 13 to col 8
export const HOME_COLS_CORRECTED: Record<PlayerColor, [number, number][]> = {
  yellow: [[1,7],[2,7],[3,7],[4,7],[5,7],[6,7]],
  blue:   [[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]],
  green:  [[7,13],[7,12],[7,11],[7,10],[7,9],[7,8]],
  red:    [[13,7],[12,7],[11,7],[10,7],[9,7],[8,7]],
};

// ─── Yard token slots (inside each corner's inner white pad) ─────────────────
export const YARD_POSITIONS: Record<PlayerColor, [number, number][]> = {
  yellow: [[1,1],[4,1],[1,4],[4,4]],    // TL corner — extreme corners of inner 4×4 block
  blue:   [[10,1],[13,1],[10,4],[13,4]], // TR corner
  green:  [[1,10],[4,10],[1,13],[4,13]], // BL corner
  red:    [[10,10],[13,10],[10,13],[13,13]], // BR corner
};

export const CENTER_POS: [number, number] = [7, 7];

// 15×15 grid [col,row] → 3D world [x, z]  (board spans −7…+7)
export function gridTo3D(col: number, row: number): [number, number] {
  return [col - 7, row - 7];
}

// Absolute track index from player's step count
export function getTrackPos(player: PlayerColor, progress: number): number {
  return (PLAYER_START[player] + progress) % TRACK_LENGTH;
}
