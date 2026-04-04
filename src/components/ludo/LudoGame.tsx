'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { ScoreboardRow, DiceControls, WinnerModal } from './GameHUD';
import { APP } from '@/lib/design-tokens';

const LudoScene = dynamic(
  () => import('./LudoScene').then(m => ({ default: m.LudoScene })),
  { ssr: false, loading: () => <LoadingScreen /> }
);

function LoadingScreen() {
  return (
    <div className="flex flex-col items-center justify-center w-full h-full gap-4"
      style={{ background: APP.bgGradient }}>
      <div className="w-14 h-14 border-4 border-white/20 border-t-white rounded-full animate-spin" />
      <span className="text-white/70 text-base font-medium tracking-widest uppercase">Loading…</span>
    </div>
  );
}

export function LudoGame() {
  const [resetKey, setResetKey] = useState(0);

  return (
    <div
      className="w-full h-screen flex flex-col overflow-hidden"
      style={{ background: APP.bgGradient }}
    >
      {/* ── Header ── */}
      <div className="flex-none flex items-center justify-between px-4 py-3">
        <a
          href="/"
          className="text-white/50 hover:text-white text-xs font-semibold tracking-widest uppercase transition-colors px-2 py-1"
        >
          ← Home
        </a>
        <span
          className="text-white/90 text-lg font-black tracking-[0.25em] uppercase"
          style={{ textShadow: APP.titleShadow }}
        >
          🎲 Ludo 3D
        </span>
        <div className="w-16" />
      </div>

      {/* ── Scoreboard strip ── */}
      <ScoreboardRow />

      {/* ── Board ── */}
      <div className="flex-1 flex items-center justify-center min-h-0 px-2">
        <div
          className="relative w-full"
          style={{ aspectRatio: '1 / 1', maxHeight: '100%' }}
        >
          <div className="absolute inset-0">
            <LudoScene resetKey={resetKey} />
          </div>

          {/* Reset view button — bottom-right corner of board */}
          <button
            onClick={() => setResetKey(k => k + 1)}
            title="Reset to top-down view"
            className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5
              bg-black/60 backdrop-blur-md border border-white/15 text-white/70
              hover:text-white hover:bg-black/80 active:scale-95
              text-xs font-semibold px-2.5 py-1.5 rounded-xl shadow-lg transition-all"
          >
            {/* crosshair / reset icon */}
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="8" cy="8" r="3" />
              <line x1="8" y1="1" x2="8" y2="4" />
              <line x1="8" y1="12" x2="8" y2="15" />
              <line x1="1" y1="8" x2="4" y2="8" />
              <line x1="12" y1="8" x2="15" y2="8" />
            </svg>
            Reset View
          </button>

          <WinnerModal />
        </div>
      </div>

      {/* ── Dice controls ── */}
      <DiceControls />
    </div>
  );
}
