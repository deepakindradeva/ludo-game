// Server-side in-memory room store (singleton — survives across API requests in dev)
import { PlayerColor, PLAYERS, TOKENS_PER_PLAYER, TRACK_LENGTH, HOME_COL_LENGTH, SAFE_CELLS, STAR_SAFE_CELLS, getTrackPos } from './ludo-constants';

export type TokenPhase = 'yard' | 'track' | 'home_col' | 'done';
export interface TokenState { phase: TokenPhase; progress: number; }
export type GamePhase = 'waiting' | 'rolling' | 'moving' | 'finished';

export interface RoomPlayer {
  id: string;
  color: PlayerColor;
  name: string;
}

export interface RoomGameState {
  tokens: Record<PlayerColor, TokenState[]>;
  currentPlayer: PlayerColor;
  gamePhase: GamePhase;
  diceValue: number;
  movableTokens: number[];
  winner: PlayerColor | null;
  consecutiveSixes: number;
  rolledSix: boolean;
}

export interface Room {
  code: string;
  players: RoomPlayer[];
  maxPlayers: number;
  started: boolean;
  game: RoomGameState;
  lastActivity: number;
}

// ─── module-level singleton ────────────────────────────────────────────────────
const rooms = new Map<string, Room>();

// Clean up rooms older than 2 hours
function cleanup() {
  const cutoff = Date.now() - 2 * 60 * 60 * 1000;
  for (const [code, room] of rooms) {
    if (room.lastActivity < cutoff) rooms.delete(code);
  }
}

// ─── game logic helpers ────────────────────────────────────────────────────────
const DONE_PROGRESS = TRACK_LENGTH + HOME_COL_LENGTH; // 58

function initTokens(): TokenState[] {
  return Array.from({ length: TOKENS_PER_PLAYER }, () => ({ phase: 'yard' as TokenPhase, progress: -1 }));
}

function initAllTokens(): Record<PlayerColor, TokenState[]> {
  return { red: initTokens(), blue: initTokens(), yellow: initTokens(), green: initTokens() };
}

function getMovable(tokens: TokenState[], dice: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.phase === 'done') continue;
    if (t.phase === 'yard') { if (dice === 6) out.push(i); continue; }
    if (t.progress + dice <= DONE_PROGRESS) out.push(i);
  }
  return out;
}

function applyMove(token: TokenState, dice: number): TokenState {
  if (token.phase === 'yard' && dice === 6) return { phase: 'track', progress: 0 };
  if (token.phase === 'track' || token.phase === 'home_col') {
    const np = token.progress + dice;
    if (np >= DONE_PROGRESS) return { phase: 'done', progress: DONE_PROGRESS };
    if (np >= TRACK_LENGTH) return { phase: 'home_col', progress: np };
    return { phase: 'track', progress: np };
  }
  return token;
}

function doCapture(
  player: PlayerColor,
  moved: TokenState,
  allTokens: Record<PlayerColor, TokenState[]>
): { tokens: Record<PlayerColor, TokenState[]>; captured: boolean } {
  if (moved.phase !== 'track') return { tokens: allTokens, captured: false };
  const absPos = getTrackPos(player, moved.progress);
  if (SAFE_CELLS.has(absPos) || STAR_SAFE_CELLS.has(absPos)) return { tokens: allTokens, captured: false };
  let captured = false;
  const newTokens = { ...allTokens };
  for (const opp of PLAYERS) {
    if (opp === player) continue;
    newTokens[opp] = allTokens[opp].map(t => {
      if (t.phase !== 'track') return t;
      if (getTrackPos(opp, t.progress) === absPos) { captured = true; return { phase: 'yard' as TokenPhase, progress: -1 }; }
      return t;
    });
  }
  return { tokens: newTokens, captured };
}

function checkWinner(tokens: Record<PlayerColor, TokenState[]>): PlayerColor | null {
  for (const p of PLAYERS) { if (tokens[p].every(t => t.phase === 'done')) return p; }
  return null;
}

function nextPlayer(current: PlayerColor, activePlayers: PlayerColor[]): PlayerColor {
  const idx = activePlayers.indexOf(current);
  return activePlayers[(idx + 1) % activePlayers.length];
}

function initGame(): RoomGameState {
  return {
    tokens: initAllTokens(),
    currentPlayer: 'red',
    gamePhase: 'waiting',
    diceValue: 1,
    movableTokens: [],
    winner: null,
    consecutiveSixes: 0,
    rolledSix: false,
  };
}

// ─── public API ───────────────────────────────────────────────────────────────

export function createRoom(playerId: string, playerName: string, maxPlayers: number): Room {
  cleanup();
  let code: string;
  do { code = Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)]).join(''); }
  while (rooms.has(code));

  const room: Room = {
    code,
    players: [{ id: playerId, color: 'red', name: playerName }],
    maxPlayers: Math.max(2, Math.min(4, maxPlayers)),
    started: false,
    game: initGame(),
    lastActivity: Date.now(),
  };
  rooms.set(code, room);
  return room;
}

export function getRoom(code: string): Room | undefined {
  return rooms.get(code.toUpperCase());
}

export function joinRoom(code: string, playerId: string, playerName: string): { room: Room; color: PlayerColor } | { error: string } {
  const room = rooms.get(code.toUpperCase());
  if (!room) return { error: 'Room not found' };
  if (room.started) return { error: 'Game already started' };
  if (room.players.length >= room.maxPlayers) return { error: 'Room is full' };
  // Check if player already in room
  const existing = room.players.find(p => p.id === playerId);
  if (existing) return { room, color: existing.color };

  const takenColors = new Set(room.players.map(p => p.color));
  const color = PLAYERS.find(c => !takenColors.has(c))!;
  room.players.push({ id: playerId, color, name: playerName });
  room.lastActivity = Date.now();
  return { room, color };
}

