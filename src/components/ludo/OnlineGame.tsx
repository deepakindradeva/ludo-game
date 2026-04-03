'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import type { Room, RoomGameState } from '@/lib/roomStore';
import { PLAYERS, PLAYER_HEX, PlayerColor } from '@/lib/ludo-constants';

const PLAYER_LABEL: Record<PlayerColor, string> = {
  red: 'Red', blue: 'Blue', yellow: 'Yellow', green: 'Green',
};
const PLAYER_BG: Record<PlayerColor, string> = {
  red: 'bg-red-500', blue: 'bg-blue-500', yellow: 'bg-yellow-400', green: 'bg-green-500',
};
const PLAYER_TEXT: Record<PlayerColor, string> = {
  red: 'text-red-100', blue: 'text-blue-100', yellow: 'text-yellow-900', green: 'text-green-100',
};

// ─── lazy-load 3D scene and substitute game store with online state ────────────
// We render a lightweight 2-D board for the online game to avoid sharing state
// between the Zustand local store and the server state.
// Instead we build a simple board renderer + HUD with the server's game state.

function DieFace({ value }: { value: number }) {
  const patterns: Record<number, boolean[]> = {
    1: [false,false,false, false,true,false, false,false,false],
    2: [true,false,false,  false,false,false, false,false,true],
    3: [true,false,false,  false,true,false,  false,false,true],
    4: [true,false,true,   false,false,false,  true,false,true],
    5: [true,false,true,   false,true,false,   true,false,true],
    6: [true,false,true,   true,false,true,    true,false,true],
  };
  const dots = patterns[value] ?? patterns[1];
  return (
    <div className="w-11 h-11 bg-white rounded-xl shadow-inner grid grid-cols-3 grid-rows-3 p-1.5 gap-1">
      {dots.map((on, i) => (
        <div key={i} className="flex items-center justify-center">
          {on && <div className="w-2 h-2 rounded-full bg-gray-800" />}
        </div>
      ))}
    </div>
  );
}

// ─── 2-D top-down board using canvas ─────────────────────────────────────────
// We reuse the existing full 3D scene via a different approach:
// Override the Zustand store temporarily when we have online state.
// This is the cleanest approach — inject online state into the existing 3D scene.

import { useGameStore } from '@/store/gameStore';
import type { TokenState as LocalTokenState } from '@/store/gameStore';

function useOnlineSyncedStore(game: RoomGameState | null, myColor: PlayerColor | null) {
  const setStoreState = useGameStore.setState;

  useEffect(() => {
    if (!game) return;
    // Sync server game state into the Zustand store so the 3D scene renders it
    setStoreState({
      tokens: game.tokens as Record<PlayerColor, LocalTokenState[]>,
      currentPlayer: game.currentPlayer,
      gamePhase: game.gamePhase === 'waiting' ? 'rolling' : game.gamePhase as 'rolling' | 'moving' | 'finished',
      diceValue: game.diceValue,
      movableTokens: myColor === game.currentPlayer ? game.movableTokens : [],
      winner: game.winner,
      consecutiveSixes: game.consecutiveSixes,
      rolledSix: game.rolledSix,
    });
  }, [game, myColor, setStoreState]);
}

const LudoScene = dynamic(
  () => import('./LudoScene').then(m => ({ default: m.LudoScene })),
  { ssr: false, loading: () => <LoadingBoard /> }
);

function LoadingBoard() {
  return (
    <div className="flex items-center justify-center w-full h-full">
      <div className="w-10 h-10 border-4 border-white/20 border-t-white rounded-full animate-spin" />
    </div>
  );
}

// ─── Lobby waiting room ───────────────────────────────────────────────────────
const COLOR_EMOJIS: Record<PlayerColor, string> = { red: '🔴', blue: '🔵', yellow: '🟡', green: '🟢' };

