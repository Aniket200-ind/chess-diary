import React from 'react';
import { GameEntry } from '../types';
import { calculateSummary } from '../utils/chessUtils';
import { Eye, Target, Compass, XOctagon, Shuffle } from 'lucide-react';

interface SummaryCardsProps {
  games: GameEntry[];
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({ games }) => {
  const summary = calculateSummary(games);

  // Compute pattern cards with background colors, borders, badges and icons
  const patterns = [
    {
      id: 'tunnelVision',
      name: 'Tunnel vision',
      subtitle: 'Not considering every possiblity',
      icon: Eye,
      cardBg: 'bg-[#2B2215]/80 hover:bg-[#2B2215]',
      borderColor: 'border-[#48371F]',
      badgeBg: 'bg-[#3D2F1D]',
      textColor: 'text-[#E6A756]',
      accentColor: 'text-[#D99A46]',
      count: games.filter(
        (g) =>
          (g.mistakeCounts?.tunnelVision || 0) > 0 ||
          (g.biggestMistake || '').toLowerCase().includes('tunnel vision') ||
          (g.tags || []).some((t) => t.toLowerCase().includes('tunnel vision'))
      ).length,
    },
    {
      id: 'misses',
      name: 'Miss',
      subtitle: 'Tactical oversights',
      icon: Target,
      cardBg: 'bg-[#2B1F15]/80 hover:bg-[#2B1F15]',
      borderColor: 'border-[#48301F]',
      badgeBg: 'bg-[#3E2718]',
      textColor: 'text-[#E89246]',
      accentColor: 'text-[#D98236]',
      count: games.filter(
        (g) =>
          (g.mistakeCounts?.misses || 0) > 0 ||
          (g.criticalMoment || '').toLowerCase().includes('miss') ||
          (g.biggestMistake || '').toLowerCase().includes('miss')
      ).length,
    },
    {
      id: 'badOpeningDecisions',
      name: 'Bad opening decision',
      subtitle: 'Inaccurate prep / plans',
      icon: Compass,
      cardBg: 'bg-[#18232B]/80 hover:bg-[#18232B]',
      borderColor: 'border-[#233543]',
      badgeBg: 'bg-[#1D3240]',
      textColor: 'text-[#7BB2DF]',
      accentColor: 'text-[#5B8FB9]',
      count: games.filter(
        (g) =>
          (g.mistakeCounts?.badOpeningDecisions || 0) > 0 ||
          (g.biggestMistake || '').toLowerCase().includes('opening') ||
          (g.whatIDidWell || '').toLowerCase().includes('opening felt')
      ).length,
    },
    {
      id: 'blunders',
      name: 'Blunder',
      subtitle: 'Critical miscalculations',
      icon: XOctagon,
      cardBg: 'bg-[#2B1A1A]/80 hover:bg-[#2B1A1A]',
      borderColor: 'border-[#482525]',
      badgeBg: 'bg-[#3D1E1E]',
      textColor: 'text-[#E57E72]',
      accentColor: 'text-[#C86A5E]',
      count: games.filter(
        (g) =>
          (g.mistakeCounts?.blunders || 0) > 0 ||
          (g.biggestMistake || '').toLowerCase().includes('blunder')
      ).length,
    },
    {
      id: 'poorPositionTransformation',
      name: 'Poor position transformation',
      subtitle: 'Conversion & endgames',
      icon: Shuffle,
      cardBg: 'bg-[#231A2B]/80 hover:bg-[#231A2B]',
      borderColor: 'border-[#372548]',
      badgeBg: 'bg-[#332042]',
      textColor: 'text-[#B89FD9]',
      accentColor: 'text-[#9F86C0]',
      count: games.filter(
        (g) =>
          (g.mistakeCounts?.poorPositionTransformation || 0) > 0 ||
          (g.biggestMistake || '').toLowerCase().includes('position conversion') ||
          (g.biggestMistake || '').toLowerCase().includes('conversion') ||
          (g.biggestMistake || '').toLowerCase().includes('karo-kann')
      ).length,
    },
  ];

  return (
    <div
      id="summary-header-card"
      className="bg-[#181512] border border-[#26211C] rounded-2xl p-5 sm:p-7 md:p-8 shadow-2xl space-y-6 sm:space-y-7 bg-chess-pattern relative overflow-hidden"
    >
      {/* Top row: Brand & Big Serif Title with Right-aligned Stats */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
        {/* Left: Journal Title & Subtitle */}
        <div className="space-y-1.5 max-w-xl">
          <div className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#D99A46] font-bold">
            SELF-ANALYSIS LOG
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif-heading font-medium tracking-tight text-[#F5EFE6]">
            The Journal
          </h1>
          <p className="text-xs sm:text-sm text-[#8E877E] leading-relaxed pt-1">
            Every game reviewed. Every mistake named. Every lesson kept.
          </p>
        </div>

        {/* Right / Responsive Stats Grid */}
        <div className="grid grid-cols-4 gap-3 sm:gap-6 pt-1 items-baseline">
          {/* Games */}
          <div className="flex flex-col items-center md:items-end">
            <span className="text-2xl sm:text-3xl font-mono font-medium text-[#F5EFE6]">
              {summary.totalGames}
            </span>
            <span className="text-[9px] sm:text-[10px] font-mono uppercase tracking-widest text-[#7A7369] mt-0.5">
              GAMES
            </span>
          </div>

          {/* Wins */}
          <div className="flex flex-col items-center md:items-end">
            <span className="text-2xl sm:text-3xl font-mono font-medium text-[#58B69B]">
              {summary.wins}
            </span>
            <span className="text-[9px] sm:text-[10px] font-mono uppercase tracking-widest text-[#7A7369] mt-0.5">
              WINS
            </span>
          </div>

          {/* Losses */}
          <div className="flex flex-col items-center md:items-end">
            <span className="text-2xl sm:text-3xl font-mono font-medium text-[#E06A55]">
              {summary.losses}
            </span>
            <span className="text-[9px] sm:text-[10px] font-mono uppercase tracking-widest text-[#7A7369] mt-0.5">
              LOSSES
            </span>
          </div>

          {/* Avg Accuracy */}
          <div className="flex flex-col items-center md:items-end">
            <span className="text-2xl sm:text-3xl font-mono font-medium text-[#E6A756]">
              {summary.avgAccuracy}%
            </span>
            <span className="text-[9px] sm:text-[10px] font-mono uppercase tracking-widest text-[#7A7369] mt-0.5 text-right whitespace-nowrap">
              AVG. ACCURACY
            </span>
          </div>
        </div>
      </div>

      {/* RECURRING PATTERNS Individual Categorized Cards */}
      <div className="pt-2 border-t border-[#26211C]/80 space-y-3.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.2em] text-[#7A7369] font-bold">
            RECURRING PATTERNS
          </span>
        </div>

        {/* Pattern Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-3.5">
          {patterns.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                id={`pattern-card-${item.id}`}
                className={`${item.cardBg} border ${item.borderColor} rounded-xl p-3.5 sm:p-4 flex flex-col justify-between space-y-3 transition-all shadow-sm`}
              >
                {/* Card Top: Icon & Count Badge */}
                <div className="flex items-start justify-between gap-2">
                  <div className={`p-1.5 rounded-lg ${item.badgeBg} ${item.accentColor} shrink-0`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className={`px-2.5 py-0.5 rounded-full ${item.badgeBg} border ${item.borderColor}`}>
                    <span className={`text-xs sm:text-sm font-mono font-bold ${item.textColor}`}>
                      {item.count}
                    </span>
                  </div>
                </div>

                {/* Card Bottom: Name & Subtitle */}
                <div className="space-y-0.5">
                  <h4 className={`text-xs sm:text-sm font-semibold tracking-tight ${item.textColor} leading-snug line-clamp-1`}>
                    {item.name}
                  </h4>
                  <p className="text-[11px] text-[#A19A8F] leading-tight line-clamp-1">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
