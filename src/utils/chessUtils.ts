import { GameEntry, MistakeCounts } from '../types';

export function calculateSummary(games: GameEntry[]) {
  const totalGames = games.length;
  const wins = games.filter((g) => g.result === 'win').length;
  const losses = games.filter((g) => g.result === 'loss').length;
  const draws = games.filter((g) => g.result === 'draw').length;

  const totalAccuracy = games.reduce((acc, g) => acc + (g.accuracy || 0), 0);
  const avgAccuracy = totalGames > 0 ? Math.round(totalAccuracy / totalGames) : 0;

  const mistakeTotals: MistakeCounts = {
    blunders: games.reduce((acc, g) => acc + (g.mistakeCounts?.blunders || 0), 0),
    misses: games.reduce((acc, g) => acc + (g.mistakeCounts?.misses || 0), 0),
    tunnelVision: games.reduce((acc, g) => acc + (g.mistakeCounts?.tunnelVision || 0), 0),
    poorPositionTransformation: games.reduce((acc, g) => acc + (g.mistakeCounts?.poorPositionTransformation || 0), 0),
    badOpeningDecisions: games.reduce((acc, g) => acc + (g.mistakeCounts?.badOpeningDecisions || 0), 0),
    timeTrouble: games.reduce((acc, g) => acc + (g.mistakeCounts?.timeTrouble || 0), 0),
    hangingMaterial: games.reduce((acc, g) => acc + (g.mistakeCounts?.hangingMaterial || 0), 0),
    inaccuracies: games.reduce((acc, g) => acc + (g.mistakeCounts?.inaccuracies || 0), 0),
  };

  return {
    totalGames,
    wins,
    losses,
    draws,
    avgAccuracy,
    mistakeTotals,
  };
}

export function formatFullDateHeading(dateStr: string): string {
  try {
    if (!dateStr) return 'All Dates';
    if (dateStr.includes('-')) {
      const parts = dateStr.split('-');
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const d = new Date(year, month, day);
      const weekday = d.toLocaleDateString('en-US', { weekday: 'long' });
      const monthName = d.toLocaleDateString('en-US', { month: 'long' });
      return `${weekday}, ${day} ${monthName} ${year}`;
    }
    return dateStr;
  } catch {
    return dateStr;
  }
}

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isTodayDate(dateStr: string): boolean {
  return dateStr === getTodayDateString();
}
