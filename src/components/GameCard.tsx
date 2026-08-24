import React, { useState } from 'react';
import { GameEntry } from '../types';
import {
  ExternalLink,
  Brain,
  Copy,
  Check,
  Edit3,
  Trash2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface GameCardProps {
  game: GameEntry;
  onEdit: (game: GameEntry) => void;
  onDelete: (id: string) => void;
}

export const GameCard: React.FC<GameCardProps> = ({ game, onEdit, onDelete }) => {
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false); // Collapsed by default for a clean list, clickable to expand

  const handleCopyNotionSnippet = (e: React.MouseEvent) => {
    e.stopPropagation();
    const snippet = `### **Game #${game.gameNumber}: [Accuracy ${game.accuracy}%]**\n${game.gameUrl || ''}\n\n#### Opponent rating: ${game.opponentRating}\n#### Result: ${game.result === 'win' ? 'Win ✅' : game.result === 'loss' ? 'Loss ❌' : 'Draw 🤝'}\n\n#### 💪What I did well\n> ${game.whatIDidWell}\n\n#### ❌Biggest mistake:-\n> ${game.biggestMistake}\n\n#### 🧠 Why?\n> ${game.whyReason}\n\n#### 🎯 Critical moment\n> ${game.criticalMoment}\n\n#### 📚 Lesson\n> **${game.lesson}**\n\n### 🔁 Next game\n> ${game.nextGameAction}`;

    navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Determine chess annotation symbol for right side
  const getAnnotationSymbol = () => {
    if (game.accuracy >= 90) return '!!';
    if (game.accuracy >= 80) return '!';
    if (game.mistakeCounts.blunders >= 2 || game.accuracy < 70) return '??';
    if (game.mistakeCounts.misses > 0 || game.mistakeCounts.inaccuracies > 0) return '?!';
    return '!';
  };

  // Identify mistake tags present in this game
  const mistakeChips = [];

  const tunnelVisionCount = game.mistakeCounts?.tunnelVision || 0;
  if (
    tunnelVisionCount > 0 ||
    (game.biggestMistake || '').toLowerCase().includes('tunnel vision')
  ) {
    mistakeChips.push({
      label: tunnelVisionCount > 1 ? `Tunnel vision (${tunnelVisionCount})` : 'Tunnel vision',
      style: 'bg-[#2B2215] text-[#D99A46] border border-[#48371F]',
    });
  }

  const missCount = game.mistakeCounts?.misses || 0;
  if (
    missCount > 0 ||
    (game.criticalMoment || '').toLowerCase().includes('miss') ||
    (game.biggestMistake || '').toLowerCase().includes('miss')
  ) {
    mistakeChips.push({
      label: missCount > 1 ? `Miss (${missCount})` : 'Miss',
      style: 'bg-[#2B1F15] text-[#D98236] border border-[#48301F]',
    });
  }

  const poorConversionCount = game.mistakeCounts?.poorPositionTransformation || 0;
  if (
    poorConversionCount > 0 ||
    (game.biggestMistake || '').toLowerCase().includes('position conversion') ||
    (game.biggestMistake || '').toLowerCase().includes('conversion') ||
    (game.biggestMistake || '').toLowerCase().includes('karo-kann')
  ) {
    mistakeChips.push({
      label:
        poorConversionCount > 1
          ? `Poor position transformation (${poorConversionCount})`
          : 'Poor position transformation',
      style: 'bg-[#231A2B] text-[#9F86C0] border border-[#372548]',
    });
  }

  const blunderCount = game.mistakeCounts?.blunders || 0;
  if (
    blunderCount > 0 ||
    (game.biggestMistake || '').toLowerCase().includes('blunder')
  ) {
    mistakeChips.push({
      label: blunderCount > 1 ? `Blunder (${blunderCount})` : 'Blunder',
      style: 'bg-[#2B1A1A] text-[#C86A5E] border border-[#482525]',
    });
  }

  const badOpeningCount = game.mistakeCounts?.badOpeningDecisions || 0;
  if (
    badOpeningCount > 0 ||
    (game.biggestMistake || '').toLowerCase().includes('opening')
  ) {
    mistakeChips.push({
      label:
        badOpeningCount > 1
          ? `Bad opening decision (${badOpeningCount})`
          : 'Bad opening decision',
      style: 'bg-[#18232B] text-[#5B8FB9] border border-[#233543]',
    });
  }

  return (
    <div
      id={`game-card-${game.id}`}
      className="bg-[#181512] border border-[#26211C] hover:border-[#383027] rounded-2xl p-4 sm:p-5 shadow-xl transition-all duration-200"
    >
      {/* Header Row (Clickable to expand/collapse) */}
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer select-none"
      >
        {/* Left: Game Number, Win/Loss pill, Opponent rating */}
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs sm:text-sm font-mono text-[#8E877E] font-medium">
            Game {game.gameNumber}
          </span>

          {/* Win / Loss Pill */}
          {game.result === 'win' ? (
            <span className="px-2.5 py-0.5 bg-[#1B2B24] text-[#58B69B] border border-[#2C483D] text-xs font-semibold rounded-full flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#58B69B]" />
              Win
            </span>
          ) : game.result === 'loss' ? (
            <span className="px-2.5 py-0.5 bg-[#2B1B1B] text-[#E06A55] border border-[#482C2C] text-xs font-semibold rounded-full flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E06A55]" />
              Loss
            </span>
          ) : (
            <span className="px-2.5 py-0.5 bg-[#221D18] text-[#A19A8F] border border-[#2F2720] text-xs font-semibold rounded-full flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#A19A8F]" />
              Draw
            </span>
          )}

          <span className="text-xs sm:text-sm font-mono text-[#8E877E]">
            vs {game.opponentRating} rated
          </span>
        </div>

        {/* Right: Accuracy percentage, Chevron, Annotation notation */}
        <div className="flex items-center gap-3 self-end sm:self-auto">
          <span className="text-base sm:text-lg font-mono font-bold text-[#F5EFE6]">
            {game.accuracy}%
          </span>

          <div className="text-[#8E877E] hover:text-[#F5EFE6] transition-colors">
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>

          <span
            className={`text-lg sm:text-xl font-mono font-bold tracking-tighter ${
              getAnnotationSymbol() === '!!' || getAnnotationSymbol() === '!'
                ? 'text-[#D99A46]'
                : getAnnotationSymbol() === '??'
                ? 'text-[#E06A55]'
                : 'text-[#D98236]'
            }`}
          >
            {getAnnotationSymbol()}
          </span>
        </div>
      </div>

      {/* Mistake Chips Row */}
      {mistakeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mt-3">
          {mistakeChips.map((chip, idx) => (
            <span
              key={idx}
              className={`px-3 py-1 rounded-lg text-xs font-medium ${chip.style}`}
            >
              {chip.label}
            </span>
          ))}

          {game.tags &&
            game.tags.slice(0, 2).map((t, idx) => (
              <span
                key={`tag-${idx}`}
                className="px-2.5 py-0.5 rounded-lg text-[11px] font-sans bg-[#221D18] text-[#A19A8F] border border-[#2F2720]"
              >
                #{t}
              </span>
            ))}
        </div>
      )}

      {/* Expandable Analysis Body */}
      {isExpanded && (
        <div className="mt-5 pt-5 border-t border-[#26211C] space-y-6">
          {/* Quick Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
            <div className="flex items-center gap-2">
              {game.opening && (
                <span className="px-2.5 py-1 bg-[#18232B] text-[#5B8FB9] border border-[#233543] rounded-lg text-xs font-mono">
                  {game.opening}
                </span>
              )}
              {game.color && (
                <span className="text-xs font-mono text-[#8E877E]">
                  Playing as {game.color.toUpperCase()}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {game.gameUrl && (
                <a
                  href={game.gameUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="p-2 rounded-lg bg-[#221D18] hover:bg-[#2C251F] text-[#D0C8B8] hover:text-white border border-[#2F2720] transition-colors text-xs flex items-center gap-1"
                  title="Open on Chess.com / Lichess"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[#D99A46]" />
                  <span className="hidden sm:inline">View Game</span>
                </a>
              )}

              <button
                type="button"
                onClick={handleCopyNotionSnippet}
                className="p-2 rounded-lg bg-[#221D18] hover:bg-[#2C251F] text-[#D0C8B8] hover:text-white border border-[#2F2720] transition-colors"
                title="Copy as Markdown"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#58B69B]" /> : <Copy className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(game);
                }}
                className="p-2 rounded-lg bg-[#221D18] hover:bg-[#2C251F] text-[#D0C8B8] hover:text-[#D99A46] border border-[#2F2720] transition-colors"
                title="Edit Game Log"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(game.id);
                }}
                className="p-2 rounded-lg bg-[#221D18] hover:bg-[#2C1818] text-[#8E877E] hover:text-[#E06A55] border border-[#2F2720] transition-colors"
                title="Delete Entry"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 2-Column Responsive Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Left Column: Psychological Analysis, Critical Mistake, Strengths */}
            <div className="space-y-4">
              {/* Psychological Analysis ("Why?") */}
              {game.whyReason && (
                <section className="space-y-1.5">
                  <h4 className="text-[10px] font-mono font-bold text-[#D99A46] uppercase tracking-[0.2em] flex items-center gap-1.5">
                    <Brain className="w-3.5 h-3.5" />
                    <span>Psychological Analysis (Why?)</span>
                  </h4>
                  <div className="bg-[#13110E] p-4 rounded-xl border border-[#26211C]">
                    <p className="text-xs sm:text-sm text-[#D0C8B8] italic leading-relaxed">
                      "{game.whyReason}"
                    </p>
                  </div>
                </section>
              )}

              {/* Critical Mistake */}
              {(game.biggestMistake || game.criticalMoment) && (
                <section className="space-y-1.5">
                  <h4 className="text-[10px] font-mono font-bold text-[#E06A55] uppercase tracking-[0.2em] flex items-center gap-1.5">
                    <span>❌ The Critical Failure</span>
                  </h4>
                  <div className="bg-[#13110E] p-4 rounded-xl border border-[#26211C] space-y-2">
                    <div className="text-xs sm:text-sm font-semibold text-[#F5EFE6]">
                      {game.biggestMistake || 'Mistake occurred during critical phase'}
                    </div>
                    {game.criticalMoment && (
                      <p className="text-xs text-[#8E877E] leading-relaxed">
                        <strong className="text-[#D0C8B8]">Moment:</strong> {game.criticalMoment}
                      </p>
                    )}
                  </div>
                </section>
              )}

              {/* Strengths / What Went Well */}
              {game.whatIDidWell && (
                <section className="space-y-1.5">
                  <h4 className="text-[10px] font-mono font-bold text-[#58B69B] uppercase tracking-[0.2em] flex items-center gap-1.5">
                    <span>💪 Execution Strengths</span>
                  </h4>
                  <div className="bg-[#13110E] p-4 rounded-xl border border-[#26211C]">
                    <p className="text-xs sm:text-sm text-[#D0C8B8] leading-relaxed">
                      {game.whatIDidWell}
                    </p>
                  </div>
                </section>
              )}
            </div>

            {/* Right Column: Golden Lesson & Next Game Commitment */}
            <div className="space-y-4">
              {/* Golden Lesson */}
              {game.lesson && (
                <section className="space-y-1.5">
                  <h4 className="text-[10px] font-mono font-bold text-[#D99A46] uppercase tracking-[0.2em] flex items-center gap-1.5">
                    <span>📚 Golden Rule & Lesson</span>
                  </h4>
                  <div className="bg-[#1F1912] p-4 sm:p-5 rounded-xl border border-[#48371F] space-y-2">
                    <p className="text-xs sm:text-sm text-[#F5EFE6] font-medium leading-relaxed">
                      {game.lesson}
                    </p>
                  </div>
                </section>
              )}

              {/* Next Game Commitment */}
              {game.nextGameAction && (
                <section className="space-y-1.5">
                  <h4 className="text-[10px] font-mono font-bold text-[#7BB2DF] uppercase tracking-[0.2em] flex items-center gap-1.5">
                    <span>🔁 Next Game Actionable Habit</span>
                  </h4>
                  <div className="bg-[#13110E] p-4 rounded-xl border border-[#233543] space-y-2">
                    <p className="text-xs sm:text-sm text-[#D0C8B8] leading-relaxed">
                      {game.nextGameAction}
                    </p>
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
