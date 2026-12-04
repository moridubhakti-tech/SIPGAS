import { useState, FormEvent } from 'react';
import { Play, RotateCcw, Home, ArrowRight, Check } from 'lucide-react';
import { GameState, HudSnapshot, LeaderboardEntry } from '../game/types';
import { LeaderboardPanel } from './LeaderboardPanel';

interface GameModalsProps {
  gameState: GameState;
  hud: HudSnapshot;
  leaderboard: LeaderboardEntry[];
  onResume: () => void;
  onRestart: () => void;
  onNextStage: () => void;
  onReturnTitle: () => void;
  onSaveScore: (callsign: string) => string | null;
  onClearScores: () => void;
}

export function GameModals({
  gameState,
  hud,
  leaderboard,
  onResume,
  onRestart,
  onNextStage,
  onReturnTitle,
  onSaveScore,
  onClearScores,
}: GameModalsProps) {
  const [callsign, setCallsign] = useState('ACE');
  const [savedEntryId, setSavedEntryId] = useState<string | null>(null);

  if (gameState !== 'PAUSED' && gameState !== 'STAGE_CLEAR' && gameState !== 'GAME_OVER') {
    return null;
  }

  const handleSubmitScore = (e: FormEvent) => {
    e.preventDefault();
    if (savedEntryId) return;
    const id = onSaveScore(callsign);
    setSavedEntryId(id);
  };

  if (gameState === 'STAGE_CLEAR') {
    return (
      <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-[#060913]/70">
        <div className="w-full max-w-sm bg-[#0B1120] border border-[#00F0FF]/50 rounded-lg p-6 text-center space-y-4">
          <div className="text-xs font-mono-num text-[#00F0FF]">
            Stage {String(hud.stage).padStart(2, '0')} Complete
          </div>
          <h2 className="font-display text-2xl font-bold text-white">
            {hud.isBossStage ? 'Guardian Shattered' : 'Sector Cleared'}
          </h2>
          <div className="flex items-center justify-center gap-4 text-sm text-slate-300 font-mono-num">
            <span>Bonus +{hud.stageBonus.toLocaleString()}</span>
            <span aria-hidden="true">·</span>
            <span>Score {hud.score.toLocaleString()}</span>
          </div>

          <button
            type="button"
            onClick={onNextStage}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-display font-bold text-[#060913] bg-[#00F0FF] hover:bg-[#5CF6FF] rounded-lg transition-colors min-h-[44px] cursor-pointer"
          >
            <span>Next Stage</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  if (gameState === 'PAUSED') {
    return (
      <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-[#060913]/80">
        <div className="w-full max-w-sm bg-[#0B1120] border border-slate-700 rounded-lg p-6 space-y-5">
          <div className="text-center space-y-1">
            <h2 className="font-display text-2xl font-bold text-white">Game Paused</h2>
            <p className="text-xs text-slate-400 font-mono-num">
              Stage {String(hud.stage).padStart(2, '0')} · Score {hud.score.toLocaleString()}
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onResume}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-display font-bold text-[#060913] bg-[#00F0FF] hover:bg-[#5CF6FF] rounded-lg transition-colors min-h-[44px] cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Resume</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSavedEntryId(null);
                onRestart();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-200 bg-slate-900 border border-slate-700 hover:border-slate-500 rounded-lg transition-colors min-h-[44px] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restart</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSavedEntryId(null);
                onReturnTitle();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-400 hover:text-white transition-colors min-h-[44px] cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>Back to Title</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // GAME_OVER modal
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-[#060913]/85 overflow-y-auto">
      <div className="w-full max-w-md bg-[#0B1120] border border-slate-700 rounded-lg p-6 space-y-5 my-auto">
        <div className="text-center space-y-1">
          <div className="text-xs font-mono-num text-[#FF2A85]">Run Ended</div>
          <h2 className="font-display text-2xl font-bold text-white">Game Over</h2>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-800 text-center">
          <div>
            <div className="text-[11px] text-slate-400">Final Score</div>
            <div className="font-mono-num text-base font-bold text-[#00F0FF]">
              {hud.score.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Stage</div>
            <div className="font-mono-num text-base font-bold text-slate-100">
              {String(hud.stage).padStart(2, '0')}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Max Combo</div>
            <div className="font-mono-num text-base font-bold text-[#FFB800]">
              {hud.maxCombo}x
            </div>
          </div>
        </div>

        {/* Save to Local Leaderboard */}
        {hud.score > 0 && (
          <div>
            {savedEntryId ? (
              <div className="flex items-center justify-center gap-2 py-2.5 text-xs font-semibold text-[#00FF9D] bg-[#00FF9D]/10 border border-[#00FF9D]/30 rounded-lg">
                <Check className="w-4 h-4" />
                <span>Score saved to local leaderboard</span>
              </div>
            ) : (
              <form onSubmit={handleSubmitScore} className="flex items-center gap-2">
                <input
                  type="text"
                  value={callsign}
                  onChange={(e) => setCallsign(e.target.value.toUpperCase())}
                  maxLength={12}
                  placeholder="Callsign"
                  aria-label="Enter callsign for leaderboard"
                  className="flex-1 px-3 py-2 text-sm font-display font-bold uppercase tracking-wider text-white bg-slate-900 border border-slate-700 rounded-lg focus:border-[#00F0FF] min-h-[42px]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-display font-bold text-[#060913] bg-[#FFB800] hover:bg-[#FFC933] rounded-lg transition-colors min-h-[42px] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Save Score
                </button>
              </form>
            )}
          </div>
        )}

        {/* Compact Leaderboard */}
        <LeaderboardPanel
          entries={leaderboard}
          highlightId={savedEntryId}
          onClearScores={onClearScores}
          compact
        />

        {/* End State Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setSavedEntryId(null);
              onRestart();
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-display font-bold text-[#060913] bg-[#00F0FF] hover:bg-[#5CF6FF] rounded-lg transition-colors min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSavedEntryId(null);
              onReturnTitle();
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-300 bg-slate-900 border border-slate-700 hover:border-slate-500 hover:text-white rounded-lg transition-colors min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Title</span>
          </button>
        </div>
      </div>
    </div>
  );
}
