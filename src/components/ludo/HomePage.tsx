'use client';

import Link from 'next/link';

interface ModeCardProps {
  href: string;
  icon: string;
  title: string;
  subtitle: string;
  badge?: string;
  gradient: string;
  border: string;
}

function ModeCard({ href, icon, title, subtitle, badge, gradient, border }: ModeCardProps) {
  return (
    <Link href={href} className="group relative block">
      <div
        className={`relative flex flex-col items-center gap-3 p-6 rounded-2xl border-2 ${border}
          transition-all duration-200 cursor-pointer
          hover:scale-105 hover:shadow-2xl active:scale-100
          bg-gradient-to-br ${gradient}`}
      >
        {badge && (
          <span className="absolute -top-2.5 -right-2.5 text-xs font-bold px-2.5 py-0.5 rounded-full
            bg-yellow-400 text-yellow-900 shadow-md border border-yellow-500">
            {badge}
          </span>
        )}
        <div className="text-5xl drop-shadow-lg select-none">{icon}</div>
        <div className="text-center">
          <div className="text-white font-black text-lg tracking-wide">{title}</div>
          <div className="text-white/60 text-sm mt-0.5">{subtitle}</div>
        </div>
        <div className="text-white/30 group-hover:text-white/60 transition-colors text-xs font-semibold tracking-widest uppercase mt-1">
          Play Now →
        </div>
      </div>
    </Link>
  );
}

export function HomePage() {
  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center overflow-auto py-8 px-4"
      style={{ background: 'linear-gradient(160deg,#1e3a5f 0%,#0f2040 100%)' }}
    >
      {/* Header */}
      <div className="flex flex-col items-center gap-2 mb-10">
        <div className="text-6xl drop-shadow-2xl select-none mb-2">🎲</div>
        <h1
          className="text-white font-black text-4xl tracking-[0.2em] uppercase"
          style={{ textShadow: '0 4px 24px rgba(0,0,0,0.6)' }}
        >
          Ludo 3D
        </h1>
        <p className="text-white/50 text-sm tracking-widest uppercase">Choose your game mode</p>
      </div>

      {/* Mode cards */}
      <div className="w-full max-w-sm flex flex-col gap-4">
        <ModeCard
          href="/game/local"
          icon="👥"
          title="Local Play"
          subtitle="2–4 players, same device"
          gradient="from-indigo-700/80 to-indigo-900/80"
          border="border-indigo-500/40"
        />
        <ModeCard
          href="/game/ai"
          icon="🤖"
          title="VS Computer"
          subtitle="Play against AI opponents"
          badge="1 Player"
          gradient="from-purple-700/80 to-purple-900/80"
          border="border-purple-500/40"
        />
        <ModeCard
          href="/room"
          icon="🌐"
          title="Play Online"
          subtitle="Create or join a friend's room"
          badge="NEW"
          gradient="from-cyan-700/80 to-cyan-900/80"
          border="border-cyan-500/40"
        />
      </div>

      {/* Player count guide */}
      <div className="mt-8 flex flex-col items-center gap-1">
        <p className="text-white/30 text-xs text-center max-w-xs">
          Local Play and VS Computer support 2–4 players.<br />
          Online mode lets you invite friends via a room code.
        </p>
      </div>

      {/* Decorative token dots */}
      <div className="flex gap-3 mt-8">
        {(['#e8341c','#1a80d4','#f5c40a','#28b843'] as const).map((c, i) => (
          <div key={i} className="w-3 h-3 rounded-full opacity-60" style={{ backgroundColor: c }} />
        ))}
      </div>
    </div>
  );
}
