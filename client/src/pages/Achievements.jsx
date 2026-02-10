import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy, Target, Flame, Users, EyeOff, Star, Zap, Lock, Crown,
  Swords, Gem, Sparkles, Shield, Heart, Clock, Award,
  Filter, Grid3X3, List, TrendingUp
} from 'lucide-react';
import { achievementsAPI } from '../api';
import { cn } from '../lib/utils';
import { extractArray } from '../utils/apiResponse';

/**
 * Achievements Page - Full gamified achievement system
 * Features:
 * - Rarity tiers (Common, Rare, Epic, Legendary)
 * - Category filtering
 * - Progress tracking for incomplete achievements
 * - Showcase selection
 * - Secret achievements (hidden until unlocked)
 * - Animated reveals and hover effects
 */
export function Achievements({ user, onNavigate, onLogout }) {
  const [achievements, setAchievements] = useState([]);
  const [userAchievements, setUserAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // grid or list
  const [hoveredAchievement, setHoveredAchievement] = useState(null);
  const [showLockedSecrets, setShowLockedSecrets] = useState(false);

  // Category configurations
  const categories = {
    all: { name: 'All', icon: Trophy, color: '#6366f1' },
    learning: { name: 'Learning', icon: Target, color: '#22c55e' },
    streak: { name: 'Streak', icon: Flame, color: '#f59e0b' },
    social: { name: 'Social', icon: Users, color: '#3b82f6' },
    emotion: { name: 'Emotion', icon: Heart, color: '#ec4899' },
    secret: { name: 'Secret', icon: EyeOff, color: '#8b5cf6' },
  };

  // Rarity configurations
  const rarities = {
    common: { name: 'Common', color: '#9ca3af', bg: 'bg-gray-500/20', border: 'border-gray-500', icon: Award },
    rare: { name: 'Rare', color: '#3b82f6', bg: 'bg-blue-500/20', border: 'border-blue-500', icon: Sparkles },
    epic: { name: 'Epic', color: '#a855f7', bg: 'bg-cobalt-subtle', border: 'border-cobalt', icon: Crown },
    legendary: { name: 'Legendary', color: '#f59e0b', bg: 'bg-yellow-500/20', border: 'border-yellow-500', icon: Zap },
  };

  // Fetch achievements on mount
  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        setLoading(true);
        const [allRes, userRes] = await Promise.all([
          achievementsAPI.getAll(),
          achievementsAPI.getUserAchievements(),
        ]);

        const allData = extractArray(allRes);
        const userData = extractArray(userRes);

        setAchievements(allData);
        setUserAchievements(userData);
      } catch (error) {
        console.error('Failed to fetch achievements:', error);
        setAchievements([]);
        setUserAchievements([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAchievements();
  }, []);

  // Filter achievements by category
  const filteredAchievements = achievements.filter(achievement => {
    if (selectedCategory === 'all') return true;
    if (achievement.secret && !isUnlocked(achievement.id) && !showLockedSecrets) return false;
    return achievement.category === selectedCategory;
  });

  // Check if achievement is unlocked
  const isUnlocked = (achievementId) => {
    return userAchievements.some(ua => ua.achievementId === achievementId && ua.unlockedAt);
  };

  // Get user achievement data
  const getUserAchievement = (achievementId) => {
    return userAchievements.find(ua => ua.achievementId === achievementId);
  };

  // Calculate progress percentage
  const calculateProgress = (achievement) => {
    const userAchievement = getUserAchievement(achievement.id);
    if (!userAchievement) return 0;

    if (typeof userAchievement.progress === 'number') {
      return Math.max(0, Math.min(100, userAchievement.progress));
    }

    if (
      userAchievement.progress &&
      typeof userAchievement.progress.completed === 'number' &&
      typeof userAchievement.progress.total === 'number'
    ) {
      return Math.round(
        (userAchievement.progress.completed / Math.max(userAchievement.progress.total, 1)) * 100
      );
    }

    return 0;
  };

  // Toggle showcase
  const toggleShowcase = async (achievementId) => {
    try {
      await achievementsAPI.toggleShowcase(achievementId);
      setUserAchievements(prev =>
        prev.map(ua =>
          ua.achievementId === achievementId
            ? { ...ua, showcase: !ua.showcase }
            : ua
        )
      );
    } catch (error) {
      console.error('Failed to toggle showcase:', error);
    }
  };

  // Get category icon
  const getCategoryIcon = (category) => {
    const Icon = categories[category]?.icon || Trophy;
    return <Icon className="w-4 h-4" />;
  };

  // Get rarity icon
  const getRarityIcon = (rarity) => {
    const Icon = rarities[rarity]?.icon || Award;
    return <Icon className="w-5 h-5" />;
  };

  // Calculate stats
  const stats = {
    total: achievements.length,
    unlocked: achievements.filter(a => isUnlocked(a.id)).length,
    showcased: userAchievements.filter(ua => ua.showcase).length,
    percentage: achievements.length > 0
      ? Math.round((achievements.filter(a => isUnlocked(a.id)).length / achievements.length) * 100)
      : 0,
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
          <p className="text-text-muted">Loading Achievements...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-slate-100 bg-surface-1/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
                <Trophy className="w-8 h-8 text-warning" />
                Achievements
              </h1>
              <p className="text-text-muted text-sm mt-1">Unlock achievements to earn rewards</p>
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
              <p className="text-3xl font-bold text-text-primary">{stats.unlocked}</p>
              <p className="text-text-muted text-xs mt-1">Unlocked</p>
            </div>
            <div className="glass-panel rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-text-primary">{stats.total}</p>
              <p className="text-text-muted text-xs mt-1">Total</p>
            </div>
            <div className="glass-panel rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-warning">{stats.percentage}%</p>
              <p className="text-text-muted text-xs mt-1">Complete</p>
            </div>
            <div className="glass-panel rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-primary">{stats.showcased}</p>
              <p className="text-text-muted text-xs mt-1">Showcased</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Filters and View Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            {Object.entries(categories).map(([key, cat]) => {
              const Icon = cat.icon;
              return (
                <button
                  key={key}
                  onClick={() => setSelectedCategory(key)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                    selectedCategory === key
                      ? "text-text-primary border-2"
                      : "text-text-muted hover:text-text-primary hover:bg-slate-100 border border-transparent"
                  )}
                  style={selectedCategory === key ? {
                    borderColor: cat.color,
                    backgroundColor: cat.color + '20'
                  } : {}}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{cat.name}</span>
                </button>
              );
            })}
          </div>

          {/* View Toggle & Secret Toggle */}
          <div className="flex gap-2">
            <button
              onClick={() => setShowLockedSecrets(!showLockedSecrets)}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all",
                showLockedSecrets
                  ? "bg-cobalt-subtle text-cobalt border border-cobalt"
                  : "bg-surface-1 text-text-muted hover:text-text-primary border border-transparent"
              )}
            >
              <EyeOff className="w-4 h-4" />
              <span className="hidden sm:inline">Secrets</span>
            </button>
            <div className="flex bg-surface-1 rounded-lg p-1 border border-slate-200">
              <button
                onClick={() => setViewMode('grid')}
                className={cn(
                  "p-2 rounded transition-all",
                  viewMode === 'grid' ? "bg-primary text-white" : "text-text-muted hover:text-text-primary"
                )}
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={cn(
                  "p-2 rounded transition-all",
                  viewMode === 'list' ? "bg-primary text-white" : "text-text-muted hover:text-text-primary"
                )}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-text-muted text-sm">Overall Progress</span>
            <span className="text-text-primary text-sm font-medium">{stats.percentage}%</span>
          </div>
          <div className="h-3 bg-surface-1 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-primary to-warning"
              initial={{ width: 0 }}
              animate={{ width: `${stats.percentage}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* Achievements Grid/List */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${selectedCategory}-${viewMode}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className={cn(
              viewMode === 'grid'
                ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
                : "flex flex-col gap-3"
            )}
          >
            {filteredAchievements.map((achievement) => {
              const unlocked = isUnlocked(achievement.id);
              const userAchievement = getUserAchievement(achievement.id);
              const progress = calculateProgress(achievement);
              const showcased = userAchievement?.showcase || false;
              const isSecret = achievement.secret && !unlocked;

              return (
                <motion.div
                  key={achievement.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  className={cn(
                    "glass-panel rounded-xl border-2 transition-all cursor-pointer relative overflow-hidden",
                    unlocked
                      ? `${rarities[achievement.rarity].border} ${rarities[achievement.rarity].bg}`
                      : "border-slate-200 bg-surface-1/20 opacity-60",
                    "hover:scale-105"
                  )}
                  onMouseEnter={() => setHoveredAchievement(achievement.id)}
                  onMouseLeave={() => setHoveredAchievement(null)}
                >
                  {/* Secret Overlay */}
                  {isSecret && !showLockedSecrets && (
                    <div className="absolute inset-0 bg-surface-1/90 flex items-center justify-center z-10">
                      <Lock className="w-8 h-8 text-text-muted" />
                    </div>
                  )}

                  {/* Rarity Badge */}
                  {unlocked && (
                    <div className="absolute top-2 right-2 z-10">
                      <div className={cn(
                        "px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1",
                        rarities[achievement.rarity].bg
                      )} style={{ color: rarities[achievement.rarity].color }}>
                        {getRarityIcon(achievement.rarity)}
                        {rarities[achievement.rarity].name}
                      </div>
                    </div>
                  )}

                  {/* Showcase Badge */}
                  {showcased && (
                    <div className="absolute top-2 left-2 z-10">
                      <Star className="w-5 h-5 text-warning fill-warning" />
                    </div>
                  )}

                  {/* Content */}
                  <div className="p-4">
                    {/* Icon */}
                    <div className={cn(
                      "w-16 h-16 rounded-xl flex items-center justify-center text-3xl mb-3 mx-auto",
                      unlocked ? rarities[achievement.rarity].bg : "bg-surface-1"
                    )} style={{ backgroundColor: unlocked ? undefined : 'rgba(255,255,255,0.05)' }}>
                      {achievement.icon}
                    </div>

                    {/* Title */}
                    <h3 className={cn(
                      "text-center font-semibold mb-1",
                      unlocked ? "text-text-primary" : "text-text-muted"
                    )}>
                      {isSecret && !showLockedSecrets ? "???" : achievement.title}
                    </h3>

                    {/* Description */}
                    <p className="text-text-muted text-xs text-center mb-3 line-clamp-2">
                      {isSecret && !showLockedSecrets
                        ? "Complete secret achievements to reveal..."
                        : achievement.description}
                    </p>

                    {/* Rewards */}
                    {unlocked && (
                      <div className="flex items-center justify-center gap-3 text-xs mb-3">
                        {achievement.xpReward > 0 && (
                          <span className="flex items-center gap-1 text-warning">
                            <Zap className="w-3 h-3" />
                            {achievement.xpReward} XP
                          </span>
                        )}
                        {achievement.coinReward > 0 && (
                          <span className="flex items-center gap-1 text-yellow-400">
                            <Gem className="w-3 h-3" />
                            {achievement.coinReward}
                          </span>
                        )}
                        {achievement.gemReward > 0 && (
                          <span className="flex items-center gap-1 text-cobalt">
                            <Sparkles className="w-3 h-3" />
                            {achievement.gemReward}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Progress Bar (for incomplete achievements) */}
                    {!unlocked && !isSecret && (
                      <div className="mb-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-text-muted text-xs">Progress</span>
                          <span className="text-text-muted text-xs">{progress}%</span>
                        </div>
                        <div className="h-2 bg-surface-1 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Unlock Date */}
                    {unlocked && userAchievement?.unlockedAt && (
                      <p className="text-text-muted text-xs text-center">
                        Unlocked {new Date(userAchievement.unlockedAt).toLocaleDateString()}
                      </p>
                    )}

                    {/* Toggle Showcase Button */}
                    {unlocked && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleShowcase(achievement.id);
                        }}
                        className={cn(
                          "mt-3 w-full py-2 rounded-lg text-xs font-medium transition-all",
                          showcased
                            ? "bg-warning text-black"
                            : "bg-surface-1 text-text-muted hover:text-text-primary"
                        )}
                      >
                        {showcased ? "★ Showcased" : "☆ Showcase"}
                      </button>
                    )}
                  </div>

                  {/* Hover Tooltip */}
                  {hoveredAchievement === achievement.id && !isSecret && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-20 pointer-events-none"
                    >
                      <div className="glass-panel rounded-lg p-3 border border-slate-200 max-w-xs">
                        <p className="text-text-primary text-xs font-medium mb-1">{achievement.title}</p>
                        <p className="text-text-muted text-xs">{achievement.description}</p>
                        <div className="flex items-center gap-2 mt-2 text-xs">
                          <span style={{ color: categories[achievement.category]?.color }}>
                            {getCategoryIcon(achievement.category)}
                            {categories[achievement.category]?.name}
                          </span>
                          <span style={{ color: rarities[achievement.rarity]?.color }}>
                            {rarities[achievement.rarity]?.name}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* Empty State */}
        {filteredAchievements.length === 0 && (
          <div className="text-center py-12">
            <Trophy className="w-16 h-16 text-text-muted mx-auto mb-4" />
            <p className="text-text-muted">No achievements found for this category</p>
          </div>
        )}
      </main>

      {/* CSS animations */}
      <style jsx>{`
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 5px rgba(250, 204, 21, 0.5); }
          50% { box-shadow: 0 0 20px rgba(250, 204, 21, 0.8); }
        }
        .showcased-glow {
          animation: pulse-glow 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

export default Achievements;