function WaitingLobby({
  room, myColor, isHost, onStart,
}: {
  room: Room; myColor: PlayerColor; isHost: boolean; onStart: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(room.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-sm">
      <div className="text-center">
        <p className="text-white/60 text-xs uppercase tracking-widest mb-2">Room Code</p>
        <div
          className="flex items-center gap-3 bg-white/10 border border-white/20 rounded-2xl px-6 py-4 cursor-pointer hover:bg-white/15 transition-colors"
          onClick={copy}
        >
          <span className="text-white font-mono font-black text-3xl tracking-[0.3em]">{room.code}</span>
          <span className="text-white/40 text-xs">{copied ? '✓ Copied!' : '📋'}</span>
        </div>
        <p className="text-white/40 text-xs mt-2">Share this code with friends</p>
      </div>

      {/* Players in room */}
      <div className="w-full bg-white/5 border border-white/10 rounded-2xl p-4">
        <p className="text-white/50 text-xs uppercase tracking-wider mb-3">Players ({room.players.length}/{room.maxPlayers})</p>
        <div className="flex flex-col gap-2">
          {room.players.map(p => (
            <div key={p.id} className="flex items-center gap-3">
              <span className="text-lg">{COLOR_EMOJIS[p.color]}</span>
              <span className="text-white text-sm font-semibold">{p.name}</span>
              {p.color === myColor && <span className="text-white/40 text-xs">(you)</span>}
              {p.id === room.players[0].id && <span className="text-yellow-400 text-xs">Host</span>}
            </div>
          ))}
          {Array.from({ length: room.maxPlayers - room.players.length }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 opacity-30">
              <span className="text-lg">⬜</span>
              <span className="text-white/50 text-sm">Waiting…</span>
            </div>
          ))}
        </div>
      </div>

      {isHost ? (
        <button
          onClick={onStart}
          disabled={room.players.length < 2}
          className="w-full py-3 rounded-xl font-bold text-sm bg-cyan-500 hover:bg-cyan-400
            active:scale-95 transition-all text-white shadow-lg disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {room.players.length < 2 ? 'Waiting for players…' : 'Start Game'}
        </button>
      ) : (
        <p className="text-white/50 text-sm text-center">Waiting for host to start…</p>
      )}
    </div>
  );
}

