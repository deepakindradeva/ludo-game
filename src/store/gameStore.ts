import { create } from 'zustand';
import {
  PlayerColor, PLAYERS, TOKENS_PER_PLAYER, TRACK_LENGTH,
  HOME_COL_LENGTH, PLAYER_START, SAFE_CELLS, STAR_SAFE_CELLS, getTrackPos
} from '@/lib/ludo-constants';

export type TokenPhase = 'yard' | 'track' | 'home_col' | 'done';

export interface TokenState {
  phase: TokenPhase;
  // progress: steps from player's start
  // yard=-1, track=0..51, home_col=52..57, done=58
  progress: number;
}

export type GamePhase = 'rolling' | 'moving' | 'finished';

export interface GameState {
  tokens: Record<PlayerColor, TokenState[]>;
  currentPlayer: PlayerColor;
  gamePhase: GamePhase;
  diceValue: number;
  rolledSix: boolean;
  movableTokens: number[];
  winner: PlayerColor | null;
  consecutiveSixes: number;
  scores: Record<PlayerColor, number>;

  rollDice: () => void;
  moveToken: (tokenIndex: number) => void;
  resetGame: () => void;
}

const DONE_PROGRESS = TRACK_LENGTH + HOME_COL_LENGTH; // 58

function initTokens(): TokenState[] {
  return Array.from({ length: TOKENS_PER_PLAYER }, () => ({
    phase: 'yard' as TokenPhase,
    progress: -1,
  }));
}

function initAllTokens(): Record<PlayerColor, TokenState[]> {
  return { red: initTokens(), blue: initTokens(), yellow: initTokens(), green: initTokens() };
}

function getMovableTokens(tokens: TokenState[], dice: number): number[] {
  const movable: number[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.phase === 'done') continue;
    if (t.phase === 'yard') {
      if (dice === 6) movable.push(i);
      continue;
    }
    if (t.phase === 'track') {
      // Can move as long as we don't overshoot DONE_PROGRESS
      if (t.progress + dice <= DONE_PROGRESS) movable.push(i);
      continue;
    }
    if (t.phase === 'home_col') {
      if (t.progress + dice <= DONE_PROGRESS) movable.push(i);
      continue;
    }
  }
  return movable;
}

function applyMove(player: PlayerColor, token: TokenState, dice: number): TokenState {
  if (token.phase === 'yard' && dice === 6) {
    return { phase: 'track', progress: 0 };
  }
  if (token.phase === 'track' || token.phase === 'home_col') {
    const newProgress = token.progress + dice;
    if (newProgress >= DONE_PROGRESS) {
      return { phase: 'done', progress: DONE_PROGRESS };
    }
    if (newProgress >= TRACK_LENGTH) {
      return { phase: 'home_col', progress: newProgress };
    }
    return { phase: 'track', progress: newProgress };
  }
  return token;
}

function checkCapture(
  player: PlayerColor,
  movedToken: TokenState,
  allTokens: Record<PlayerColor, TokenState[]>
): { tokens: Record<PlayerColor, TokenState[]>; captured: boolean } {
  if (movedToken.phase !== 'track') return { tokens: allTokens, captured: false };

  const absPos = getTrackPos(player, movedToken.progress);
  if (SAFE_CELLS.has(absPos) || STAR_SAFE_CELLS.has(absPos)) return { tokens: allTokens, captured: false };

  let captured = false;
  const newTokens = { ...allTokens };

  for (const opp of PLAYERS) {
    if (opp === player) continue;
    const updated = allTokens[opp].map(t => {
      if (t.phase !== 'track') return t;
      if (getTrackPos(opp, t.progress) === absPos) {
        captured = true;
        return { phase: 'yard' as TokenPhase, progress: -1 };
      }
      return t;
    });
    newTokens[opp] = updated;
  }

  return { tokens: newTokens, captured };
}

function checkWinner(tokens: Record<PlayerColor, TokenState[]>): PlayerColor | null {
  for (const p of PLAYERS) {
    if (tokens[p].every(t => t.phase === 'done')) return p;
  }
  return null;
}

function nextPlayer(current: PlayerColor): PlayerColor {
  return PLAYERS[(PLAYERS.indexOf(current) + 1) % PLAYERS.length];
}

function initScores(): Record<PlayerColor, number> {
  return { red: 0, blue: 0, yellow: 0, green: 0 };
}

