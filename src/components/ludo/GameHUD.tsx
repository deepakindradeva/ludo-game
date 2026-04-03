'use client';

import { useGameStore } from '@/store/gameStore';
import { PLAYERS, PLAYER_HEX, PlayerColor } from '@/lib/ludo-constants';

const PLAYER_LABEL: Record<PlayerColor, string> = {
  red: 'Red', blue: 'Blue', yellow: 'Yellow', green: 'Green',
};
const PLAYER_BG: Record<PlayerColor, string> = {
  red: 'bg-red-500', blue: 'bg-blue-500', yellow: 'bg-yellow-400', green: 'bg-green-500',
};
const PLAYER_RING: Record<PlayerColor, string> = {
  red: 'ring-red-300', blue: 'ring-blue-300', yellow: 'ring-yellow-200', green: 'ring-green-300',
};
const PLAYER_TEXT: Record<PlayerColor, string> = {
  red: 'text-red-100', blue: 'text-blue-100', yellow: 'text-yellow-900', green: 'text-green-100',
};

function DieFace({ value }: { value: number }) {
  // dot grid for a 3x3 matrix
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
      className={`flex items-center gap-2 px-3 py-2 rounded-xl font-semibold text-sm
        bg-white/90 text-gray-800 border-2 animate-bounce shadow-md active:scale-95 transition-transform`}
      style={{ borderColor: PLAYER_HEX[player] }}
    >
      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: PLAYER_HEX[player] }} />
      Token {index + 1}
    </button>
  );
}

function PlayerCard({ player, current, done }: { player: PlayerColor; current: boolean; done: number }) {
  const corner: Record<PlayerColor, string> = {
    blue: 'top-3 left-3',
    yellow: 'top-3 right-3',
    red: 'bottom-[7rem] left-3',
    green: 'bottom-[7rem] right-3',
  };
  return (
    <div className={`absolute ${corner[player]} flex flex-col gap-1.5 p-2.5 rounded-xl backdrop-blur-md border transition-all
      ${current ? 'border-white/60 bg-black/75 ring-2 ' + PLAYER_RING[player] : 'border-white/10 bg-black/40'}`}>
      <div className="flex items-center gap-2">
        <div className={`w-4 h-4 rounded-full ${PLAYER_BG[player]} shadow`} />
        <span className="text-white text-xs font-semibold">{PLAYER_LABEL[player]}</span>
        {current && <span className="text-yellow-300 text-xs leading-none">▶</span>}
      </div>
      {/* Token pips: filled = done */}
      <div className="flex gap-1">
        {[0,1,2,3].map(i => (
          <div key={i} className={`w-2.5 h-2.5 rounded-full border border-white/30
            ${i < done ? PLAYER_BG[player] : 'bg-white/10'}`} />
        ))}
      </div>
    </div>
  );
}

export function GameHUD() {
  const { tokens, currentPlayer, gamePhase, diceValue, movableTokens, rollDice, moveToken, winner, resetGame } = useGameStore();
  const isRolling = gamePhase === 'rolling';
  const isMoving = gamePhase === 'moving';

  const doneCount = (p: PlayerColor) => tokens[p].filter(t => t.phase === 'done').length;

  return (
    <>
      {/* Corner player cards */}
      {PLAYERS.map(p => (
        <PlayerCard key={p} player={p} current={currentPlayer === p} done={doneCount(p)} />
      ))}

      {/* Bottom HUD bar */}
      <div className="absolute bottom-0 left-0 right-0 flex flex-col items-center gap-2 pb-4 pt-2 bg-gradient-to-t from-black/70 to-transparent">

        {/* Token selection row (when in moving phase) */}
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

        {isMoving && movableTokens.length === 0 && (
          <p className="text-white/70 text-xs">No moves available</p>
        )}

        {/* Main roll row */}
        <div className="flex items-center gap-4 bg-black/60 backdrop-blur-md px-5 py-3 rounded-2xl border border-white/10 shadow-xl">
          {/* Dice face */}
          <DieFace value={diceValue} />

          {/* Info + button */}
          <div className="flex flex-col gap-1">
            <div className={`text-xs font-bold px-2 py-0.5 rounded-full text-center ${PLAYER_BG[currentPlayer]} ${PLAYER_TEXT[currentPlayer]}`}>
              {PLAYER_LABEL[currentPlayer]}&apos;s Turn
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
              {PLAYER_LABEL[winner]} Wins!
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
