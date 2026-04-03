'use client';

import { useEffect, useRef } from 'react';
import { useGameStore } from '@/store/gameStore';
import { PlayerColor } from '@/lib/ludo-constants';
import dynamic from 'next/dynamic';
import { GameHUD } from './GameHUD';

// AI plays blue, yellow, green — human plays red
const AI_PLAYERS: PlayerColor[] = ['blue', 'yellow', 'green'];

const LudoScene = dynamic(
  () => import('./LudoScene').then(m => ({ default: m.LudoScene })),
  { ssr: false, loading: () => <LoadingScreen /> }
);

function LoadingScreen() {
  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-4"
      style={{ background: 'linear-gradient(160deg,#1e3a5f 0%,#0f2040 100%)' }}>
      <div className="w-14 h-14 border-4 border-white/20 border-t-white rounded-full animate-spin" />
      <span className="text-white/70 text-base font-medium tracking-widest uppercase">Loading…</span>
    </div>
  );
}

/** Pick the best token for the AI: prefer furthest-along token. */
function pickBestToken(movableTokens: number[], tokenProgress: number[]): number {
  return movableTokens.reduce((best, idx) =>
    tokenProgress[idx] > tokenProgress[best] ? idx : best
  , movableTokens[0]);
}

export function AIGame() {
  const { currentPlayer, gamePhase, movableTokens, tokens, rollDice, moveToken, resetGame } = useGameStore();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    const isAITurn = AI_PLAYERS.includes(currentPlayer);
    if (!isAITurn) return;

    if (gamePhase === 'rolling') {
      timerRef.current = setTimeout(() => rollDice(), 900);
    } else if (gamePhase === 'moving' && movableTokens.length > 0) {
      timerRef.current = setTimeout(() => {
        const progress = tokens[currentPlayer].map(t => t.progress);
        const best = pickBestToken(movableTokens, progress);
        moveToken(best);
      }, 600);
    }

    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [currentPlayer, gamePhase, movableTokens, tokens, rollDice, moveToken]);

  // Reset store when component mounts (avoid stale state from local game)
  useEffect(() => { resetGame(); }, [resetGame]);

  return (
    <div
      className="w-full h-screen flex flex-col items-center justify-center overflow-hidden"
      style={{ background: 'linear-gradient(160deg,#1e3a5f 0%,#0f2040 100%)', padding: '8px', gap: '6px' }}
    >
      {/* Title row */}
      <div className="flex-none flex items-center justify-between w-full px-2" style={{ maxWidth: 'min(calc(100vw - 16px), calc(100vh - 60px))' }}>
        <a
          href="/"
          className="text-white/50 hover:text-white text-xs font-semibold tracking-widest uppercase transition-colors px-2 py-1"
        >
          ← Home
        </a>
        <span className="text-white/90 text-lg font-black tracking-[0.25em] uppercase"
          style={{ textShadow: '0 2px 12px rgba(0,0,0,0.6)' }}>
          🎲 VS AI
        </span>
        <span className="text-white/40 text-xs px-2 py-1">You = Red</span>
      </div>

      {/* Board */}
      <div
        className="relative flex-none"
        style={{
          width: 'min(calc(100vw - 16px), calc(100vh - 60px))',
          height: 'min(calc(100vw - 16px), calc(100vh - 60px))',
        }}
      >
        <div className="absolute inset-0">
          <LudoScene />
        </div>
        <GameHUD />
      </div>
    </div>
  );
}
