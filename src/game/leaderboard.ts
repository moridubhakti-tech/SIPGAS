import { LeaderboardEntry } from './types';

const LEADERBOARD_KEY = 'prism_breaker_leaderboard_v1';
const MAX_ENTRIES = 10;

export function getLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is LeaderboardEntry =>
          typeof item === 'object' &&
          item !== null &&
          typeof item.callsign === 'string' &&
          typeof item.score === 'number' &&
          typeof item.stage === 'number'
      )
      .sort((a, b) => b.score - a.score || b.stage - a.stage)
      .slice(0, MAX_ENTRIES);
  } catch {
    return [];
  }
}

export function getBestScore(): number {
  const entries = getLeaderboard();
  return entries.length > 0 ? entries[0].score : 0;
}

export function qualifiesForLeaderboard(score: number): boolean {
  if (score <= 0) return false;
  const entries = getLeaderboard();
  if (entries.length < MAX_ENTRIES) return true;
  return score > entries[entries.length - 1].score;
}

export function addLeaderboardEntry(params: {
  callsign: string;
  score: number;
  stage: number;
  maxCombo: number;
  bricksDestroyed: number;
}): LeaderboardEntry[] {
  const cleanCallsign =
    params.callsign
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9 _-]/g, '')
      .slice(0, 12) || 'ACE';

  const newEntry: LeaderboardEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    callsign: cleanCallsign,
    score: Math.max(0, Math.floor(params.score)),
    stage: Math.max(1, Math.floor(params.stage)),
    maxCombo: Math.max(0, Math.floor(params.maxCombo)),
    bricksDestroyed: Math.max(0, Math.floor(params.bricksDestroyed)),
    dateIso: new Date().toISOString(),
  };

  const merged = [...getLeaderboard(), newEntry]
    .sort((a, b) => b.score - a.score || b.stage - a.stage)
    .slice(0, MAX_ENTRIES);

  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage quota issues
  }
  return merged;
}

export function clearLeaderboard(): void {
  try {
    localStorage.removeItem(LEADERBOARD_KEY);
  } catch {
    // Ignore storage errors
  }
}
