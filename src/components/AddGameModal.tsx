import React, { useState, useEffect } from 'react';
import { GameEntry, MistakeCounts, PlayerColor, GameResult } from '../types';
import { getTodayDateString } from '../utils/chessUtils';
import {
  X,
  Plus,
  Minus,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface AddGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (game: GameEntry) => void;
  editingGame: GameEntry | null;
  nextGameNumber: number;
  defaultDate?: string | null;
}

const COMMON_OPENINGS = [
  'Caro-Kann Defense',
  'Italian Game / Giuoco Piano',
  'Sicilian Defense (Open / Najdorf)',
  'Queen\'s Gambit Declined / Accepted',
  'French Defense',
  'King\'s Indian Defense',
  'Ruy Lopez (Spanish Game)',
  'Vienna Game / Gambit',
  'London System',
  'English Opening',
  'Scandinavian Defense',
];

export const AddGameModal: React.FC<AddGameModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingGame,
  nextGameNumber,
  defaultDate,
}) => {
  const [gameNumber, setGameNumber] = useState<number>(nextGameNumber);
  const [date, setDate] = useState<string>(() => defaultDate || getTodayDateString());
  const [gameUrl, setGameUrl] = useState<string>('');
  const [opponentRating, setOpponentRating] = useState<number>(1000);
  const [userRating, setUserRating] = useState<number>(1050);
  const [color, setColor] = useState<PlayerColor>('white');
  const [result, setResult] = useState<GameResult>('win');
  const [accuracy, setAccuracy] = useState<number>(80);
  const [timeControl, setTimeControl] = useState<string>('10 min');
  const [opening, setOpening] = useState<string>('');
  const [tagsInput, setTagsInput] = useState<string>('');

  const [mistakeCounts, setMistakeCounts] = useState<MistakeCounts>({
    blunders: 0,
    misses: 0,
    tunnelVision: 0,
    poorPositionTransformation: 0,
    badOpeningDecisions: 0,
    timeTrouble: 0,
    hangingMaterial: 0,
    inaccuracies: 0,
  });

  const [whatIDidWell, setWhatIDidWell] = useState<string>('');
  const [biggestMistake, setBiggestMistake] = useState<string>('');
  const [whyReason, setWhyReason] = useState<string>('');
  const [criticalMoment, setCriticalMoment] = useState<string>('');
  const [lesson, setLesson] = useState<string>('');
  const [nextGameAction, setNextGameAction] = useState<string>('');

  useEffect(() => {
    if (editingGame) {
      setGameNumber(editingGame.gameNumber);
      setDate(editingGame.date || defaultDate || getTodayDateString());
      setGameUrl(editingGame.gameUrl || '');
      setOpponentRating(editingGame.opponentRating || 1000);
      setUserRating(editingGame.userRating || 1000);
      setColor(editingGame.color || 'white');
      setResult(editingGame.result || 'win');
      setAccuracy(editingGame.accuracy || 80);
      setTimeControl(editingGame.timeControl || '10 min');
      setOpening(editingGame.opening || '');
      setTagsInput(editingGame.tags ? editingGame.tags.join(', ') : '');
      setMistakeCounts({
        blunders: editingGame.mistakeCounts?.blunders ?? 0,
        misses: editingGame.mistakeCounts?.misses ?? 0,
        tunnelVision: editingGame.mistakeCounts?.tunnelVision ?? 0,
        poorPositionTransformation: editingGame.mistakeCounts?.poorPositionTransformation ?? 0,
        badOpeningDecisions: editingGame.mistakeCounts?.badOpeningDecisions ?? 0,
        timeTrouble: editingGame.mistakeCounts?.timeTrouble ?? 0,
        hangingMaterial: editingGame.mistakeCounts?.hangingMaterial ?? 0,
        inaccuracies: editingGame.mistakeCounts?.inaccuracies ?? 0,
      });
      setWhatIDidWell(editingGame.whatIDidWell || '');
      setBiggestMistake(editingGame.biggestMistake || '');
      setWhyReason(editingGame.whyReason || '');
      setCriticalMoment(editingGame.criticalMoment || '');
      setLesson(editingGame.lesson || '');
      setNextGameAction(editingGame.nextGameAction || '');
    } else {
      // Clean blank state for newly logged games
      setGameNumber(nextGameNumber);
      setDate(defaultDate || getTodayDateString());
      setGameUrl('');
      setOpponentRating(1000);
      setUserRating(1000);
      setColor('white');
      setResult('win');
      setAccuracy(80);
      setTimeControl('10 min');
      setOpening('');
      setTagsInput('');
      setMistakeCounts({
        blunders: 0,
        misses: 0,
        tunnelVision: 0,
        poorPositionTransformation: 0,
        badOpeningDecisions: 0,
        timeTrouble: 0,
        hangingMaterial: 0,
        inaccuracies: 0,
      });
      setWhatIDidWell('');
      setBiggestMistake('');
      setWhyReason('');
      setCriticalMoment('');
      setLesson('');
      setNextGameAction('');
    }
  }, [editingGame, nextGameNumber, isOpen]);

  if (!isOpen) return null;

  const updateMistake = (key: keyof MistakeCounts, delta: number) => {
    setMistakeCounts((prev) => ({
      ...prev,
      [key]: Math.max(0, (prev[key] || 0) + delta),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const newGame: GameEntry = {
      id: editingGame ? editingGame.id : `game-${Date.now()}`,
      gameNumber: Number(gameNumber) || nextGameNumber,
      date,
      gameUrl: gameUrl.trim(),
      opponentRating: Number(opponentRating) || 1000,
      userRating: Number(userRating) || 1000,
      color,
      result,
      accuracy: Number(accuracy) || 75,
      timeControl,
      opening: opening.trim(),
      mistakeCounts,
      whatIDidWell: whatIDidWell.trim(),
      biggestMistake: biggestMistake.trim(),
      whyReason: whyReason.trim(),
      criticalMoment: criticalMoment.trim(),
      lesson: lesson.trim(),
      nextGameAction: nextGameAction.trim(),
      tags: parsedTags,
      createdAt: editingGame ? editingGame.createdAt : Date.now(),
      updatedAt: Date.now(),
    };

    if (newGame.result === 'win' && newGame.accuracy >= 85) {
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
        });
      } catch {}
    }

    onSave(newGame);
    onClose();
  };

  return (
    <div
      id="add-game-modal-overlay"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      <div
        id="add-game-modal-card"
        className="bg-[#181512] border border-[#26211C] rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[#26211C] bg-[#13110E]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#2A231B] border border-[#D99A46]/40 flex items-center justify-center text-[#E6A756] font-mono font-bold text-sm">
              #{gameNumber}
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-serif-heading text-[#F5EFE6] tracking-tight">
                {editingGame ? `Edit Game #${editingGame.gameNumber}` : 'Log & Analyze New Game'}
              </h2>
              <p className="text-xs text-[#8E877E]">
                Capture your reflections and insights in your own words
              </p>
            </div>
          </div>
          <button
            id="close-add-modal-btn"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#8E877E] hover:text-[#F5EFE6] hover:bg-[#221D18] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Section 1: Core Game Metadata */}
          <div className="bg-[#13110E] border border-[#26211C] rounded-xl p-4 space-y-4">
            <h3 className="text-xs font-mono font-bold text-[#D99A46] uppercase tracking-wider">
              1. Game Information & Settings
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {/* Date Picker */}
              <div>
                <label className="block text-xs font-semibold text-[#D0C8B8] mb-1">
                  Game Date
                </label>
                <input
                  id="input-game-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-[#181512] border border-[#2F2720] rounded-lg px-3 py-2 text-sm text-[#F5EFE6] focus:outline-none focus:border-[#D99A46]"
                  required
                />
              </div>

              {/* Game Number */}
              <div>
                <label className="block text-xs font-semibold text-[#D0C8B8] mb-1">
                  Game #
                </label>
                <input
                  id="input-game-number"
                  type="number"
                  min="1"
                  value={gameNumber}
                  onChange={(e) => setGameNumber(parseInt(e.target.value, 10) || 1)}
                  className="w-full bg-[#181512] border border-[#2F2720] rounded-lg px-3 py-2 text-sm text-[#F5EFE6] focus:outline-none focus:border-[#D99A46]"
                  required
                />
              </div>

              {/* Opponent Rating */}
              <div>
                <label className="block text-xs font-semibold text-[#D0C8B8] mb-1">
                  Opponent Rating
                </label>
                <input
                  id="input-opponent-rating"
                  type="number"
                  value={opponentRating}
                  onChange={(e) => setOpponentRating(parseInt(e.target.value, 10) || 0)}
                  className="w-full bg-[#181512] border border-[#2F2720] rounded-lg px-3 py-2 text-sm text-[#F5EFE6] focus:outline-none focus:border-[#D99A46]"
                  placeholder="e.g. 1032"
                  required
                />
              </div>

              {/* Your Rating */}
              <div>
                <label className="block text-xs font-semibold text-[#D0C8B8] mb-1">
                  Your Rating
                </label>
                <input
                  id="input-user-rating"
                  type="number"
                  value={userRating}
                  onChange={(e) => setUserRating(parseInt(e.target.value, 10) || 0)}
                  className="w-full bg-[#181512] border border-[#2F2720] rounded-lg px-3 py-2 text-sm text-[#F5EFE6] focus:outline-none focus:border-[#D99A46]"
                  placeholder="e.g. 1040"
                />
              </div>
            </div>

            {/* Row 2: Result, Color, Accuracy, Time Control */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {/* Result */}
              <div>
                <label className="block text-xs font-semibold text-[#D0C8B8] mb-1">Result</label>
                <div className="grid grid-cols-3 gap-1 bg-[#181512] p-1 rounded-lg border border-[#2F2720]">
                  <button
                    type="button"
                    onClick={() => setResult('win')}
                    className={`py-1 text-xs font-semibold rounded transition-colors ${
                      result === 'win'
                        ? 'bg-[#1B2B24] text-[#58B69B] border border-[#2C483D] shadow'
                        : 'text-[#8E877E] hover:text-[#D0C8B8]'
                    }`}
                  >
                    Win ✅
                  </button>
                  <button
                    type="button"
                    onClick={() => setResult('loss')}
                    className={`py-1 text-xs font-semibold rounded transition-colors ${
                      result === 'loss'
                        ? 'bg-[#2B1B1B] text-[#E06A55] border border-[#482C2C] shadow'
                        : 'text-[#8E877E] hover:text-[#D0C8B8]'
                    }`}
                  >
                    Loss ❌
                  </button>
                  <button
                    type="button"
                    onClick={() => setResult('draw')}
                    className={`py-1 text-xs font-semibold rounded transition-colors ${
                      result === 'draw'
                        ? 'bg-[#221D18] text-[#A19A8F] border border-[#2F2720] shadow'
                        : 'text-[#8E877E] hover:text-[#D0C8B8]'
                    }`}
                  >
                    Draw 🤝
                  </button>
                </div>
              </div>

              {/* Color */}
              <div>
                <label className="block text-xs font-semibold text-[#D0C8B8] mb-1">Played As</label>
                <div className="grid grid-cols-2 gap-1 bg-[#181512] p-1 rounded-lg border border-[#2F2720]">
                  <button
                    type="button"
                    onClick={() => setColor('white')}
                    className={`py-1 text-xs font-semibold rounded flex items-center justify-center gap-1 transition-colors ${
                      color === 'white'
                        ? 'bg-[#F5EFE6] text-[#13110E] font-bold shadow'
                        : 'text-[#8E877E] hover:text-[#D0C8B8]'
                    }`}
                  >
                    <span>⚪</span> White
                  </button>
                  <button
                    type="button"
                    onClick={() => setColor('black')}
                    className={`py-1 text-xs font-semibold rounded flex items-center justify-center gap-1 transition-colors ${
                      color === 'black'
                        ? 'bg-[#26211C] text-[#F5EFE6] border border-[#383027] shadow'
                        : 'text-[#8E877E] hover:text-[#D0C8B8]'
                    }`}
                  >
                    <span>⚫</span> Black
                  </button>
                </div>
              </div>

              {/* Accuracy % */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-[#D0C8B8]">Accuracy %</label>
                  <span className="text-xs font-mono font-bold text-[#E6A756]">{accuracy}%</span>
                </div>
                <input
                  id="input-accuracy-slider"
                  type="range"
                  min="30"
                  max="100"
                  value={accuracy}
                  onChange={(e) => setAccuracy(parseInt(e.target.value, 10))}
                  className="w-full accent-[#D99A46] cursor-pointer h-2 bg-[#221D18] rounded-lg"
                />
              </div>

              {/* Time Control */}
              <div>
                <label className="block text-xs font-semibold text-[#D0C8B8] mb-1">Time Control</label>
                <input
                  id="input-time-control"
                  type="text"
                  value={timeControl}
                  onChange={(e) => setTimeControl(e.target.value)}
                  className="w-full bg-[#181512] border border-[#2F2720] rounded-lg px-3 py-2 text-sm text-[#F5EFE6] focus:outline-none focus:border-[#D99A46]"
                  placeholder="e.g. 10 min, 3+2"
                />
              </div>
            </div>

            {/* Row 3: Game Link URL & Opening */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#D0C8B8] mb-1">
                  Chess.com / Lichess Game Link
                </label>
                <input
                  id="input-game-url"
                  type="url"
                  value={gameUrl}
                  onChange={(e) => setGameUrl(e.target.value)}
                  className="w-full bg-[#181512] border border-[#2F2720] rounded-lg px-3 py-2 text-sm text-[#F5EFE6] focus:outline-none focus:border-[#D99A46]"
                  placeholder="https://www.chess.com/game/live/..."
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#D0C8B8] mb-1">
                  Opening Played
                </label>
                <input
                  id="input-opening"
                  type="text"
                  list="openings-list"
                  value={opening}
                  onChange={(e) => setOpening(e.target.value)}
                  className="w-full bg-[#181512] border border-[#2F2720] rounded-lg px-3 py-2 text-sm text-[#F5EFE6] focus:outline-none focus:border-[#D99A46]"
                  placeholder="e.g. Caro-Kann Defense"
                />
                <datalist id="openings-list">
                  {COMMON_OPENINGS.map((op) => (
                    <option key={op} value={op} />
                  ))}
                </datalist>
              </div>
            </div>
          </div>

          {/* Section 2: Mistake Counters */}
          <div className="bg-[#13110E] border border-[#26211C] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-bold text-[#D99A46] uppercase tracking-wider">
                2. Mistake & Error Breakdown Counter
              </h3>
              <span className="text-[11px] font-mono text-[#8E877E]">Steppers</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {/* Blunders */}
              <div className="bg-[#181512] p-2.5 rounded-lg border border-[#482525] flex flex-col items-center">
                <span className="text-xs font-semibold text-[#E57E72] mb-1">Blunders</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateMistake('blunders', -1)}
                    className="p-1 rounded bg-[#221D18] text-[#D0C8B8] hover:bg-[#2C251F] cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-base font-mono font-bold text-[#F5EFE6] w-5 text-center">
                    {mistakeCounts.blunders}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateMistake('blunders', 1)}
                    className="p-1 rounded bg-[#221D18] text-[#D0C8B8] hover:bg-[#2C251F] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Misses */}
              <div className="bg-[#181512] p-2.5 rounded-lg border border-[#48301F] flex flex-col items-center">
                <span className="text-xs font-semibold text-[#E89246] mb-1">Misses</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateMistake('misses', -1)}
                    className="p-1 rounded bg-[#221D18] text-[#D0C8B8] hover:bg-[#2C251F] cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-base font-mono font-bold text-[#F5EFE6] w-5 text-center">
                    {mistakeCounts.misses}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateMistake('misses', 1)}
                    className="p-1 rounded bg-[#221D18] text-[#D0C8B8] hover:bg-[#2C251F] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Tunnel Vision */}
              <div className="bg-[#181512] p-2.5 rounded-lg border border-[#48371F] flex flex-col items-center">
                <span className="text-xs font-semibold text-[#E6A756] mb-1">Tunnel Vision</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateMistake('tunnelVision', -1)}
                    className="p-1 rounded bg-[#221D18] text-[#D0C8B8] hover:bg-[#2C251F] cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-base font-mono font-bold text-[#F5EFE6] w-5 text-center">
                    {mistakeCounts.tunnelVision}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateMistake('tunnelVision', 1)}
                    className="p-1 rounded bg-[#221D18] text-[#D0C8B8] hover:bg-[#2C251F] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Poor Position Transformation */}
              <div className="bg-[#181512] p-2.5 rounded-lg border border-[#372548] flex flex-col items-center">
                <span className="text-xs font-semibold text-[#B89FD9] mb-1">Poor Conversion</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateMistake('poorPositionTransformation', -1)}
                    className="p-1 rounded bg-[#221D18] text-[#D0C8B8] hover:bg-[#2C251F] cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-base font-mono font-bold text-[#F5EFE6] w-5 text-center">
                    {mistakeCounts.poorPositionTransformation}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateMistake('poorPositionTransformation', 1)}
                    className="p-1 rounded bg-[#221D18] text-[#D0C8B8] hover:bg-[#2C251F] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Bad Opening Decisions */}
              <div className="bg-[#181512] p-2.5 rounded-lg border border-[#233543] flex flex-col items-center">
                <span className="text-xs font-semibold text-[#7BB2DF] mb-1">Bad Opening</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateMistake('badOpeningDecisions', -1)}
                    className="p-1 rounded bg-[#221D18] text-[#D0C8B8] hover:bg-[#2C251F] cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-base font-mono font-bold text-[#F5EFE6] w-5 text-center">
                    {mistakeCounts.badOpeningDecisions}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateMistake('badOpeningDecisions', 1)}
                    className="p-1 rounded bg-[#221D18] text-[#D0C8B8] hover:bg-[#2C251F] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Detailed Self-Analysis Journal Fields */}
          <div className="space-y-4">
            {/* Field 1: What I did well */}
            <div className="bg-[#13110E] border border-[#26211C] rounded-xl p-4">
              <label className="block text-xs font-bold text-[#58B69B] mb-1.5">
                💪 1. What I did well
              </label>
              <textarea
                id="textarea-what-well"
                rows={2}
                value={whatIDidWell}
                onChange={(e) => setWhatIDidWell(e.target.value)}
                className="w-full bg-[#181512] border border-[#2F2720] rounded-lg p-3 text-sm text-[#F5EFE6] focus:outline-none focus:border-[#58B69B] leading-relaxed"
                placeholder="Write what went well in this game..."
                required
              />
            </div>

            {/* Field 2: Biggest mistake */}
            <div className="bg-[#13110E] border border-[#26211C] rounded-xl p-4">
              <label className="block text-xs font-bold text-[#E06A55] mb-1.5">
                ❌ 2. Biggest mistake
              </label>
              <textarea
                id="textarea-biggest-mistake"
                rows={2}
                value={biggestMistake}
                onChange={(e) => setBiggestMistake(e.target.value)}
                className="w-full bg-[#181512] border border-[#2F2720] rounded-lg p-3 text-sm text-[#F5EFE6] focus:outline-none focus:border-[#E06A55] leading-relaxed"
                placeholder="Describe your biggest mistake..."
                required
              />
            </div>

            {/* Field 3: Why? (Mindset & Psychology) */}
            <div className="bg-[#13110E] border border-[#26211C] rounded-xl p-4">
              <label className="block text-xs font-bold text-[#D99A46] mb-1.5">
                🧠 3. Why? (Mindset, Psychology & Clock)
              </label>
              <textarea
                id="textarea-why-reason"
                rows={2}
                value={whyReason}
                onChange={(e) => setWhyReason(e.target.value)}
                className="w-full bg-[#181512] border border-[#2F2720] rounded-lg p-3 text-sm text-[#F5EFE6] focus:outline-none focus:border-[#D99A46] leading-relaxed"
                placeholder="Why did this mistake happen? (Time pressure, overconfidence, fatigue, etc.)"
                required
              />
            </div>

            {/* Field 4: Critical Moment */}
            <div className="bg-[#13110E] border border-[#26211C] rounded-xl p-4">
              <label className="block text-xs font-bold text-[#E89246] mb-1.5">
                🎯 4. Critical moment & Move numbers
              </label>
              <textarea
                id="textarea-critical-moment"
                rows={2}
                value={criticalMoment}
                onChange={(e) => setCriticalMoment(e.target.value)}
                className="w-full bg-[#181512] border border-[#2F2720] rounded-lg p-3 text-sm text-[#F5EFE6] focus:outline-none focus:border-[#E89246] leading-relaxed"
                placeholder="Specific turning point move number or position..."
                required
              />
            </div>

            {/* Field 5: Golden Lesson */}
            <div className="bg-[#13110E] border border-[#26211C] rounded-xl p-4">
              <label className="block text-xs font-bold text-[#E6A756] mb-1.5">
                📚 5. Golden Lesson & Takeaway
              </label>
              <textarea
                id="textarea-lesson"
                rows={2}
                value={lesson}
                onChange={(e) => setLesson(e.target.value)}
                className="w-full bg-[#181512] border border-[#D99A46]/40 rounded-lg p-3 text-sm text-[#F5EFE6] focus:outline-none focus:border-[#D99A46] font-medium leading-relaxed"
                placeholder="Key principle or rule to carry forward..."
                required
              />
            </div>

            {/* Field 6: Next Game Commitment */}
            <div className="bg-[#13110E] border border-[#26211C] rounded-xl p-4">
              <label className="block text-xs font-bold text-[#7BB2DF] mb-1.5">
                🔁 6. Next game actionable habit
              </label>
              <textarea
                id="textarea-next-game"
                rows={2}
                value={nextGameAction}
                onChange={(e) => setNextGameAction(e.target.value)}
                className="w-full bg-[#181512] border border-[#2F2720] rounded-lg p-3 text-sm text-[#F5EFE6] focus:outline-none focus:border-[#7BB2DF] leading-relaxed"
                placeholder="Specific action rule for your next game..."
                required
              />
            </div>

            {/* Tags */}
            <div className="bg-[#13110E] border border-[#26211C] rounded-xl p-4">
              <label className="block text-xs font-semibold text-[#D0C8B8] mb-1">
                Custom Tags (comma separated)
              </label>
              <input
                id="input-tags"
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className="w-full bg-[#181512] border border-[#2F2720] rounded-lg px-3 py-2 text-xs text-[#F5EFE6] focus:outline-none focus:border-[#D99A46]"
                placeholder="e.g. Tunnel Vision, Time Management"
              />
            </div>
          </div>

          {/* Footer Submit Bar */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#26211C]">
            <button
              id="cancel-add-btn"
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-[#8E877E] hover:text-[#F5EFE6] bg-[#221D18] hover:bg-[#2C251F] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="save-game-btn"
              type="submit"
              className="px-6 py-2 rounded-xl text-sm font-bold text-[#13110E] bg-[#D99A46] hover:bg-[#E6A756] transition-all shadow-lg cursor-pointer"
            >
              {editingGame ? 'Update Game Analysis' : 'Save Game Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
