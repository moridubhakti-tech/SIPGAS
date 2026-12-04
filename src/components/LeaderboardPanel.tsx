import { useState } from 'react';
import { Trash2, Trophy } from 'lucide-react';
import { LeaderboardEntry } from '../game/types';

interface LeaderboardPanelProps {
  entries: LeaderboardEntry[];
  highlightId?: string | null;
  onClearScores: () => void;
  compact?: boolean;
}

export function LeaderboardPanel({
  entries,
  highlightId = null,
  onClearScores,
  compact = false,
}: LeaderboardPanelProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="w-full bg-[#0B1120] border border-slate-800 rounded-lg overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-[#FFB800] shrink-0" />
          <h2 className="font-display text-sm font-bold tracking-wide text-slate-100">
            Local High Scores
          </h2>
        </div>

        {entries.length > 0 && (
          <div className="flex items-center gap-2">
            {confirmClear ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClearScores();
                    setConfirmClear(false);
                  }}
                  className="px-2.5 py-1 text-xs font-medium text-rose-200 bg-rose-950 border border-rose-800 rounded hover:bg-rose-900 transition-colors whitespace-nowrap shrink-0"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2.5 py-1 text-xs font-medium text-slate-300 bg-slate-800 rounded hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors whitespace-nowrap shrink-0"
                aria-label="Clear local high scores"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>
        )}
      </div>

      {entries.length === 0 ? (
        <div className={`${compact ? 'py-6' : 'py-10'} px-4 text-center`}>
          <p className="text-sm text-slate-400">
            No runs recorded yet. Play a match to claim the top rank.
          </p>
        </div>
      ) : (
        <div className={compact ? 'max-h-52 overflow-y-auto' : 'max-h-80 overflow-y-auto'}>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 text-xs text-slate-400">
                <th className="py-2.5 px-4 font-medium w-12">Rank</th>
                <th className="py-2.5 px-3 font-medium">Callsign</th>
                <th className="py-2.5 px-3 font-medium text-right">Score</th>
                <th className="py-2.5 px-3 font-medium text-right">Stage</th>
                {!compact && <th className="py-2.5 px-4 font-medium text-right">Max Combo</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm">
              {entries.map((entry, idx) => {
                const isHighlighted = highlightId === entry.id;
                const rankColor =
                  idx === 0
                    ? 'text-[#FFB800]'
                    : idx === 1
                    ? 'text-[#00F0FF]'
                    : idx === 2
                    ? 'text-[#FF2A85]'
                    : 'text-slate-400';

                return (
                  <tr
                    key={entry.id}
                    className={
                      isHighlighted
                        ? 'bg-[#00F0FF]/10 text-slate-50'
                        : 'hover:bg-slate-800/35 text-slate-200'
                    }
                  >
                    <td className={`py-2.5 px-4 font-mono-num font-bold ${rankColor}`}>
                      {String(idx + 1).padStart(2, '0')}
                    </td>
                    <td className="py-2.5 px-3 font-display font-semibold tracking-wide truncate max-w-[140px]">
                      {entry.callsign}
                    </td>
                    <td className="py-2.5 px-3 font-mono-num font-bold text-right text-slate-100">
                      {entry.score.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 font-mono-num text-right text-slate-300">
                      {entry.stage}
                    </td>
                    {!compact && (
                      <td className="py-2.5 px-4 font-mono-num text-right text-slate-400">
                        {entry.maxCombo}x
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
