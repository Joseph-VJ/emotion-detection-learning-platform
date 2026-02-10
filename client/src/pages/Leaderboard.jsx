import React, { useState, useEffect } from 'react';
import { Trophy, Medal, Award, Eye, EyeOff, TrendingUp, Calendar, Crown, Users } from 'lucide-react';
import { GameLayer } from '../components/game/GameLayer';
import { Sidebar } from '../components/layout/Sidebar';
import { ToastContainer } from '../components/game/Toast';
import { cn } from '../lib/utils';
import { leaderboardAPI } from '../api';
import { extractArray } from '../utils/apiResponse';

/**
 * Leaderboard - Student Rankings Page
 * Cobalt & Ivory Design System
 */
export default function Leaderboard({ user, onNavigate, onLogout }) {
  const [activeTab, setActiveTab] = useState('weekly');
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [activeNav, setActiveNav] = useState('leaderboard');

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setLoading(true);
        setLoadError('');

        const response = await leaderboardAPI.get({
          period: activeTab,
          limit: 20,
        });

        const normalized = extractArray(response).map((entry, index) => ({
          id: entry.id,
          userId: entry.userId || entry.id,
          name: entry.name || 'Learner',
          xp: Number(entry.xp || 0),
          level: Number(entry.level || 1),
          rank: Number(entry.rank || index + 1),
          change: Number(entry.change || 0),
          avatar: entry.avatar || (entry.name?.charAt(0)?.toUpperCase() || 'U'),
          isPrivate: false,
          isCurrentUser: Boolean(entry.isCurrentUser || entry.id === user?.id),
        }));

        setLeaderboard(normalized);
      } catch (error) {
        console.error('Failed to fetch leaderboard:', error);
        setLeaderboard([]);
        setLoadError('Failed to load leaderboard.');
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, [activeTab, user?.id]);

  const handlePrivacyToggle = () => {
    const newPrivacy = !isPrivate;
    setIsPrivate(newPrivacy);

    const toast = {
      id: Date.now(),
      type: newPrivacy ? 'privacy-on' : 'privacy-off',
      message: newPrivacy ? 'Profile hidden from leaderboard' : 'Profile visible on leaderboard',
    };
    setToasts(prev => [...prev, toast]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== toast.id)), 3000);
  };

  const handleNav = (itemId) => {
    if (itemId === 'logout') {
      onLogout?.();
      return;
    }
    setActiveNav(itemId);
    onNavigate?.(itemId);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const currentUserEntry = leaderboard.find(entry => entry.isCurrentUser);
  const currentUserRank = currentUserEntry?.rank || 0;

  const topThree = leaderboard.filter(entry => !entry.isPrivate && entry.rank <= 3);
  const remainingEntries = leaderboard.filter(entry => !entry.isPrivate && entry.rank > 3);

  const getPodiumStyle = (rank) => {
    switch (rank) {
      case 1: return { bg: 'from-amber-400 to-yellow-500', text: 'text-amber-700', badge: 'bg-amber-400', height: 'h-32' };
      case 2: return { bg: 'from-slate-300 to-slate-400', text: 'text-slate-700', badge: 'bg-slate-300', height: 'h-24' };
      case 3: return { bg: 'from-orange-300 to-amber-400', text: 'text-orange-700', badge: 'bg-orange-300', height: 'h-20' };
      default: return { bg: 'from-slate-100 to-slate-200', text: 'text-slate-600', badge: 'bg-slate-200', height: 'h-16' };
    }
  };

  const getMedalIcon = (rank) => {
    switch (rank) {
      case 1: return <Crown className="w-6 h-6 text-amber-500" />;
      case 2: return <Medal className="w-6 h-6 text-slate-400" />;
      case 3: return <Award className="w-6 h-6 text-orange-400" />;
      default: return null;
    }
  };

  return (
    <GameLayer className="min-h-screen">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <Sidebar
          activeItem={activeNav}
          onNavigate={handleNav}
          userRole={user?.role}
        />

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <main className="flex-1 p-6 lg:p-8 overflow-auto">
            {/* Page Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
              <div>
                <h1 className="text-3xl font-bold text-slate-800 mb-2">Leaderboard</h1>
                <p className="text-slate-500">Compete with learners worldwide</p>
              </div>

              {/* Privacy Toggle */}
              <button
                onClick={handlePrivacyToggle}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl border transition-all font-medium text-sm",
                  isPrivate
                    ? "bg-slate-50 border-slate-200 text-slate-500"
                    : "bg-emerald-50 border-emerald-100 text-emerald-600 hover:bg-emerald-100"
                )}
              >
                {isPrivate ? (
                  <>
                    <EyeOff className="w-5 h-5" />
                    <span>Hidden from Rankings</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-5 h-5" />
                    <span>Visible on Rankings</span>
                  </>
                )}
              </button>
            </div>

            {/* Tab Switcher */}
            <div className="flex p-1 bg-slate-100 rounded-xl border border-slate-200 max-w-md mb-8">
              <button
                onClick={() => setActiveTab('weekly')}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-lg transition-all duration-300',
                  activeTab === 'weekly'
                    ? 'bg-cobalt text-white shadow-lg shadow-cobalt/25'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-white'
                )}
              >
                <Calendar className="w-4 h-4" />
                This Week
              </button>
              <button
                onClick={() => setActiveTab('all-time')}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-lg transition-all duration-300',
                  activeTab === 'all-time'
                    ? 'bg-cobalt text-white shadow-lg shadow-cobalt/25'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-white'
                )}
              >
                <Trophy className="w-4 h-4" />
                All Time
              </button>
            </div>

            {loading && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 text-center mb-8">
                <div className="w-10 h-10 border-4 border-cobalt/20 border-t-cobalt rounded-full animate-spin mx-auto mb-4" />
                <p className="text-slate-500">Loading leaderboard...</p>
              </div>
            )}

            {!loading && loadError && (
              <div className="bg-red-50 border border-red-100 rounded-2xl p-4 mb-8">
                <p className="text-sm text-red-600 font-medium">{loadError}</p>
              </div>
            )}

            {!loading && !loadError && leaderboard.length === 0 && (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-12 text-center mb-8">
                <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-600 font-medium">No rankings available yet.</p>
              </div>
            )}

            {/* Top 3 Podium */}
            {!loading && leaderboard.length > 0 && (
            <div className="bg-white rounded-[32px] border border-slate-100 shadow-lg shadow-cobalt/5 p-8 mb-8">
              <div className="flex items-center justify-center gap-4 mb-8">
                <Trophy className="w-6 h-6 text-amber-500" />
                <h2 className="text-xl font-bold text-slate-800">Top Performers</h2>
              </div>

              <div className="flex justify-center items-end gap-4 lg:gap-8">
                {/* 2nd Place */}
                {topThree[1] && (
                  <div className="flex flex-col items-center">
                    <div className="relative mb-4">
                      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center shadow-lg">
                        <span className="text-2xl font-bold text-slate-700">{topThree[1].avatar}</span>
                      </div>
                      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-slate-300 flex items-center justify-center shadow-md">
                        <span className="text-sm font-bold text-slate-700">2</span>
                      </div>
                    </div>
                    <div className="w-24 h-24 rounded-t-2xl bg-gradient-to-b from-slate-200 to-slate-300 flex flex-col items-center justify-center">
                      <p className="font-semibold text-slate-700 text-sm truncate max-w-20">{topThree[1].name}</p>
                      <p className="text-lg font-bold text-slate-800">{topThree[1].xp.toLocaleString()}</p>
                      <p className="text-xs text-slate-500">XP</p>
                    </div>
                  </div>
                )}

                {/* 1st Place */}
                {topThree[0] && (
                  <div className="flex flex-col items-center -mt-8">
                    <div className="relative mb-4">
                      <Crown className="w-8 h-8 text-amber-500 absolute -top-6 left-1/2 -translate-x-1/2" />
                      <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center shadow-xl ring-4 ring-amber-200">
                        <span className="text-3xl font-bold text-amber-800">{topThree[0].avatar}</span>
                      </div>
                      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-amber-400 flex items-center justify-center shadow-md">
                        <span className="text-lg font-bold text-amber-800">1</span>
                      </div>
                    </div>
                    <div className="w-28 h-32 rounded-t-2xl bg-gradient-to-b from-amber-400 to-yellow-500 flex flex-col items-center justify-center">
                      <p className="font-semibold text-amber-800 truncate max-w-24">{topThree[0].name}</p>
                      <p className="text-xl font-bold text-amber-900">{topThree[0].xp.toLocaleString()}</p>
                      <p className="text-xs text-amber-700">XP</p>
                    </div>
                  </div>
                )}

                {/* 3rd Place */}
                {topThree[2] && (
                  <div className="flex flex-col items-center">
                    <div className="relative mb-4">
                      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-300 to-amber-400 flex items-center justify-center shadow-lg">
                        <span className="text-2xl font-bold text-orange-800">{topThree[2].avatar}</span>
                      </div>
                      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-orange-300 flex items-center justify-center shadow-md">
                        <span className="text-sm font-bold text-orange-800">3</span>
                      </div>
                    </div>
                    <div className="w-24 h-20 rounded-t-2xl bg-gradient-to-b from-orange-300 to-amber-400 flex flex-col items-center justify-center">
                      <p className="font-semibold text-orange-800 text-sm truncate max-w-20">{topThree[2].name}</p>
                      <p className="text-lg font-bold text-orange-900">{topThree[2].xp.toLocaleString()}</p>
                      <p className="text-xs text-orange-700">XP</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
            )}

            {/* Your Position Card */}
            {currentUserEntry && !isPrivate && (
              <div className="bg-gradient-to-r from-cobalt to-cobalt-dark rounded-2xl p-6 mb-8 text-white">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center">
                    <span className="text-2xl font-bold">#{currentUserRank}</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">Your Position</h3>
                    <p className="text-sm text-white/70">
                      {currentUserEntry.change > 0 ? (
                        <span className="flex items-center gap-1 text-emerald-300">
                          <TrendingUp className="w-4 h-4" />
                          Up {currentUserEntry.change} spots this week
                        </span>
                      ) : currentUserEntry.change < 0 ? (
                        <span className="text-red-300">
                          Down {Math.abs(currentUserEntry.change)} spots
                        </span>
                      ) : (
                        <span>Holding steady</span>
                      )}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">{currentUserEntry.xp.toLocaleString()}</p>
                    <p className="text-sm text-white/70">Total XP</p>
                  </div>
                </div>
              </div>
            )}

            {/* Remaining Rankings */}
            {!loading && leaderboard.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 bg-slate-50">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-slate-400" />
                  <h3 className="font-semibold text-slate-800">Rankings</h3>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {remainingEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className={cn(
                      "p-4 flex items-center gap-4 transition-all hover:bg-slate-50",
                      entry.isCurrentUser && "bg-cobalt-subtle border-l-4 border-cobalt"
                    )}
                  >
                    {/* Rank */}
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm",
                      entry.rank <= 5 ? "bg-cobalt-subtle text-cobalt" : "bg-slate-100 text-slate-500"
                    )}>
                      #{entry.rank}
                    </div>

                    {/* Avatar */}
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center font-semibold",
                      entry.isCurrentUser ? "bg-cobalt text-white" : "bg-slate-200 text-slate-600"
                    )}>
                      {entry.avatar}
                    </div>

                    {/* Name */}
                    <div className="flex-1 min-w-0">
                      <h4 className={cn(
                        "font-medium truncate",
                        entry.isCurrentUser ? "text-cobalt" : "text-slate-800"
                      )}>
                        {entry.name}
                      </h4>
                      <p className="text-xs text-slate-500">Level {entry.level}</p>
                    </div>

                    {/* XP */}
                    <div className="text-right">
                      <p className="font-bold text-slate-800">{entry.xp.toLocaleString()}</p>
                      <p className="text-xs text-slate-500">XP</p>
                    </div>

                    {/* Change Indicator */}
                    {entry.change !== 0 && (
                      <div className={cn(
                        "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg",
                        entry.change > 0 ? "text-emerald-600 bg-emerald-50" : "text-red-500 bg-red-50"
                      )}>
                        {entry.change > 0 ? (
                          <TrendingUp className="w-3 h-3" />
                        ) : (
                          <TrendingUp className="w-3 h-3 rotate-180" />
                        )}
                        {Math.abs(entry.change)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            )}

            {/* Hidden Profile State */}
            {isPrivate && (
              <div className="bg-slate-50 p-12 rounded-2xl text-center border border-slate-200 mt-8">
                <EyeOff className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-700 mb-2">Profile Hidden</h3>
                <p className="text-slate-500 max-w-md mx-auto">
                  Your profile is currently hidden from the public leaderboard. Toggle visibility to compete with other learners.
                </p>
              </div>
            )}

            {/* Info Card */}
            <div className="mt-8 p-4 bg-cobalt-subtle border border-cobalt/10 rounded-xl flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-cobalt/10 flex items-center justify-center flex-shrink-0">
                <Trophy className="w-5 h-5 text-cobalt" />
              </div>
              <div>
                <h4 className="font-medium text-slate-800 text-sm">Weekly Reset</h4>
                <p className="text-xs text-slate-500">
                  Weekly rankings reset every Sunday at 00:00 UTC. All-time rankings track cumulative XP.
                </p>
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </GameLayer>
  );
}