export const useGameStore = create<GameState>((set, get) => ({
  tokens: initAllTokens(),
  currentPlayer: 'red',
  gamePhase: 'rolling',
  diceValue: 1,
  rolledSix: false,
  movableTokens: [],
  winner: null,
  consecutiveSixes: 0,
  scores: initScores(),

  rollDice: () => {
    const { currentPlayer, tokens, gamePhase, consecutiveSixes, scores } = get();
    if (gamePhase !== 'rolling') return;

    const dice = Math.floor(Math.random() * 6) + 1;
    const isSix = dice === 6;
    const newConsecutive = isSix ? consecutiveSixes + 1 : 0;
    const newScores = isSix
      ? { ...scores, [currentPlayer]: scores[currentPlayer] + 50 }
      : scores;

    // 3 consecutive sixes = forfeit turn
    if (newConsecutive >= 3) {
      set({
        diceValue: dice,
        consecutiveSixes: 0,
        rolledSix: false,
        currentPlayer: nextPlayer(currentPlayer),
        gamePhase: 'rolling',
        movableTokens: [],
        scores: newScores,
      });
      return;
    }

    const movable = getMovableTokens(tokens[currentPlayer], dice);

    if (movable.length === 0) {
      // No valid moves — pass turn (but keep turn if rolled 6)
      set({
        diceValue: dice,
        rolledSix: false,
        consecutiveSixes: newConsecutive,
        gamePhase: 'rolling',
        movableTokens: [],
        currentPlayer: isSix ? currentPlayer : nextPlayer(currentPlayer),
        scores: newScores,
      });
      return;
    }

    // Auto-move if only one token is movable
    if (movable.length === 1) {
      const tokenIndex = movable[0];
      const token = tokens[currentPlayer][tokenIndex];
      const movedToken = applyMove(currentPlayer, token, dice);

      let newTokens: Record<PlayerColor, TokenState[]> = {
        ...tokens,
        [currentPlayer]: tokens[currentPlayer].map((t, i) => i === tokenIndex ? movedToken : t),
      };

      const { tokens: afterCapture, captured } = checkCapture(currentPlayer, movedToken, newTokens);
      newTokens = afterCapture;

      let scoreAfterMove = { ...newScores };
      if (captured) scoreAfterMove[currentPlayer] += 200;
      if (movedToken.phase === 'done') scoreAfterMove[currentPlayer] += 500;

      const winner = checkWinner(newTokens);
      if (winner) {
        set({ tokens: newTokens, diceValue: dice, winner, gamePhase: 'finished', scores: scoreAfterMove });
        return;
      }

      const anotherTurn = isSix || captured;
      set({
        tokens: newTokens,
        diceValue: dice,
        rolledSix: false,
        consecutiveSixes: anotherTurn ? newConsecutive : 0,
        gamePhase: 'rolling',
        movableTokens: [],
        currentPlayer: anotherTurn ? currentPlayer : nextPlayer(currentPlayer),
        scores: scoreAfterMove,
      });
      return;
    }

    set({
      diceValue: dice,
      rolledSix: isSix,
      consecutiveSixes: newConsecutive,
      gamePhase: 'moving',
      movableTokens: movable,
      scores: newScores,
    });
  },

  moveToken: (tokenIndex: number) => {
    const { currentPlayer, tokens, diceValue, movableTokens, rolledSix, consecutiveSixes, scores } = get();
    if (!movableTokens.includes(tokenIndex)) return;

    const token = tokens[currentPlayer][tokenIndex];
    const movedToken = applyMove(currentPlayer, token, diceValue);

    let newTokens: Record<PlayerColor, TokenState[]> = {
      ...tokens,
      [currentPlayer]: tokens[currentPlayer].map((t, i) => i === tokenIndex ? movedToken : t),
    };

    const { tokens: afterCapture, captured } = checkCapture(currentPlayer, movedToken, newTokens);
    newTokens = afterCapture;

    const newScores = { ...scores };
    if (captured) newScores[currentPlayer] += 200;
    if (movedToken.phase === 'done') newScores[currentPlayer] += 500;

    const winner = checkWinner(newTokens);
    if (winner) {
      set({ tokens: newTokens, winner, gamePhase: 'finished', scores: newScores });
      return;
    }

    const anotherTurn = rolledSix || captured;
    set({
      tokens: newTokens,
      gamePhase: 'rolling',
      movableTokens: [],
      rolledSix: false,
      consecutiveSixes: anotherTurn ? consecutiveSixes : 0,
      currentPlayer: anotherTurn ? currentPlayer : nextPlayer(currentPlayer),
      scores: newScores,
    });
  },

  resetGame: () => {
    set({
      tokens: initAllTokens(),
      currentPlayer: 'red',
      gamePhase: 'rolling',
      diceValue: 1,
      rolledSix: false,
      movableTokens: [],
      winner: null,
      consecutiveSixes: 0,
      scores: initScores(),
    });
  },
}));
