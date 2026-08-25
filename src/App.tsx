import React, { useState, useEffect, useMemo } from 'react';
import { GameEntry } from './types';
import { INITIAL_GAMES } from './data/initialGames';
import { formatFullDateHeading, getTodayDateString, isTodayDate } from './utils/chessUtils';
import { SummaryCards } from './components/SummaryCards';
import { GameCard } from './components/GameCard';
import { AddGameModal } from './components/AddGameModal';
import { ChessCalendar } from './components/ChessCalendar';
import { SyncHeader } from './components/SyncHeader';
import {
  auth,
  subscribeToUserGames,
  saveUserGame,
  deleteUserGame,
  syncInitialGamesIfEmpty,
  checkRedirectResult,
  subscribeToAuth,
} from './lib/firebase';
import { User } from 'firebase/auth';
import { Plus, BookOpen } from 'lucide-react';

const STORAGE_KEY = 'chess_self_analysis_games_v2';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  const [games, setGames] = useState<GameEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {}
    return INITIAL_GAMES;
  });

  // Automatically default to the current day/date of today
  const [selectedDate, setSelectedDate] = useState<string | null>(() => getTodayDateString());

  // Add/Edit modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<GameEntry | null>(null);

  // 1. Firebase onAuthStateChanged listener
  useEffect(() => {
    // Check if user returned from mobile redirect flow
    checkRedirectResult()
      .then((redirectUser) => {
        if (redirectUser) {
          setUser(redirectUser);
        }
      })
      .catch((e) => {
        console.warn('Redirect check result notice:', e);
      });

    // Real-time auth state subscription
    const unsubscribe = subscribeToAuth(
      (currentUser) => {
        setUser(currentUser);
        setIsLoadingAuth(false);
      },
      (err) => {
        console.error('Auth state error:', err);
        setIsLoadingAuth(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // 2. Real-time Firestore Sync when user is authenticated
  useEffect(() => {
    if (!user) return;

    setIsSyncing(true);
    let isFirstLoad = true;

    const unsubscribe = subscribeToUserGames(
      user.uid,
      async (cloudGames) => {
        setIsSyncing(false);
        if (cloudGames.length > 0) {
          setGames(cloudGames);
        } else if (isFirstLoad) {
          // If cloud has no games yet, sync existing local games into Firestore
          isFirstLoad = false;
          try {
            const currentLocalGames = games.length > 0 ? games : INITIAL_GAMES;
            await syncInitialGamesIfEmpty(user.uid, currentLocalGames);
          } catch (e) {
            console.error('Failed to sync initial games to cloud:', e);
          }
        }
      },
      (error) => {
        setIsSyncing(false);
        console.error('Firestore listener error:', error);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // 3. Local fallback persistence
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(games));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  }, [games]);

  // Filtered games based on calendar selection
  const filteredGames = useMemo(() => {
    return games.filter((g) => {
      if (selectedDate && g.date !== selectedDate) {
        return false;
      }
      return true;
    });
  }, [games, selectedDate]);

  // Game CRUD Handlers
  const handleSaveGame = async (savedGame: GameEntry) => {
    // Optimistic local update
    setGames((prev) => {
      const exists = prev.some((g) => g.id === savedGame.id);
      if (exists) {
        return prev.map((g) => (g.id === savedGame.id ? savedGame : g));
      }
      return [savedGame, ...prev];
    });

    if (savedGame.date) {
      setSelectedDate(savedGame.date);
    }
    setEditingGame(null);

    // Cloud database persistence if signed in
    if (user) {
      try {
        setIsSyncing(true);
        await saveUserGame(user.uid, savedGame);
        setIsSyncing(false);
      } catch (err) {
        console.error('Failed to save game to cloud:', err);
        setIsSyncing(false);
      }
    }
  };

  const handleEditGame = (game: GameEntry) => {
    setEditingGame(game);
    setIsAddModalOpen(true);
  };

  const handleDeleteGame = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this game analysis entry?')) {
      setGames((prev) => prev.filter((g) => g.id !== id));

      if (user) {
        try {
          setIsSyncing(true);
          await deleteUserGame(user.uid, id);
          setIsSyncing(false);
        } catch (err) {
          console.error('Failed to delete game from cloud:', err);
          setIsSyncing(false);
        }
      }
    }
  };

  const nextGameNumber =
    games.length > 0 ? Math.max(...games.map((g) => g.gameNumber || 0)) + 1 : 1;

  const dateHeading = selectedDate
    ? isTodayDate(selectedDate)
      ? `Today · ${formatFullDateHeading(selectedDate)}`
      : formatFullDateHeading(selectedDate)
    : 'All Recorded Games';

  return (
    <div className="min-h-screen bg-[#13110E] text-[#E0D8CB] font-sans selection:bg-[#D99A46] selection:text-black pb-24 relative overflow-x-hidden">
      {/* Background ambient lighting */}
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_-10%,rgba(217,154,70,0.06),transparent_60%)]" />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 md:pt-8 space-y-6 sm:space-y-8 relative z-10">
        {/* Sync & Auth Header */}
        <SyncHeader
          user={user}
          isLoadingAuth={isLoadingAuth}
          isSyncing={isSyncing}
          onUserUpdate={setUser}
        />

        {/* Top Summary Banner */}
        <SummaryCards games={games} />

        {/* 2-Column Responsive Layout: Left (Calendar + Logged Dates) | Right (Selected Date & Games) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Calendar & Logged Dates */}
          <div className="lg:col-span-4 xl:col-span-4 lg:sticky lg:top-6 space-y-4">
            <ChessCalendar
              games={games}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />
          </div>

          {/* Right Column: Selected Date Header & Game Cards */}
          <div className="lg:col-span-8 xl:col-span-8 space-y-4 sm:space-y-6">
            {/* Header: SELECTED DATE, Serif Date, + Add game button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#26211C]/60">
              <div className="space-y-1">
                <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.2em] text-[#7A7369] font-bold">
                  SELECTED DATE
                </div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif-heading font-normal text-[#F5EFE6] tracking-tight">
                  {dateHeading}
                </h2>
              </div>

              {/* Add game button */}
              <button
                id="add-game-btn"
                onClick={() => {
                  setEditingGame(null);
                  setIsAddModalOpen(true);
                }}
                className="self-start sm:self-auto px-4 py-2.5 rounded-xl text-sm font-semibold text-[#13110E] bg-[#D99A46] hover:bg-[#E6A756] transition-all shadow-md flex items-center gap-2 cursor-pointer font-sans"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Add game</span>
              </button>
            </div>

            {/* Games Feed List */}
            {filteredGames.length === 0 ? (
              <div className="bg-[#181512] border border-[#26211C] rounded-2xl p-8 sm:p-12 text-center space-y-3 shadow-xl">
                <BookOpen className="w-10 h-10 text-[#7A7369] mx-auto opacity-70" />
                <h3 className="text-base sm:text-lg font-serif-heading text-[#F5EFE6]">
                  {selectedDate ? `No games logged on this date` : 'No matching game logs found'}
                </h3>
                <p className="text-xs sm:text-sm text-[#8E877E] max-w-sm mx-auto">
                  {selectedDate
                    ? 'Click "Add game" to analyze a game played on this day, or choose another date from the calendar.'
                    : 'Log your first game to start tracking your self-analysis.'}
                </p>
                <div className="pt-2 flex flex-wrap justify-center gap-2">
                  {selectedDate && (
                    <button
                      onClick={() => setSelectedDate(null)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-[#D0C8B8] bg-[#221D18] border border-[#2F2720] hover:bg-[#2A231B] transition-colors cursor-pointer"
                    >
                      Show All Dates
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setEditingGame(null);
                      setIsAddModalOpen(true);
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-[#13110E] bg-[#D99A46] hover:bg-[#E6A756] transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Add game</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredGames.map((game) => (
                  <GameCard
                    key={game.id}
                    game={game}
                    onEdit={handleEditGame}
                    onDelete={handleDeleteGame}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Floating Action Button for easy thumb reach on mobile */}
      <button
        id="mobile-fab-add-game"
        onClick={() => {
          setEditingGame(null);
          setIsAddModalOpen(true);
        }}
        className="lg:hidden fixed bottom-6 right-6 z-30 w-14 h-14 rounded-full bg-[#D99A46] text-[#13110E] shadow-[0_0_20px_rgba(217,154,70,0.5)] flex items-center justify-center font-bold cursor-pointer"
        title="Add Game"
      >
        <Plus className="w-7 h-7 stroke-[3]" />
      </button>

      {/* Add / Edit Game Modal */}
      <AddGameModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingGame(null);
        }}
        onSave={handleSaveGame}
        editingGame={editingGame}
        nextGameNumber={nextGameNumber}
        defaultDate={selectedDate || getTodayDateString()}
      />
    </div>
  );
}
