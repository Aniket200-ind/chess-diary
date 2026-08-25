import React, { useState, useMemo } from 'react';
import { GameEntry } from '../types';
import { getTodayDateString, isTodayDate } from '../utils/chessUtils';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';

interface ChessCalendarProps {
  games: GameEntry[];
  selectedDate: string | null;
  onSelectDate: (date: string | null) => void;
}

export const ChessCalendar: React.FC<ChessCalendarProps> = ({
  games,
  selectedDate,
  onSelectDate,
}) => {
  // Determine initial year and month from selectedDate or current local date
  const getInitialYearMonth = () => {
    if (selectedDate && selectedDate.includes('-')) {
      const [y, m] = selectedDate.split('-');
      return { year: parseInt(y, 10), month: parseInt(m, 10) - 1 };
    }
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  };

  const initial = getInitialYearMonth();
  const [currentYear, setCurrentYear] = useState<number>(initial.year);
  const [currentMonth, setCurrentMonth] = useState<number>(initial.month); // 0-indexed

  const todayStr = useMemo(() => getTodayDateString(), []);

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const handleJumpToToday = () => {
    const now = new Date();
    setCurrentYear(now.getFullYear());
    setCurrentMonth(now.getMonth());
    onSelectDate(todayStr);
  };

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay();

  // Map of date strings "YYYY-MM-DD" to games list
  const gamesByDateMap = useMemo(() => {
    const map: Record<string, GameEntry[]> = {};
    games.forEach((g) => {
      if (!g.date) return;
      if (!map[g.date]) map[g.date] = [];
      map[g.date].push(g);
    });
    return map;
  }, [games]);

  // Unique sorted list of logged dates
  const loggedDateEntries = useMemo(() => {
    const dates = Object.keys(gamesByDateMap).sort((a, b) => b.localeCompare(a));
    return dates.map((d) => {
      const dayGames = gamesByDateMap[d] || [];
      const wins = dayGames.filter((g) => g.result === 'win').length;
      const losses = dayGames.filter((g) => g.result === 'loss').length;
      const draws = dayGames.filter((g) => g.result === 'draw').length;

      // Format "24 Aug"
      const parts = d.split('-');
      const dayNum = parseInt(parts[2] || '1', 10);
      const monthIdx = parseInt(parts[1] || '8', 10) - 1;
      const shortMonth = monthNames[monthIdx]?.substring(0, 3) || 'Aug';
      const label = `${dayNum} ${shortMonth}`;

      let recordStr = `${dayGames.length} game${dayGames.length > 1 ? 's' : ''}`;
      if (wins > 0 || losses > 0) {
        recordStr += ` · ${wins}W`;
        if (losses > 0) recordStr += ` ${losses}L`;
        if (draws > 0) recordStr += ` ${draws}D`;
      }

      return {
        rawDate: d,
        label,
        recordStr,
        count: dayGames.length,
      };
    });
  }, [gamesByDateMap]);

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyPrefixSlots = Array.from({ length: firstDayOfWeek }, (_, i) => i);
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);

  return (
    <div className="space-y-4">
      {/* Calendar Box */}
      <div
        id="chess-calendar-card"
        className="bg-[#181512] border border-[#26211C] rounded-2xl p-4 sm:p-5 shadow-2xl select-none"
      >
        {/* Month & Year Navigation Header */}
        <div className="flex items-center justify-between mb-4">
          <button
            id="calendar-prev-month"
            onClick={handlePrevMonth}
            className="w-8 h-8 rounded-lg bg-[#221D18] hover:bg-[#2C251F] border border-[#2F2720] text-[#A19A8F] hover:text-[#F5EFE6] flex items-center justify-center transition-colors cursor-pointer"
            title="Previous Month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 text-[#D0C8B8] font-mono font-medium text-sm">
            <CalendarIcon className="w-3.5 h-3.5 text-[#D99A46]" />
            <span className="tracking-wide">
              {monthNames[currentMonth]} {currentYear}
            </span>
            <button
              onClick={handleJumpToToday}
              className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-[#2A2219] text-[#D99A46] hover:bg-[#342A1E] border border-[#3E3020] transition-colors ml-1 cursor-pointer"
              title="Jump to Today"
            >
              Today
            </button>
          </div>

          <button
            id="calendar-next-month"
            onClick={handleNextMonth}
            className="w-8 h-8 rounded-lg bg-[#221D18] hover:bg-[#2C251F] border border-[#2F2720] text-[#A19A8F] hover:text-[#F5EFE6] flex items-center justify-center transition-colors cursor-pointer"
            title="Next Month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Weekday headers: S M T W T F S */}
        <div className="grid grid-cols-7 text-center mb-2.5">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => (
            <div
              key={idx}
              className="text-xs font-mono font-medium text-[#7A7369] py-1"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-y-2 text-center">
          {emptyPrefixSlots.map((slot) => (
            <div key={`empty-${slot}`} className="h-9 w-full" />
          ))}

          {daysArray.map((day) => {
            const dateStr = `${currentYear}-${pad(currentMonth + 1)}-${pad(day)}`;
            const dayGames = gamesByDateMap[dateStr] || [];
            const hasGames = dayGames.length > 0;
            const isSelected = selectedDate === dateStr;
            const isToday = todayStr === dateStr;

            return (
              <div key={dateStr} className="flex items-center justify-center">
                <button
                  id={`calendar-day-${dateStr}`}
                  onClick={() => {
                    if (isSelected) {
                      onSelectDate(null);
                    } else {
                      onSelectDate(dateStr);
                    }
                  }}
                  className={`w-9 h-9 sm:w-9 sm:h-9 rounded-xl flex flex-col items-center justify-center transition-all relative cursor-pointer ${
                    isSelected
                      ? 'border-2 border-[#D99A46] bg-[#2A2219] text-[#E6A756] font-bold shadow-[0_0_10px_rgba(217,154,70,0.2)]'
                      : isToday
                      ? 'ring-1 ring-[#D99A46]/70 bg-[#221B13] text-[#F5EFE6] font-semibold hover:bg-[#2A2219]'
                      : hasGames
                      ? 'text-[#F5EFE6] hover:bg-[#26201A] font-semibold'
                      : 'text-[#8E877E] hover:text-[#E0D8CB] hover:bg-[#221D18]'
                  }`}
                  title={`${dateStr}${isToday ? ' (Today)' : ''}: ${hasGames ? `${dayGames.length} game(s)` : 'No games'}`}
                >
                  <span className="text-xs font-mono leading-none">{day}</span>

                  {/* Indicator dots: green for logged games, amber dot for empty today */}
                  {hasGames ? (
                    <div className="flex items-center justify-center gap-0.5 mt-1">
                      {Array.from({ length: Math.min(dayGames.length, 3) }).map((_, dotIdx) => (
                        <span
                          key={dotIdx}
                          className="w-1 h-1 rounded-full bg-[#58B69B]"
                        />
                      ))}
                    </div>
                  ) : isToday ? (
                    <span className="w-1 h-1 rounded-full bg-[#D99A46] mt-1" />
                  ) : null}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* LOGGED DATES Section */}
      <div
        id="logged-dates-card"
        className="bg-[#181512] border border-[#26211C] rounded-2xl p-4 sm:p-5 shadow-2xl space-y-3"
      >
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#7A7369] font-bold">
            LOGGED DATES
          </span>
          {selectedDate && (
            <button
              id="clear-date-filter"
              onClick={() => onSelectDate(null)}
              className="text-[10px] font-mono text-[#D99A46] hover:underline uppercase tracking-wider cursor-pointer"
            >
              Show All
            </button>
          )}
        </div>

        <div className="space-y-1.5">
          {loggedDateEntries.length === 0 ? (
            <div className="text-xs text-[#7A7369] py-2 text-center">No dates recorded yet</div>
          ) : (
            loggedDateEntries.map((item) => {
              const isSelected = selectedDate === item.rawDate;

              return (
                <button
                  key={item.rawDate}
                  id={`logged-date-btn-${item.rawDate}`}
                  onClick={() => onSelectDate(isSelected ? null : item.rawDate)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl transition-all cursor-pointer text-left ${
                    isSelected
                      ? 'bg-[#2A231B] border border-[#D99A46]/40 shadow-sm'
                      : 'bg-transparent hover:bg-[#221D18] border border-transparent'
                  }`}
                >
                  <span
                    className={`text-xs font-mono font-bold ${
                      isSelected ? 'text-[#E6A756]' : 'text-[#D0C8B8]'
                    }`}
                  >
                    {item.label}
                  </span>
                  <span className="text-xs font-mono text-[#8E877E]">{item.recordStr}</span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
