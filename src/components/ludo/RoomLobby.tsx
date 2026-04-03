'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

function getOrCreatePlayerId(): string {
  if (typeof window === 'undefined') return '';
  let id = sessionStorage.getItem('ludo_player_id');
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem('ludo_player_id', id);
  }
  return id;
}

type Tab = 'create' | 'join';

export function RoomLobby() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('create');
  const [name, setName] = useState('');
  const [maxPlayers, setMaxPlayers] = useState(4);
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Pre-populate name from session if available
    const saved = sessionStorage.getItem('ludo_player_name');
    if (saved) setName(saved);
  }, []);

  async function handleCreate() {
    if (!name.trim()) { setError('Enter your name first'); return; }
    setLoading(true);
    setError('');
    try {
      const playerId = getOrCreatePlayerId();
      sessionStorage.setItem('ludo_player_name', name.trim());
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId, playerName: name.trim(), maxPlayers }),
      });
      const data = await res.json();
      if (data.error) { setError(data.error); return; }
      router.push(`/room/${data.room.code}`);
    } catch {
      setError('Failed to create room. Try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleJoin() {
    const code = joinCode.trim().toUpperCase();
    if (!name.trim()) { setError('Enter your name first'); return; }
    if (code.length < 4) { setError('Enter a valid room code'); return; }
    setLoading(true);
    setError('');
    try {
      const playerId = getOrCreatePlayerId();
      sessionStorage.setItem('ludo_player_name', name.trim());
      const res = await fetch(`/api/rooms/${code}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId, playerName: name.trim() }),
      });
      const data = await res.json();
      if (data.error) { setError(data.error); return; }
      router.push(`/room/${code}`);
    } catch {
      setError('Failed to join room. Check the code and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center px-4 py-8"
      style={{ background: 'linear-gradient(160deg,#1e3a5f 0%,#0f2040 100%)' }}
    >
      {/* Back + header */}
      <div className="w-full max-w-sm flex items-center mb-8 gap-3">
        <a href="/" className="text-white/50 hover:text-white text-sm transition-colors">← Back</a>
        <h1 className="text-white font-black text-xl tracking-wider flex-1 text-center">🌐 Online Play</h1>
        <div className="w-12" />
      </div>

      {/* Card */}
      <div className="w-full max-w-sm bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-md shadow-2xl">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 p-1 bg-black/30 rounded-xl">
          {(['create', 'join'] as const).map(t => (
            <button
              key={t}
              onClick={() => { setTab(t); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${
                tab === t
                  ? 'bg-white text-gray-900 shadow'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              {t === 'create' ? 'Create Room' : 'Join Room'}
            </button>
          ))}
        </div>

        {/* Name input (shared) */}
        <div className="mb-4">
          <label className="block text-white/60 text-xs font-semibold mb-1.5 uppercase tracking-wider">Your Name</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Enter your name"
            maxLength={20}
            className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-white
              placeholder-white/30 text-sm outline-none focus:border-white/50 transition-colors"
          />
        </div>

        {tab === 'create' && (
          <>
            {/* Max players selector */}
            <div className="mb-6">
              <label className="block text-white/60 text-xs font-semibold mb-1.5 uppercase tracking-wider">Number of Players</label>
              <div className="flex gap-2">
                {[2, 3, 4].map(n => (
                  <button
                    key={n}
                    onClick={() => setMaxPlayers(n)}
                    className={`flex-1 py-2 rounded-xl text-sm font-bold border transition-all ${
                      maxPlayers === n
                        ? 'bg-cyan-500 border-cyan-400 text-white'
                        : 'border-white/20 text-white/50 hover:border-white/40 hover:text-white'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={handleCreate}
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold text-sm bg-cyan-500 hover:bg-cyan-400
                active:scale-95 transition-all text-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating…' : 'Create Room'}
            </button>
          </>
        )}

        {tab === 'join' && (
          <>
            <div className="mb-6">
              <label className="block text-white/60 text-xs font-semibold mb-1.5 uppercase tracking-wider">Room Code</label>
              <input
                type="text"
                value={joinCode}
                onChange={e => setJoinCode(e.target.value.toUpperCase())}
                placeholder="ABCDEF"
                maxLength={6}
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-white
                  placeholder-white/30 text-sm outline-none focus:border-white/50 transition-colors
                  font-mono tracking-[0.3em] text-center text-lg uppercase"
              />
            </div>
            <button
              onClick={handleJoin}
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold text-sm bg-cyan-500 hover:bg-cyan-400
                active:scale-95 transition-all text-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Joining…' : 'Join Room'}
            </button>
          </>
        )}

        {error && (
          <p className="mt-3 text-red-400 text-xs text-center font-medium">{error}</p>
        )}
      </div>

      {/* Info */}
      <p className="mt-6 text-white/30 text-xs text-center max-w-xs">
        Share the room code with friends so they can join from any device on the same network.
      </p>
    </div>
  );
}