// ─── Online HUD ───────────────────────────────────────────────────────────────
function OnlineHUD({
  game, myColor, room, onRoll, onMove, onReset, rolling,
}: {
  game: RoomGameState;
  myColor: PlayerColor;
  room: Room;
  onRoll: () => void;
  onMove: (idx: number) => void;
  onReset: () => void;
  rolling: boolean;
}) {
  const isMyTurn = game.currentPlayer === myColor;
  const isMoving = game.gamePhase === 'moving';
  const isRolling = game.gamePhase === 'rolling';
  const doneCount = (p: PlayerColor) => game.tokens[p].filter(t => t.phase === 'done').length;
  const myPlayer = room.players.find(p => p.color === myColor);
  const currentPlayerName = room.players.find(p => p.color === game.currentPlayer)?.name ?? game.currentPlayer;

  return (
    <>
      {/* Winner overlay */}
      {game.winner && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/65 backdrop-blur-sm z-50">
          <div className="flex flex-col items-center gap-6 p-10 rounded-3xl shadow-2xl bg-black/85 border-2 border-white/20">
            <div className="text-7xl">🏆</div>
            <div className={`text-3xl font-black text-white px-6 py-2 rounded-2xl ${PLAYER_BG[game.winner]}`}>
              {room.players.find(p => p.color === game.winner)?.name ?? PLAYER_LABEL[game.winner]} Wins!
            </div>
            {myColor === room.players[0].color && (
              <button onClick={onReset} className="px-8 py-3 bg-white text-gray-900 font-bold rounded-xl text-lg hover:bg-gray-100 active:scale-95 transition-all">
                Play Again
              </button>
            )}
          </div>
        </div>
      )}

      {/* Bottom HUD */}
      <div className="absolute bottom-0 left-0 right-0 flex flex-col items-center gap-2 pb-4 pt-2 bg-gradient-to-t from-black/70 to-transparent">
        {/* Token select buttons */}
        {isMyTurn && isMoving && game.movableTokens.length > 1 && (
          <div className="flex gap-2 flex-wrap justify-center px-4">
            {game.movableTokens.map(idx => (
              <button
                key={idx}
                onClick={() => onMove(idx)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl font-semibold text-sm
                  bg-white/90 text-gray-800 border-2 animate-bounce shadow-md active:scale-95 transition-transform"
                style={{ borderColor: PLAYER_HEX[myColor] }}
              >
                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: PLAYER_HEX[myColor] }} />
                Token {idx + 1}
              </button>
            ))}
          </div>
        )}
        {isMyTurn && isMoving && game.movableTokens.length > 1 && (
          <p className="text-white/70 text-xs">Choose a token — or tap it on the board</p>
        )}

        {/* Main bar */}
        <div className="flex items-center gap-4 bg-black/60 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/10 shadow-xl">
          <DieFace value={game.diceValue} />
          <div className="flex flex-col gap-1">
            <div className={`text-xs font-bold px-2 py-0.5 rounded-full text-center ${PLAYER_BG[game.currentPlayer]} ${PLAYER_TEXT[game.currentPlayer]}`}>
              {isMyTurn ? "Your Turn" : `${currentPlayerName}'s Turn`}
            </div>
            {isMyTurn && isRolling ? (
              <button
                onClick={onRoll}
                disabled={rolling}
                className="px-6 py-2 rounded-xl font-bold text-sm bg-white text-gray-900 hover:bg-gray-100 active:scale-95 cursor-pointer transition-all shadow disabled:opacity-50"
              >
                {rolling ? '…' : '🎲 Roll'}
              </button>
            ) : (
              <div className="px-6 py-2 rounded-xl font-bold text-sm bg-white/20 text-white/40 text-center">
                {isMyTurn && isMoving ? 'Pick token' : 'Waiting…'}
              </div>
            )}
          </div>
          {/* My color badge */}
          <div className="flex flex-col items-center gap-1">
            <div className={`w-5 h-5 rounded-full ${PLAYER_BG[myColor]}`} />
            <span className="text-white/40 text-xs">{myPlayer?.name}</span>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Main online game component ───────────────────────────────────────────────
