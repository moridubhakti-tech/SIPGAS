import { Pause, Volume2, VolumeX, Shield } from 'lucide-react';
import { HudSnapshot } from '../game/types';

interface HudOverlayProps {
  hud: HudSnapshot;
  muted: boolean;
  onTogglePause: () => void;
  onToggleMute: () => void;
}

export function HudOverlay({
  hud,
  muted,
  onTogglePause,
  onToggleMute,
}: HudOverlayProps) {
  const bossPct =
    hud.bossMaxHp > 0 ? Math.max(0, Math.min(100, (hud.bossHp / hud.bossMaxHp) * 100)) : 0;

  return (
    <div className="w-full flex flex-col gap-2 pointer-events-none select-none">
      {/* Perimeter Status Bar (sits cleanly above the canvas arena) */}
      <div className="flex items-center justify-between gap-4 px-3 py-2 bg-[#0B1120] border border-slate-800 rounded-lg">
        {/* Left: Score & Best */}
        <div className="flex items-center gap-5">
          <div>
            <div className="text-[11px] text-slate-400 leading-none mb-1">Score</div>
            <div className="font-mono-num text-lg sm:text-xl font-bold text-slate-50 leading-none">
              {hud.score.toLocaleString()}
            </div>
          </div>

          <div className="hidden sm:block h-7 w-px bg-slate-800" />

          <div className="hidden sm:block">
            <div className="text-[11px] text-slate-400 leading-none mb-1">Best</div>
            <div className="font-mono-num text-sm font-semibold text-slate-300 leading-none">
              {hud.highScore.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Center: Stage, Combo & Active Power-up Timers */}
        <div className="flex items-center gap-4 text-xs">
          <div className="text-center">
            <div className="text-[11px] text-slate-400 leading-none mb-1">Stage</div>
            <div className="font-mono-num text-sm font-bold text-[#00F0FF] leading-none">
              {String(hud.stage).padStart(2, '0')}
              {hud.isBossStage ? ' · Boss' : ''}
            </div>
          </div>

          {hud.combo >= 2 && (
            <>
              <div className="h-6 w-px bg-slate-800" />
              <div className="text-center">
                <div className="text-[11px] text-slate-400 leading-none mb-1">Combo</div>
                <div className="font-mono-num text-sm font-bold text-[#FFB800] leading-none">
                  {hud.combo}x
                </div>
              </div>
            </>
          )}

          {(hud.laserRemaining > 0 || hud.wideRemaining > 0 || hud.pierceRemaining > 0) && (
            <>
              <div className="hidden md:block h-6 w-px bg-slate-800" />
              <div className="hidden md:flex items-center gap-3 font-mono-num text-xs">
                {hud.laserRemaining > 0 && (
                  <span className="text-[#FF2A85] font-semibold">
                    Laser {hud.laserRemaining.toFixed(1)}s
                  </span>
                )}
                {hud.wideRemaining > 0 && (
                  <span className="text-[#00FF9D] font-semibold">
                    Wide {hud.wideRemaining.toFixed(1)}s
                  </span>
                )}
                {hud.pierceRemaining > 0 && (
                  <span className="text-[#FFB800] font-semibold">
                    Pierce {hud.pierceRemaining.toFixed(1)}s
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        {/* Right: Shields & Functional Controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1" aria-label={`Shields remaining: ${hud.lives}`}>
            {Array.from({ length: Math.max(3, hud.lives) }).map((_, i) => (
              <Shield
                key={i}
                className={`w-4 h-4 ${
                  i < hud.lives ? 'text-[#00F0FF] fill-[#00F0FF]/25' : 'text-slate-700'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              onClick={onToggleMute}
              className="p-2 text-slate-300 hover:text-white bg-slate-900 border border-slate-800 hover:border-slate-600 rounded-md transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center cursor-pointer"
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              title="Toggle Mute (M)"
            >
              {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-[#00F0FF]" />}
            </button>

            <button
              type="button"
              onClick={onTogglePause}
              className="p-2 text-slate-300 hover:text-white bg-slate-900 border border-slate-800 hover:border-slate-600 rounded-md transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center cursor-pointer"
              aria-label="Pause game"
              title="Pause (P or Esc)"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Boss Health Bar Strip (only shown on Boss Stages when boss is active) */}
      {hud.isBossStage && hud.bossName && (
        <div className="flex items-center gap-3 px-3 py-1.5 bg-[#0B1120] border border-[#FF2A85]/40 rounded-lg">
          <span className="font-display text-xs font-bold text-[#FF2A85] whitespace-nowrap shrink-0">
            {hud.bossName} {hud.bossPhase === 2 ? '· Phase 2' : ''}
          </span>
          <div className="flex-1 h-2 bg-slate-900 rounded-sm overflow-hidden">
            <div
              className="h-full bg-[#FF2A85] transition-[width] duration-100"
              style={{ width: `${bossPct}%` }}
            />
          </div>
          <span className="font-mono-num text-xs text-slate-300 whitespace-nowrap shrink-0">
            {hud.bossHp}/{hud.bossMaxHp}
          </span>
        </div>
      )}
    </div>
  );
}
