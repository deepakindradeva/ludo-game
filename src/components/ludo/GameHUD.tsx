'use client';

import { useGameStore } from '@/store/gameStore';
import { PLAYERS, PLAYER_HEX, PlayerColor } from '@/lib/ludo-constants';

const PLAYER_LABEL: Record<PlayerColor, string> = {
  red: 'Red', blue: 'Blue', yellow: 'Yellow', green: 'Green',
};
const PLAYER_ANIMAL: Record<PlayerColor, string> = {
  red: 'Mouse', blue: 'Rabbit', yellow: 'Cat', green: 'Frog',
};
const PLAYER_BG: Record<PlayerColor, string> = {
  red: 'bg-red-500', blue: 'bg-blue-500', yellow: 'bg-yellow-400', green: 'bg-green-500',
};
const PLAYER_TEXT: Record<PlayerColor, string> = {
  red: 'text-red-100', blue: 'text-blue-100', yellow: 'text-yellow-900', green: 'text-green-100',
};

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

function TokenButton({ player, index, onClick }: { player: PlayerColor; index: number; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 px-3 py-2 rounded-xl font-semibold text-sm
        bg-white/90 text-gray-800 border-2 animate-bounce shadow-md active:scale-95 transition-transform"
      style={{ borderColor: PLAYER_HEX[player] }}
    >
      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: PLAYER_HEX[player] }} />
      Token {index + 1}
    </button>
  );
}

/** Top-left stacked player list */
function PlayerList({ currentPlayer, doneCount, scores }: {
  currentPlayer: PlayerColor;
  doneCount: (p: PlayerColor) => number;
  scores: Record<PlayerColor, number>;
}) {
  return (
    <div className="absolute top-3 left-3 flex flex-col gap-1 bg-black/55 backdrop-blur-md rounded-2xl px-3 py-2.5 border border-white/10 shadow-xl min-w-[170px]">
      {PLAYERS.map(p => {
        const isActive = p === currentPlayer;
        return (
          <div
            key={p}
            className={`flex items-center gap-2 px-2 py-1.5 rounded-xl transition-all
              ${isActive ? 'bg-white/20' : 'bg-transparent'}`}
          >
            {/* color dot */}
            <div
              className="w-3.5 h-3.5 rounded-full flex-shrink-0 shadow"
              style={{ backgroundColor: PLAYER_HEX[p] }}
            />
            {/* name + animal */}
            <div className="flex flex-col leading-none flex-1 min-w-0">
              <span className="text-white text-xs font-bold truncate">{PLAYER_LABEL[p]}</span>
              <span className="text-white/50 text-[10px]">{PLAYER_ANIMAL[p]}</span>
            </div>
            {/* score */}
            <span className="text-yellow-300 text-xs font-semibold tabular-nums">{scores[p]}</span>
            {/* done token pips */}
            <div className="flex gap-0.5 ml-1">
              {[0,1,2,3].map(i => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full border border-white/25 ${i < doneCount(p) ? PLAYER_BG[p] : 'bg-white/10'}`}
                />
              ))}
            </div>
            {isActive && <span className="text-yellow-300 text-xs ml-0.5">▶</span>}
          </div>
        );
      })}
    </div>
  );
}

/** Top-right score + help/pause */
function TopRightBar({ currentScore }: { currentScore: number }) {
  return (
    <div className="absolute top-3 right-3 flex items-center gap-2">
      <div className="bg-black/50 backdrop-blur-md rounded-2xl px-4 py-2 border border-white/10 shadow-xl">
        <span className="text-white/60 text-xs font-medium">Score</span>
        <div className="text-white font-black text-lg leading-none tabular-nums">{currentScore.toLocaleString()}</div>
      </div>
      <div className="flex flex-col gap-1.5">
        <button className="w-9 h-9 bg-black/50 backdrop-blur-md rounded-xl border border-white/15 text-white/70 text-sm font-bold flex items-center justify-center hover:bg-white/20 transition-colors shadow">
          ?
        </button>
        <button className="w-9 h-9 bg-black/50 backdrop-blur-md rounded-xl border border-white/15 text-white/70 text-sm flex items-center justify-center hover:bg-white/20 transition-colors shadow">
          ⏸
        </button>
      </div>
    </div>
  );
}

export function GameHUD() {
  const { tokens, currentPlayer, gamePhase, diceValue, movableTokens, rollDice, moveToken, winner, resetGame, scores } = useGameStore();
  const isRolling = gamePhase === 'rolling';
  const isMoving  = gamePhase === 'moving';

  const doneCount = (p: PlayerColor) => tokens[p].filter(t => t.phase === 'done').length;

  return (
    <>
      {/* Top-left player list */}
      <PlayerList currentPlayer={currentPlayer} doneCount={doneCount} scores={scores} />

      {/* Top-right score + icons */}
      <TopRightBar currentScore={scores[currentPlayer]} />

      {/* Bottom HUD bar */}
      <div className="absolute bottom-0 left-0 right-0 flex flex-col items-center gap-2 pb-4 pt-2 bg-gradient-to-t from-black/70 to-transparent">

        {/* Token selection row */}
        {isMoving && movableTokens.length > 1 && (
          <div className="flex gap-2 flex-wrap justify-center px-4">
            {movableTokens.map(idx => (
              <TokenButton
                key={idx}
                player={currentPlayer}
                index={idx}
                onClick={() => moveToken(idx)}
              />
            ))}
          </div>
        )}
        {isMoving && movableTokens.length > 1 && (
          <p className="text-white/70 text-xs">Choose a token — or tap it on the board</p>
        )}

        {/* Main roll row */}
        <div className="flex items-center gap-4 bg-black/60 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/10 shadow-xl">
          <DieFace value={diceValue} />
          <div className="flex flex-col gap-1">
            <div className={`text-xs font-bold px-2 py-0.5 rounded-full text-center ${PLAYER_BG[currentPlayer]} ${PLAYER_TEXT[currentPlayer]}`}>
              {PLAYER_LABEL[currentPlayer]}&apos;s Turn — {PLAYER_ANIMAL[currentPlayer]}
            </div>
            <button
              onClick={rollDice}
              disabled={!isRolling}
              className={`px-6 py-2 rounded-xl font-bold text-sm transition-all shadow
                ${isRolling
                  ? 'bg-white text-gray-900 hover:bg-gray-100 active:scale-95 cursor-pointer'
                  : 'bg-white/20 text-white/40 cursor-not-allowed'
                }`}
            >
              {isRolling ? '🎲 Roll' : isMoving ? 'Pick a token' : '...'}
            </button>
          </div>
        </div>
      </div>

      {/* Winner modal */}
      {winner && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/65 backdrop-blur-sm z-50">
          <div className="flex flex-col items-center gap-6 p-10 rounded-3xl shadow-2xl bg-black/85 border-2 border-white/20">
            <div className="text-7xl">🏆</div>
            <div className={`text-3xl font-black text-white px-6 py-2 rounded-2xl ${PLAYER_BG[winner]}`}>
              {PLAYER_LABEL[winner]} Wins! ({PLAYER_ANIMAL[winner]})
            </div>
            <div className="text-yellow-300 font-bold text-xl">
              Final Score: {scores[winner].toLocaleString()}
            </div>
            <button
              onClick={resetGame}
              className="px-8 py-3 bg-white text-gray-900 font-bold rounded-xl text-lg hover:bg-gray-100 active:scale-95 transition-all"
            >
              Play Again
            </button>
          </div>
        </div>
      )}
    </>
  );
}