export function OnlineGame({ code }: { code: string }) {
  const router = useRouter();
  const [room, setRoom] = useState<Room | null>(null);
  const [myColor, setMyColor] = useState<PlayerColor | null>(null);
  const [playerId, setPlayerId] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Sync server game state → Zustand store for 3D rendering
  useOnlineSyncedStore(room?.game ?? null, myColor);

  // Override store's moveToken so 3D token clicks work
  const storeMove = useGameStore(s => s.moveToken);
  const moveTokenRef = useRef<(idx: number) => void>(() => {});

  const doMove = useCallback(async (tokenIndex: number) => {
    if (!playerId || actionLoading) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/rooms/${code}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId, action: 'move', tokenIndex }),
      });
      const data = await res.json();
      if (data.room) setRoom(data.room);
    } finally {
      setActionLoading(false);
    }
  }, [playerId, actionLoading, code]);

  moveTokenRef.current = doMove;

  // Patch the Zustand store's moveToken to go through the API
  useEffect(() => {
    useGameStore.setState({
      moveToken: (idx: number) => moveTokenRef.current(idx),
    });
  }, []);

  const doRoll = useCallback(async () => {
    if (!playerId || actionLoading) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/rooms/${code}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId, action: 'roll' }),
      });
      const data = await res.json();
      if (data.room) setRoom(data.room);
      else if (data.error) setFetchError(data.error);
    } finally {
      setActionLoading(false);
    }
  }, [playerId, actionLoading, code]);

  const doStart = useCallback(async () => {
    if (!playerId) return;
    const res = await fetch(`/api/rooms/${code}/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId, action: 'start' }),
    });
    const data = await res.json();
    if (data.room) setRoom(data.room);
  }, [playerId, code]);

  const doReset = useCallback(async () => {
    if (!playerId) return;
    const res = await fetch(`/api/rooms/${code}/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId, action: 'reset' }),
    });
    const data = await res.json();
    if (data.room) setRoom(data.room);
  }, [playerId, code]);

  // Poll for room state
  const fetchRoom = useCallback(async () => {
    try {
      const res = await fetch(`/api/rooms/${code}`);
      if (res.status === 404) { setFetchError('Room not found'); return; }
      const data = await res.json();
      if (data.room) { setRoom(data.room); setFetchError(''); }
    } catch {
      // silently ignore network blips
    }
  }, [code]);

  useEffect(() => {
    const pid = sessionStorage.getItem('ludo_player_id');
    if (!pid) { router.push('/room'); return; }
    setPlayerId(pid);
    fetchRoom();
    pollRef.current = setInterval(fetchRoom, 1500);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [fetchRoom, router]);

  // Determine my color from room players
  useEffect(() => {
    if (!room || !playerId) return;
    const me = room.players.find(p => p.id === playerId);
    if (me) setMyColor(me.color);
  }, [room, playerId]);

  if (fetchError) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(160deg,#1e3a5f 0%,#0f2040 100%)' }}>
        <div className="text-center">
          <p className="text-red-400 font-bold mb-4">{fetchError}</p>
          <a href="/room" className="text-cyan-400 underline text-sm">Back to lobby</a>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(160deg,#1e3a5f 0%,#0f2040 100%)' }}>
        <div className="w-10 h-10 border-4 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  const isHost = room.players[0]?.id === playerId;

  // Show waiting lobby
  if (!room.started) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8"
        style={{ background: 'linear-gradient(160deg,#1e3a5f 0%,#0f2040 100%)' }}>
        <div className="w-full max-w-sm flex items-center mb-6 gap-3">
          <a href="/room" className="text-white/50 hover:text-white text-sm transition-colors">← Back</a>
          <h1 className="text-white font-black text-xl tracking-wider flex-1 text-center">🎲 Ludo 3D</h1>
          <div className="w-12" />
        </div>
        <WaitingLobby room={room} myColor={myColor ?? 'red'} isHost={isHost} onStart={doStart} />
      </div>
    );
  }

  // Game in progress
  return (
    <div
      className="w-full h-screen flex flex-col items-center justify-center overflow-hidden"
      style={{ background: 'linear-gradient(160deg,#1e3a5f 0%,#0f2040 100%)', padding: '8px', gap: '6px' }}
    >
      {/* Title row */}
      <div className="flex-none flex items-center justify-between w-full px-2"
        style={{ maxWidth: 'min(calc(100vw - 16px), calc(100vh - 60px))' }}>
        <a href="/room" className="text-white/50 hover:text-white text-xs font-semibold tracking-widest uppercase transition-colors px-2 py-1">
          ← Leave
        </a>
        <span className="text-white/90 text-lg font-black tracking-[0.25em] uppercase"
          style={{ textShadow: '0 2px 12px rgba(0,0,0,0.6)' }}>
          🎲 {room.code}
        </span>
        <span className="text-white/40 text-xs px-2 py-1">
          {myColor ? `You = ${PLAYER_LABEL[myColor]}` : ''}
        </span>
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
        {myColor && (
          <OnlineHUD
            game={room.game}
            myColor={myColor}
            room={room}
            onRoll={doRoll}
            onMove={doMove}
            onReset={doReset}
            rolling={actionLoading}
          />
        )}
      </div>
    </div>
  );
}