export function startGame(code: string, playerId: string): Room | { error: string } {
  const room = rooms.get(code.toUpperCase());
  if (!room) return { error: 'Room not found' };
  if (room.players[0].id !== playerId) return { error: 'Only the host can start the game' };
  if (room.players.length < 2) return { error: 'Need at least 2 players' };
  room.started = true;
  room.game.gamePhase = 'rolling';
  room.game.currentPlayer = room.players[0].color;
  room.lastActivity = Date.now();
  return room;
}

export function rollDice(code: string, playerId: string): Room | { error: string } {
  const room = rooms.get(code.toUpperCase());
  if (!room) return { error: 'Room not found' };
  if (!room.started) return { error: 'Game not started' };
  const g = room.game;
  if (g.gamePhase !== 'rolling') return { error: 'Not in rolling phase' };
  const player = room.players.find(p => p.id === playerId);
  if (!player) return { error: 'Player not in room' };
  if (player.color !== g.currentPlayer) return { error: 'Not your turn' };

  const activePlayers = room.players.map(p => p.color);
  const dice = Math.floor(Math.random() * 6) + 1;
  const isSix = dice === 6;
  const newConsec = isSix ? g.consecutiveSixes + 1 : 0;

  if (newConsec >= 3) {
    g.diceValue = dice;
    g.consecutiveSixes = 0;
    g.rolledSix = false;
    g.currentPlayer = nextPlayer(g.currentPlayer, activePlayers);
    g.gamePhase = 'rolling';
    g.movableTokens = [];
    room.lastActivity = Date.now();
    return room;
  }

  const movable = getMovable(g.tokens[g.currentPlayer], dice);

  if (movable.length === 0) {
    g.diceValue = dice;
    g.rolledSix = false;
    g.consecutiveSixes = newConsec;
    g.gamePhase = 'rolling';
    g.movableTokens = [];
    g.currentPlayer = isSix ? g.currentPlayer : nextPlayer(g.currentPlayer, activePlayers);
    room.lastActivity = Date.now();
    return room;
  }

  if (movable.length === 1) {
    const tidx = movable[0];
    const moved = applyMove(g.tokens[g.currentPlayer][tidx], dice);
    let newTokens: Record<PlayerColor, TokenState[]> = {
      ...g.tokens,
      [g.currentPlayer]: g.tokens[g.currentPlayer].map((t, i) => i === tidx ? moved : t),
    };
    const { tokens: afterCapture, captured } = doCapture(g.currentPlayer, moved, newTokens);
    newTokens = afterCapture;
    const winner = checkWinner(newTokens);
    if (winner) {
      g.tokens = newTokens;
      g.diceValue = dice;
      g.winner = winner;
      g.gamePhase = 'finished';
      room.lastActivity = Date.now();
      return room;
    }
    const anotherTurn = isSix || captured;
    g.tokens = newTokens;
    g.diceValue = dice;
    g.rolledSix = false;
    g.consecutiveSixes = anotherTurn ? newConsec : 0;
    g.gamePhase = 'rolling';
    g.movableTokens = [];
    g.currentPlayer = anotherTurn ? g.currentPlayer : nextPlayer(g.currentPlayer, activePlayers);
    room.lastActivity = Date.now();
    return room;
  }

  g.diceValue = dice;
  g.rolledSix = isSix;
  g.consecutiveSixes = newConsec;
  g.gamePhase = 'moving';
  g.movableTokens = movable;
  room.lastActivity = Date.now();
  return room;
}

export function moveToken(code: string, playerId: string, tokenIndex: number): Room | { error: string } {
  const room = rooms.get(code.toUpperCase());
  if (!room) return { error: 'Room not found' };
  const g = room.game;
  if (g.gamePhase !== 'moving') return { error: 'Not in moving phase' };
  const player = room.players.find(p => p.id === playerId);
  if (!player) return { error: 'Player not in room' };
  if (player.color !== g.currentPlayer) return { error: 'Not your turn' };
  if (!g.movableTokens.includes(tokenIndex)) return { error: 'Invalid token' };

  const activePlayers = room.players.map(p => p.color);
  const token = g.tokens[g.currentPlayer][tokenIndex];
  const moved = applyMove(token, g.diceValue);
  let newTokens: Record<PlayerColor, TokenState[]> = {
    ...g.tokens,
    [g.currentPlayer]: g.tokens[g.currentPlayer].map((t, i) => i === tokenIndex ? moved : t),
  };
  const { tokens: afterCapture, captured } = doCapture(g.currentPlayer, moved, newTokens);
  newTokens = afterCapture;
  const winner = checkWinner(newTokens);
  if (winner) {
    g.tokens = newTokens;
    g.winner = winner;
    g.gamePhase = 'finished';
    room.lastActivity = Date.now();
    return room;
  }
  const anotherTurn = g.rolledSix || captured;
  g.tokens = newTokens;
  g.gamePhase = 'rolling';
  g.movableTokens = [];
  g.rolledSix = false;
  g.consecutiveSixes = anotherTurn ? g.consecutiveSixes : 0;
  g.currentPlayer = anotherTurn ? g.currentPlayer : nextPlayer(g.currentPlayer, activePlayers);
  room.lastActivity = Date.now();
  return room;
}

export function resetRoom(code: string): Room | { error: string } {
  const room = rooms.get(code.toUpperCase());
  if (!room) return { error: 'Room not found' };
  room.game = initGame();
  room.game.gamePhase = 'rolling';
  room.game.currentPlayer = room.players[0].color;
  room.started = true;
  room.lastActivity = Date.now();
  return room;
}
