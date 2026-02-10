import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Clock, Target, Flame, Trophy, Star, Zap, Gem,
  CheckCircle, Circle, TrendingUp, Award, Swords, Sparkles,
  Coins, Gift, Hourglass, AlertCircle
} from 'lucide-react';
import { challengesAPI } from '../api';
import { cn } from '../lib/utils';
import { extractArray } from '../utils/apiResponse';

/**
 * DailyChallenges Page - Gamified daily and weekly challenge system
 * Features:
 * - Daily challenges (reset every day)
 * - Weekly challenges (reset every week)
 * - Progress tracking with visual progress bars
 * - One-time reward claiming
 * - Countdown timers
 * - Difficulty indicators (easy, medium, hard)
 * - XP, coins, gems rewards
 * - Animated completion effects
 */
export function DailyChallenges({ user, onNavigate, onLogout }) {
  const [dailyChallenges, setDailyChallenges] = useState([]);
  const [weeklyChallenges, setWeeklyChallenges] = useState([]);
  const [userProgress, setUserProgress] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('daily'); // daily or weekly
  const [claimingReward, setClaimingReward] = useState(null);

  const buildProgressEntry = (challenge, row) => {
    const requirement = challenge?.requirement || row?.challenge?.requirement || {};
    const target = Number(requirement.value || requirement.seconds || 1);
    const rawProgress = row?.progress || {};

    let current = 0;
    if (typeof rawProgress.current === 'number') {
      current = rawProgress.current;
    } else if (typeof rawProgress.completed === 'number') {
      current = rawProgress.completed;
    } else if (typeof rawProgress.focus === 'number') {
      current = rawProgress.focus;
    } else if (typeof rawProgress.seconds === 'number') {
      current = rawProgress.seconds;
    } else if (Array.isArray(rawProgress.completedZones)) {
      current = rawProgress.completedZones.length;
    }

    const status = row?.status || 'in_progress';
    return {
      current: Math.max(0, current),
      target: Math.max(1, target),
      completed: status === 'completed' || status === 'claimed',
      claimed: status === 'claimed',
      status,
    };
  };

  const buildProgressMap = (dailyRows, weeklyRows, progressRows) => {
    const challengeMap = [...dailyRows, ...weeklyRows].reduce((acc, challenge) => {
      acc[challenge.id] = challenge;
      return acc;
    }, {});

    return progressRows.reduce((acc, row) => {
      const challengeId = row.challengeId || row.challenge?.id;
      if (!challengeId) return acc;
      acc[challengeId] = buildProgressEntry(challengeMap[challengeId], row);
      return acc;
    }, {});
  };

  // Difficulty configurations
  const difficulties = {
    easy: {
      name: 'Easy',
      color: '#22c55e',
      bg: 'bg-green-500/20',
      border: 'border-green-500',
      icon: Circle,
    },
    medium: {
      name: 'Medium',
      color: '#f59e0b',
      bg: 'bg-yellow-500/20',
      border: 'border-yellow-500',
      icon: Target,
    },
    hard: {
      name: 'Hard',
      color: '#ef4444',
      bg: 'bg-red-500/20',
      border: 'border-red-500',
      icon: Flame,
    },
  };

  // Challenge type configurations
  const challengeTypes = {
    'mission_focus': { icon: Target, name: 'Focus Session', description: 'Maintain high focus during missions' },
    'missions_complete': { icon: CheckCircle, name: 'Mission Master', description: 'Complete missions' },
    'streak_keep': { icon: Flame, name: 'Streak Keeper', description: 'Maintain login streak' },
    'perfect_score': { icon: Star, name: 'Perfect Score', description: 'Get perfect engagement scores' },
    'time_spent': { icon: Clock, name: 'Time Scholar', description: 'Spend time learning' },
    'emotion_control': { icon: Sparkles, name: 'Emotion Master', description: 'Maintain positive emotions' },
    'social_friend': { icon: Gift, name: 'Social Butterfly', description: 'Make friends' },
    'social_help': { icon: Award, name: 'Helping Hand', description: 'Help other players' },
  };

  // Fetch challenges on mount
  useEffect(() => {
    const fetchChallenges = async () => {
      try {
        setLoading(true);
        const [dailyRes, weeklyRes, progressRes] = await Promise.all([
          challengesAPI.getDaily(),
          challengesAPI.getWeekly(),
          challengesAPI.getProgress(),
        ]);

        const dailyData = extractArray(dailyRes);
        const weeklyData = extractArray(weeklyRes);
        const progressRows = extractArray(progressRes);
        const progressData = buildProgressMap(dailyData, weeklyData, progressRows);

        setDailyChallenges(dailyData);
        setWeeklyChallenges(weeklyData);
        setUserProgress(progressData);
      } catch (error) {
        console.error('Failed to fetch challenges:', error);
        setDailyChallenges([]);
        setWeeklyChallenges([]);
        setUserProgress({});
      } finally {
        setLoading(false);
      }
    };

    fetchChallenges();
  }, []);

  // Get challenge progress
  const getChallengeProgress = (challengeId, challenge = null) => {
    return userProgress[challengeId] || buildProgressEntry(challenge, null);
  };

  // Calculate progress percentage
  const calculateProgress = (challengeId, challenge = null) => {
    const progress = getChallengeProgress(challengeId, challenge);
    return Math.min(100, Math.round((progress.current / progress.target) * 100));
  };

  // Update challenge progress
  const updateProgress = async (challenge) => {
    try {
      const existing = getChallengeProgress(challenge.id, challenge);
      const nextCurrent = Math.min(existing.target, existing.current + 1);
      const type = challenge?.requirement?.type;

      const progress = {
        current: nextCurrent,
        completed: nextCurrent,
      };

      if (type === 'mission_focus') {
        progress.focus = nextCurrent;
      } else if (type === 'emotion_duration') {
        progress.seconds = nextCurrent;
      } else if (type === 'zone_complete') {
        progress.completedZones = ['starter-zone'];
      }

      await challengesAPI.updateProgress(challenge.id, { progress });
      await challengesAPI.complete(challenge.id, { progress });

      // Refetch progress
      const progressRes = await challengesAPI.getProgress();
      const progressRows = extractArray(progressRes);
      setUserProgress(buildProgressMap(dailyChallenges, weeklyChallenges, progressRows));
    } catch (error) {
      console.error('Failed to update progress:', error);
    }
  };

  // Claim reward
  const claimReward = async (challengeId) => {
    try {
      setClaimingReward(challengeId);
      await challengesAPI.claimReward(challengeId);

      // Update progress to mark as claimed
      setUserProgress(prev => ({
        ...prev,
        [challengeId]: { ...prev[challengeId], claimed: true }
      }));
    } catch (error) {
      console.error('Failed to claim reward:', error);
    } finally {
      setClaimingReward(null);
    }
  };

  // Calculate time remaining
  const getTimeRemaining = (type) => {
    const now = new Date();
    const end = type === 'daily'
      ? new Date(now.setHours(23, 59, 59, 999))
      : new Date(now.setDate(now.getDate() + (7 - now.getDay())));

    const diff = end - now;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    return { hours, minutes, seconds };
  };

  const [timeRemaining, setTimeRemaining] = useState(getTimeRemaining('daily'));

  // Update timer every second
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining(getTimeRemaining(activeTab));
    }, 1000);

    return () => clearInterval(timer);
  }, [activeTab]);

  // Get challenge type info
  const getChallengeTypeInfo = (requirement) => {
    if (typeof requirement !== 'object') return { icon: Target, name: 'Challenge', description: '' };
    const type = requirement.type || 'mission_focus';
    return challengeTypes[type] || challengeTypes.mission_focus;
  };

  // Format requirement text
  const formatRequirement = (requirement) => {
    if (typeof requirement !== 'object') return requirement;
    const typeInfo = getChallengeTypeInfo(requirement);
    const value = requirement.value || 0;
    const unit = requirement.unit || '';

    switch (requirement.type) {
      case 'mission_focus':
        return `Maintain ${value}%+ focus during missions`;
      case 'missions_complete':
        return `Complete ${value} missions`;
      case 'streak_keep':
        return `Maintain a ${value} day streak`;
      case 'perfect_score':
        return `Get ${value} perfect scores`;
      case 'time_spent':
        return `Learn for ${value} minutes`;
      case 'emotion_control':
        return `Keep positive emotions for ${value}% of time`;
      case 'social_friend':
        return `Make ${value} friends`;
      case 'social_help':
        return `Help ${value} players`;
      default:
        return `Complete ${value} ${unit}`;
    }
  };

  // Calculate stats
  const stats = {
    dailyCompleted: dailyChallenges.filter(c => getChallengeProgress(c.id).completed).length,
    dailyTotal: dailyChallenges.length,
    weeklyCompleted: weeklyChallenges.filter(c => getChallengeProgress(c.id).completed).length,
    weeklyTotal: weeklyChallenges.length,
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
          <p className="text-text-muted">Loading Challenges...</p>
        </div>
      </div>
    );
  }

  const activeChallenges = activeTab === 'daily' ? dailyChallenges : weeklyChallenges;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-slate-100 bg-surface-1/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
                <Trophy className="w-8 h-8 text-warning" />
                Daily Challenges
              </h1>
              <p className="text-text-muted text-sm mt-1">Complete challenges to earn rewards</p>
            </div>
            <button
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-2 bg-surface-1 hover:bg-surface-2 text-text-primary rounded-lg transition-all border border-slate-200 interactive"
            >
              Back to Dashboard
            </button>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass-panel rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-green-400">{stats.dailyCompleted}</p>
              <p className="text-text-muted text-xs mt-1">Daily Complete</p>
            </div>
            <div className="glass-panel rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-blue-400">{stats.dailyTotal}</p>
              <p className="text-text-muted text-xs mt-1">Daily Total</p>
            </div>
            <div className="glass-panel rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-cobalt">{stats.weeklyCompleted}</p>
              <p className="text-text-muted text-xs mt-1">Weekly Complete</p>
            </div>
            <div className="glass-panel rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-orange-400">{stats.weeklyTotal}</p>
              <p className="text-text-muted text-xs mt-1">Weekly Total</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Tab Toggle */}
        <div className="flex items-center justify-center mb-6">
          <div className="flex bg-surface-1 rounded-xl p-1 border border-slate-200">
            <button
              onClick={() => setActiveTab('daily')}
              className={cn(
                "flex items-center gap-2 px-6 py-3 rounded-lg transition-all font-medium",
                activeTab === 'daily'
                  ? "bg-primary text-white shadow-lg"
                  : "text-text-muted hover:text-text-primary"
              )}
            >
              <Calendar className="w-5 h-5" />
              Daily
            </button>
            <button
              onClick={() => setActiveTab('weekly')}
              className={cn(
                "flex items-center gap-2 px-6 py-3 rounded-lg transition-all font-medium",
                activeTab === 'weekly'
                  ? "bg-primary text-white shadow-lg"
                  : "text-text-muted hover:text-text-primary"
              )}
            >
              <TrendingUp className="w-5 h-5" />
              Weekly
            </button>
          </div>
        </div>

        {/* Timer */}
        <div className="glass-panel rounded-xl p-4 mb-6 border border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Hourglass className="w-6 h-6 text-warning" />
              <div>
                <p className="text-text-primary font-medium">
                  {activeTab === 'daily' ? 'Daily' : 'Weekly'} Reset In
                </p>
                <p className="text-text-muted text-sm">
                  {activeTab === 'daily'
                    ? `Challenges reset at midnight`
                    : 'Challenges reset every Sunday'}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-text-primary font-mono">
                {String(timeRemaining.hours).padStart(2, '0')}:
                {String(timeRemaining.minutes).padStart(2, '0')}:
                {String(timeRemaining.seconds).padStart(2, '0')}
              </p>
              <p className="text-text-muted text-xs">Hours : Minutes : Seconds</p>
            </div>
          </div>
        </div>

        {/* Challenges List */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            {activeChallenges.map((challenge, index) => {
              const progress = getChallengeProgress(challenge.id, challenge);
              const progressPercent = calculateProgress(challenge.id, challenge);
              const completed = progress.completed;
              const claimed = progress.claimed;
              const difficulty = difficulties[challenge.difficulty];
              const typeInfo = getChallengeTypeInfo(challenge.requirement);
              const DifficultyIcon = difficulty.icon;
              const TypeIcon = typeInfo.icon;

              return (
                <motion.div
                  key={challenge.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={cn(
                    "glass-panel rounded-xl border-2 p-5 transition-all",
                    completed
                      ? `${difficulty.border} ${difficulty.bg}`
                      : "border-slate-200 bg-surface-1/20"
                  )}
                >
                  <div className="flex items-start gap-4">
                    {/* Icon */}
                    <div className={cn(
                      "w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0",
                      completed ? difficulty.bg : "bg-surface-1"
                    )} style={{ backgroundColor: completed ? undefined : 'rgba(255,255,255,0.05)' }}>
                      <TypeIcon className="w-7 h-7" style={{ color: completed ? difficulty.color : '#6b7280' }} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      {/* Title Row */}
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className={cn(
                              "font-semibold",
                              completed ? "text-text-primary" : "text-text-muted"
                            )}>
                              {challenge.title}
                            </h3>
                            {/* Difficulty Badge */}
                            <span className={cn(
                              "px-2 py-0.5 rounded text-xs font-medium flex items-center gap-1",
                              difficulty.bg
                            )} style={{ color: difficulty.color }}>
                              <DifficultyIcon className="w-3 h-3" />
                              {difficulty.name}
                            </span>
                          </div>
                          <p className="text-text-muted text-sm">
                            {formatRequirement(challenge.requirement)}
                          </p>
                        </div>

                        {/* Status */}
                        {completed ? (
                          <div className="flex items-center gap-2">
                            {claimed ? (
                              <span className="flex items-center gap-1 text-green-400 text-sm font-medium">
                                <CheckCircle className="w-4 h-4" />
                                Claimed
                              </span>
                            ) : (
                              <button
                                onClick={() => claimReward(challenge.id)}
                                disabled={claimingReward === challenge.id}
                                className={cn(
                                  "px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2",
                                  "bg-gradient-to-r from-warning to-orange-500 text-black hover:scale-105",
                                  claimingReward === challenge.id && "opacity-50 cursor-not-allowed"
                                )}
                              >
                                {claimingReward === challenge.id ? (
                                  <>Claiming...</>
                                ) : (
                                  <>
                                    <Gift className="w-4 h-4" />
                                    Claim Reward
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        ) : (
                          <button
                            onClick={() => updateProgress(challenge)}
                            className="px-4 py-2 bg-surface-1 hover:bg-surface-2 text-text-primary rounded-lg text-sm transition-all border border-slate-200 interactive"
                          >
                            Update Progress
                          </button>
                        )}
                      </div>

                      {/* Progress Bar */}
                      <div className="mb-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-text-muted text-xs">
                            {progress.current} / {progress.target}
                          </span>
                          <span className="text-text-muted text-xs">{progressPercent}%</span>
                        </div>
                        <div className="h-3 bg-surface-1 rounded-full overflow-hidden">
                          <motion.div
                            className={cn(
                              "h-full rounded-full transition-all",
                              completed ? "bg-gradient-to-r from-green-500 to-emerald-500" : "bg-primary"
                            )}
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercent}%` }}
                            transition={{ duration: 0.5, ease: "easeOut" }}
                          />
                        </div>
                      </div>

                      {/* Rewards */}
                      <div className="flex items-center gap-4 text-sm">
                        {challenge.xpReward > 0 && (
                          <span className="flex items-center gap-1 text-warning">
                            <Zap className="w-4 h-4" />
                            {challenge.xpReward} XP
                          </span>
                        )}
                        {challenge.coinReward > 0 && (
                          <span className="flex items-center gap-1 text-yellow-400">
                            <Coins className="w-4 h-4" />
                            {challenge.coinReward}
                          </span>
                        )}
                        {challenge.gemReward > 0 && (
                          <span className="flex items-center gap-1 text-cobalt">
                            <Gem className="w-4 h-4" />
                            {challenge.gemReward}
                          </span>
                        )}
                        {completed && !claimed && (
                          <span className="ml-auto flex items-center gap-1 text-green-400 text-xs font-medium">
                            <Sparkles className="w-4 h-4" />
                            Ready to claim!
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* Empty State */}
        {activeChallenges.length === 0 && (
          <div className="text-center py-12">
            <Trophy className="w-16 h-16 text-text-muted mx-auto mb-4" />
            <p className="text-text-muted">No {activeTab} challenges available</p>
            <p className="text-text-muted text-sm mt-2">Check back soon for new challenges!</p>
          </div>
        )}
      </main>

      {/* Celebration Animation */}
      <AnimatePresence>
        {claimingReward && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 pointer-events-none"
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 180 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <Gift className="w-24 h-24 text-warning mx-auto mb-4" />
              <p className="text-text-primary text-2xl font-bold">Reward Claimed!</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default DailyChallenges;
