'use client';

import { useGameStore } from '@/store/gameStore';
import { PLAYERS, PLAYER_HEX, PlayerColor } from '@/lib/ludo-constants';
import { PLAYER_COLORS, HUD } from '@/lib/design-tokens';

const PLAYER_LABEL: Record<PlayerColor, string> = {
  red: 'Red', blue: 'Blue', yellow: 'Yellow', green: 'Green',
};
const PLAYER_ANIMAL: Record<PlayerColor, string> = {
  red: 'Mouse', blue: 'Rabbit', yellow: 'Cat', green: 'Frog',
};
const PLAYER_BG: Record<PlayerColor, string> = {
  red:    PLAYER_COLORS.red.twBg,
  blue:   PLAYER_COLORS.blue.twBg,
  yellow: PLAYER_COLORS.yellow.twBg,
  green:  PLAYER_COLORS.green.twBg,
};
const PLAYER_TEXT: Record<PlayerColor, string> = {
  red:    PLAYER_COLORS.red.twText,
  blue:   PLAYER_COLORS.blue.twText,
  yellow: PLAYER_COLORS.yellow.twText,
  green:  PLAYER_COLORS.green.twText,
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
    <div className="w-11 h-11 bg-white rounded-xl shadow-inner grid grid-cols-3 grid-rows-3 p-1.5 gap-1 flex-shrink-0">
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

/** Horizontal compact scoreboard — placed above the board */
export function ScoreboardRow() {
  const { tokens, currentPlayer, scores } = useGameStore();
  const doneCount = (p: PlayerColor) => tokens[p].filter(t => t.phase === 'done').length;

  return (
    <div className="flex-none flex gap-1.5 px-2 pb-1.5">
      {PLAYERS.map(p => {
        const isActive = p === currentPlayer;
        return (
          <div
            key={p}
            className="flex-1 flex items-center gap-1.5 px-2 py-1.5 rounded-xl backdrop-blur-md shadow transition-all"
            style={{
              background: isActive ? HUD.panelBgActive : HUD.panelBg,
              border: `1px solid ${HUD.panelBorder}`,
              boxShadow: isActive ? `0 0 0 1px ${HUD.activeBorder}` : undefined,
            }}
          >
            <div className="w-3 h-3 rounded-full flex-shrink-0 shadow" style={{ backgroundColor: PLAYER_HEX[p] }} />
            <div className="flex flex-col leading-none flex-1 min-w-0">
              <span className="text-white text-[10px] font-bold truncate">{PLAYER_LABEL[p]}</span>
              <span className="text-[9px] tabular-nums" style={{ color: HUD.accentColor }}>{scores[p]}</span>
            </div>
            <div className="flex gap-0.5">
              {[0,1,2,3].map(i => (
                <div
                  key={i}
                  className={`w-1.5 h-1.5 rounded-full border border-white/25
                    ${i < doneCount(p) ? PLAYER_BG[p] : 'bg-white/10'}`}
                />
              ))}
            </div>
            {isActive && <span className="text-yellow-300 text-[9px] ml-0.5">▶</span>}
          </div>
        );
      })}
    </div>
  );
}

/** Dice + turn status + roll button — placed below the board */
export function DiceControls() {
  const { currentPlayer, gamePhase, diceValue, movableTokens, rollDice, moveToken } = useGameStore();
  const isRolling = gamePhase === 'rolling';
  const isMoving  = gamePhase === 'moving';

  return (
    <div className="flex-none flex flex-col items-center gap-2 px-4 pt-2 pb-4">
      {/* Token selection row */}
      {isMoving && movableTokens.length > 1 && (
        <div className="flex flex-col items-center gap-1.5 w-full">
          <div className="flex gap-2 flex-wrap justify-center">
            {movableTokens.map(idx => (
              <TokenButton
                key={idx}
                player={currentPlayer}
                index={idx}
                onClick={() => moveToken(idx)}
              />
            ))}
          </div>
          <p className="text-white/70 text-xs">Choose a token — or tap it on the board</p>
        </div>
      )}

      {/* Main roll row */}
      <div
        className="flex items-center gap-4 backdrop-blur-md px-5 py-3 rounded-2xl shadow-xl w-full max-w-sm"
        style={{ background: HUD.panelBg, border: `1px solid ${HUD.panelBorder}` }}
      >
        <DieFace value={diceValue} />
        <div className="flex flex-col gap-1 flex-1 min-w-0">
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
  );
}

/** Winner modal — overlaid on the board */
export function WinnerModal() {
  const { winner, resetGame, scores } = useGameStore();
  if (!winner) return null;

  return (
    <div className="absolute inset-0 flex items-center justify-center backdrop-blur-sm z-50"
      style={{ background: HUD.modalBackdrop }}>
      <div className="flex flex-col items-center gap-6 p-10 rounded-3xl shadow-2xl border-2 border-white/20"
        style={{ background: HUD.modalBg }}>
        <div className="text-7xl">🏆</div>
        <div className={`text-3xl font-black text-white px-6 py-2 rounded-2xl ${PLAYER_BG[winner]}`}>
          {PLAYER_LABEL[winner]} Wins! ({PLAYER_ANIMAL[winner]})
        </div>
        <div className="font-bold text-xl" style={{ color: HUD.accentColor }}>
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
  );
}

/** Legacy export — kept for any existing imports */
export function GameHUD() {
  return <WinnerModal />;
}
