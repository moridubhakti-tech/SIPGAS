import { useState } from 'react';
import { Play, Trophy, Volume2, VolumeX, ArrowLeft } from 'lucide-react';
import { LeaderboardEntry } from '../game/types';
import { LeaderboardPanel } from './LeaderboardPanel';

interface TitleScreenProps {
  bestScore: number;
  leaderboard: LeaderboardEntry[];
  muted: boolean;
  onStartGame: () => void;
  onToggleMute: () => void;
  onClearScores: () => void;
}

export function TitleScreen({
  bestScore,
  leaderboard,
  muted,
  onStartGame,
  onToggleMute,
  onClearScores,
}: TitleScreenProps) {
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-between p-6 sm:p-10 pointer-events-auto">
      {/* Top quiet utility row */}
      <div className="flex items-center justify-between w-full max-w-4xl mx-auto">
        <div className="text-xs text-slate-400 font-mono-num">
          {bestScore > 0 ? `Top Score · ${bestScore.toLocaleString()}` : 'Local Arcade Cabinet'}
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-300 bg-[#0B1120] border border-slate-800 rounded-lg hover:border-slate-600 hover:text-white transition-colors min-h-[40px] whitespace-nowrap shrink-0"
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
        >
          {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-[#00F0FF]" />}
          <span>{muted ? 'Muted' : 'Sound On'}</span>
        </button>
      </div>

      {/* Center hero lockup or Leaderboard view */}
      <div className="w-full max-w-2xl mx-auto flex flex-col items-center text-center my-auto">
        {!showLeaderboard ? (
          <>
            {/* Bespoke inline SVG Title Lockup */}
            <svg
              viewBox="0 0 640 164"
              className="w-full max-w-[540px] h-auto mb-5"
              role="img"
              aria-label="Prism Breaker"
            >
              <defs>
                <linearGradient id="prismTitleGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#00F0FF" />
                  <stop offset="52%" stopColor="#F8FAFC" />
                  <stop offset="100%" stopColor="#FF2A85" />
                </linearGradient>
                <linearGradient id="prismGemGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#00F0FF" />
                  <stop offset="100%" stopColor="#FF2A85" />
                </linearGradient>
              </defs>

              {/* Geometric Prism Emblem */}
              <polygon
                points="320,8 352,44 320,66 288,44"
                fill="none"
                stroke="url(#prismGemGrad)"
                strokeWidth="2.5"
              />
              <polygon
                points="320,16 340,42 320,56 300,42"
                fill="#00F0FF"
                fillOpacity="0.18"
              />

              {/* Title Lockup */}
              <text
                x="320"
                y="122"
                textAnchor="middle"
                fill="url(#prismTitleGrad)"
                fontFamily="'Chakra Petch', sans-serif"
                fontWeight="700"
                fontSize="64"
                letterSpacing="6"
              >
                PRISM BREAKER
              </text>

              {/* Clean underline accent */}
              <line x1="120" y1="142" x2="296" y2="142" stroke="#00F0FF" strokeWidth="2" strokeOpacity="0.65" />
              <circle cx="320" cy="142" r="3.5" fill="#FFB800" />
              <line x1="344" y1="142" x2="520" y2="142" stroke="#FF2A85" strokeWidth="2" strokeOpacity="0.65" />
            </svg>

            <p className="text-sm sm:text-base text-slate-300 max-w-md leading-relaxed mb-8">
              Deflect plasma spheres, unleash multi-ball and twin laser barrages, and shatter guardian cores every fifth stage.
            </p>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onStartGame}
                className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 text-base font-display font-bold tracking-wide text-[#060913] bg-[#00F0FF] hover:bg-[#5CF6FF] rounded-lg transition-colors min-h-[48px] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Start Game</span>
              </button>

              <button
                type="button"
                onClick={() => setShowLeaderboard(true)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-slate-200 bg-[#0B1120] border border-slate-700 hover:border-slate-500 hover:text-white rounded-lg transition-colors min-h-[48px] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trophy className="w-4 h-4 text-[#FFB800]" />
                <span>High Scores</span>
              </button>
            </div>
          </>
        ) : (
          <div className="w-full max-w-lg space-y-4 text-left">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShowLeaderboard(false)}
                className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-300 bg-[#0B1120] border border-slate-800 hover:border-slate-600 hover:text-white rounded-lg transition-colors min-h-[40px] whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={onStartGame}
                className="inline-flex items-center gap-2 px-5 py-2 text-xs font-display font-bold tracking-wide text-[#060913] bg-[#00F0FF] hover:bg-[#5CF6FF] rounded-lg transition-colors min-h-[40px] whitespace-nowrap shrink-0"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Start Game</span>
              </button>
            </div>

            <LeaderboardPanel entries={leaderboard} onClearScores={onClearScores} />
          </div>
        )}
      </div>

      {/* Single flat control-hint line */}
      <div className="w-full max-w-4xl mx-auto text-center">
        <p className="text-xs text-slate-400 tracking-wide">
          Mouse or A/D Move · Space Launch / Fire Laser · P / Esc Pause · M Mute
        </p>
      </div>
    </div>
  );
}
