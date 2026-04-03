'use client';

import dynamic from 'next/dynamic';
import { GameHUD } from './GameHUD';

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

export function LudoGame() {
  return (
    <div
      className="w-full h-screen flex flex-col items-center justify-center overflow-hidden"
      style={{
        background: 'linear-gradient(160deg,#1e3a5f 0%,#0f2040 100%)',
        padding: '8px',
        gap: '6px',
      }}
    >
      {/* Title row with home button */}
      <div className="flex-none flex items-center justify-between w-full px-2"
        style={{ maxWidth: 'min(calc(100vw - 16px), calc(100vh - 60px))' }}>
        <a
          href="/"
          className="text-white/50 hover:text-white text-xs font-semibold tracking-widest uppercase transition-colors px-2 py-1"
        >
          ← Home
        </a>
        <span
          className="text-white/90 text-lg font-black tracking-[0.25em] uppercase"
          style={{ textShadow: '0 2px 12px rgba(0,0,0,0.6)' }}
        >
          🎲 Ludo 3D
        </span>
        <div className="w-16" />
      </div>

      {/*
        Square board container — always a 1:1 square.
        Takes the smaller of the available viewport width or height.
        On mobile: fills the screen width.
        On landscape/laptop: fills the screen height.
      */}
      <div
        className="relative flex-none"
        style={{
          width:  'min(calc(100vw - 16px), calc(100vh - 60px))',
          height: 'min(calc(100vw - 16px), calc(100vh - 60px))',
        }}
      >
        {/* Three.js canvas fills the square exactly */}
        <div className="absolute inset-0">
          <LudoScene />
        </div>

        {/* HUD overlay (player cards + dice bar) */}
        <GameHUD />
      </div>
    </div>
  );
}
