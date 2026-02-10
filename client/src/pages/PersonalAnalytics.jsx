import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp, BarChart3, PieChart, Calendar, Download,
  Clock, Target, Award, BookOpen, Brain, Flame, Zap,
  ChevronDown, ChevronUp, Filter, Lightbulb, AlertCircle
} from 'lucide-react';
import { analyticsAPI } from '../api';
import { cn } from '../lib/utils';

/**
 * Personal Analytics Page - Learning insights and statistics
 * Features:
 * - Learning time charts (line chart)
 * - Emotion distribution (pie chart)
 * - Subject performance (bar chart)
 * - Focus percentage tracking
 * - Confusion hotspots
 * - Personal suggestions
 * - Export data
 */
export function PersonalAnalytics({ user, onNavigate, onLogout }) {
  const [analytics, setAnalytics] = useState(null);
  const [emotionData, setEmotionData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30'); // 7, 30, 90 days
  const [selectedChart, setSelectedChart] = useState('overview'); // overview, emotions, subjects

  // Emotion colors for charts
  const emotionColors = {
    happy: '#22c55e',
    neutral: '#9ca3af',
    sad: '#3b82f6',
    fear: '#8b5cf6',
    angry: '#ef4444',
    disgust: '#14b8a6',
    surprise: '#f59e0b',
  };

  // Fetch analytics on mount
  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const [personalRes, emotionRes] = await Promise.all([
          analyticsAPI.getPersonal({ days: timeRange }),
          analyticsAPI.getEmotions({ days: timeRange }),
        ]);

        const personalData = personalRes.data?.data || personalRes.data;
        const emotionResData = emotionRes.data?.data || emotionRes.data;

        setAnalytics(personalData);
        setEmotionData(emotionResData);
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
        setAnalytics(null);
        setEmotionData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [timeRange]);

  // Handle export
  const handleExport = async () => {
    try {
      const res = await analyticsAPI.export({ type: 'all', days: timeRange });
      // Create download link for CSV
      const blob = new Blob([res.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `analytics-${timeRange}days-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export:', error);
    }
  };

  // Calculate chart dimensions
  const getChartDimensions = () => {
    return { width: '100%', height: 200 };
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
          <p className="text-text-muted">Loading Analytics...</p>
        </div>
      </div>
    );
  }

  const learningTime = analytics?.learningTime || [];
  const subjects = analytics?.subjects || [];
  const summary = analytics?.summary || {};
  const emotionDistribution = emotionData?.emotionDistribution || [];
  const focusPercentage = emotionData?.focusPercentage || 0;
  const confusionHotspots = emotionData?.confusionHotspots || [];
  const suggestions = emotionData?.suggestions || [];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-slate-100 bg-surface-1/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
                <BarChart3 className="w-8 h-8 text-primary" />
                Personal Analytics
              </h1>
              <p className="text-text-muted text-sm mt-1">Track your learning progress</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleExport}
                className="px-4 py-2 bg-surface-1 hover:bg-surface-2 text-text-primary rounded-lg transition-all border border-slate-200 interactive flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
              <button
                onClick={() => onNavigate('dashboard')}
                className="px-4 py-2 bg-surface-1 hover:bg-surface-2 text-text-primary rounded-lg transition-all border border-slate-200 interactive"
              >
                Back to Dashboard
              </button>
            </div>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass-panel rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-text-primary">{summary.completedMissions || 0}</p>
              <p className="text-text-muted text-xs mt-1">Missions Done</p>
            </div>
            <div className="glass-panel rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-text-primary">{summary.totalNotes || 0}</p>
              <p className="text-text-muted text-xs mt-1">Notes Taken</p>
            </div>
            <div className="glass-panel rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-warning">{summary.totalGameXP || 0}</p>
              <p className="text-text-muted text-xs mt-1">Game XP</p>
            </div>
            <div className="glass-panel rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-primary">{Math.round(summary.totalWatchTime / 60 || 0)}h</p>
              <p className="text-text-muted text-xs mt-1">Study Time</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Time Range Selector */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex gap-2">
            {[7, 30, 90].map(days => (
              <button
                key={days}
                onClick={() => setTimeRange(days.toString())}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-medium transition-all",
                  timeRange === days.toString()
                    ? "bg-primary text-white"
                    : "bg-surface-1 text-text-muted hover:text-text-primary hover:bg-slate-100 border border-slate-200"
                )}
              >
                {days} days
              </button>
            ))}
          </div>
        </div>

        {/* Overview Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Learning Time Chart */}
          <div className="glass-panel rounded-xl border border-slate-200 p-6">
            <h3 className="text-text-primary font-semibold mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Learning Time
            </h3>
            {learningTime.length > 0 ? (
              <div className="h-64 flex items-end gap-2">
                {learningTime.map((item, index) => {
                  const maxSessions = Math.max(...learningTime.map(l => l.sessions));
                  const height = maxSessions > 0 ? (item.sessions / maxSessions) * 100 : 0;
                  return (
                    <div
                      key={index}
                      className="flex-1 flex flex-col items-center gap-2"
                    >
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${height}%` }}
                        transition={{ duration: 0.5, delay: index * 0.05 }}
                        className="w-full bg-gradient-to-t from-primary to-cobalt-light rounded-t-lg"
                      />
                      <p className="text-text-muted text-xs">
                        {new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                      <p className="text-text-primary text-sm font-medium">{item.sessions}</p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center">
                <p className="text-text-muted">No learning data available</p>
              </div>
            )}
          </div>

          {/* Focus & Emotion Stats */}
          <div className="glass-panel rounded-xl border border-slate-200 p-6">
            <h3 className="text-text-primary font-semibold mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-warning" />
              Focus Overview
            </h3>

            {/* Focus Percentage */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-text-muted">Focus Score</span>
                <span className={cn(
                  "text-xl font-bold",
                  focusPercentage >= 80 ? "text-green-400" :
                  focusPercentage >= 50 ? "text-yellow-400" :
                  "text-red-400"
                )}>
                  {focusPercentage.toFixed(1)}%
                </span>
              </div>
              <div className="h-4 bg-surface-1 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${focusPercentage}%` }}
                  transition={{ duration: 1 }}
                  className={cn(
                    "h-full rounded-full",
                    focusPercentage >= 80 ? "bg-gradient-to-r from-green-500 to-emerald-500" :
                    focusPercentage >= 50 ? "bg-gradient-to-r from-yellow-500 to-orange-500" :
                    "bg-gradient-to-r from-red-500 to-cobalt-light"
                  )}
                />
              </div>
            </div>

            {/* Emotion Distribution */}
            <div>
              <h4 className="text-text-muted text-sm mb-3">Emotion Breakdown</h4>
              <div className="space-y-2">
                {emotionDistribution.length > 0 ? emotionDistribution.map((emotion, index) => {
                  const color = emotionColors[emotion.emotion] || '#9ca3af';
                  const maxCount = Math.max(...emotionDistribution.map(e => e.count));
                  const width = maxCount > 0 ? (emotion.count / maxCount) * 100 : 0;
                  return (
                    <div key={index} className="flex items-center gap-3">
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      <span className="text-text-muted text-sm w-20 capitalize">{emotion.emotion}</span>
                      <div className="flex-1 h-2 bg-surface-1 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${width}%` }}
                          transition={{ duration: 0.5, delay: index * 0.1 }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: color }}
                        />
                      </div>
                      <span className="text-text-primary text-sm font-medium w-12 text-right">{emotion.count}</span>
                    </div>
                  );
                }) : (
                  <p className="text-text-muted text-sm">No emotion data yet</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Subject Performance */}
        {subjects.length > 0 && (
          <div className="glass-panel rounded-xl border border-slate-200 p-6 mb-6">
            <h3 className="text-text-primary font-semibold mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary" />
              Subject Performance
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {subjects.map((subject, index) => {
                const maxCount = Math.max(...subjects.map(s => s.count));
                const height = maxCount > 0 ? (subject.count / maxCount) * 100 : 0;
                return (
                  <div key={index} className="text-center">
                    <div className="h-32 bg-surface-1 rounded-lg relative overflow-hidden mb-2">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${height}%` }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        className="absolute bottom-0 w-full bg-gradient-to-t from-primary to-cobalt-light"
                      />
                      <span className="absolute inset-0 flex items-center justify-center text-text-primary font-bold">
                        {subject.count}
                      </span>
                    </div>
                    <p className="text-text-primary text-sm font-medium">{subject.subject}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Confusion Hotspots & Suggestions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Confusion Hotspots */}
          {confusionHotspots.length > 0 && (
            <div className="glass-panel rounded-xl border border-slate-200 p-6">
              <h3 className="text-text-primary font-semibold mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-400" />
                Confusion Hotspots
              </h3>
              <div className="space-y-3">
                {confusionHotspots.slice(0, 5).map((hotspot, index) => (
                  <div
                    key={index}
                    className="bg-red-500/10 border border-red-500/30 rounded-lg p-3"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-text-primary font-medium">{hotspot.missionTitle}</span>
                      <span className="text-red-400 text-sm">{hotspot.score.toFixed(2)}%</span>
                    </div>
                    <p className="text-text-muted text-xs">{hotspot.subject}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Suggestions */}
          {suggestions.length > 0 && (
            <div className="glass-panel rounded-xl border border-slate-200 p-6">
              <h3 className="text-text-primary font-semibold mb-4 flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-yellow-400" />
                Suggestions
              </h3>
              <div className="space-y-3">
                {suggestions.map((suggestion, index) => {
                  const Icon = suggestion.type === 'warning' ? AlertCircle :
                    suggestion.type === 'success' ? Award :
                    Lightbulb;
                  const color = suggestion.type === 'warning' ? 'text-red-400' :
                    suggestion.type === 'success' ? 'text-green-400' :
                    'text-blue-400';
                  return (
                    <div
                      key={index}
                      className="flex items-start gap-3 p-3 bg-surface-1/50 rounded-lg"
                    >
                      <Icon className={cn("w-5 h-5 flex-shrink-0 mt-0.5", color)} />
                      <div>
                        <p className="text-text-primary font-medium text-sm">{suggestion.title}</p>
                        <p className="text-text-muted text-xs">{suggestion.message}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Current Level Progress */}
        <div className="glass-panel rounded-xl border border-slate-200 p-6">
          <h3 className="text-text-primary font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Level Progress
          </h3>
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-text-muted">Level {summary.currentLevel || user?.level || 1}</span>
              <span className="text-text-muted">
                {summary.currentXP || user?.xp || 0} / {((summary.currentLevel || user?.level || 1) + 1) * 1000} XP
              </span>
            </div>
            <div className="h-4 bg-surface-1 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{
                  width: `${((summary.currentXP || user?.xp || 0) % 1000) / 10}%`
                }}
                transition={{ duration: 1 }}
                className="h-full bg-gradient-to-r from-primary to-warning rounded-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-text-primary">{summary.currentStreak || user?.streak || 0}</p>
              <p className="text-text-muted text-xs">Day Streak</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-text-primary">{summary.totalNotes || 0}</p>
              <p className="text-text-muted text-xs">Notes</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-text-primary">{summary.totalGameXP || 0}</p>
              <p className="text-text-muted text-xs">Game XP</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default PersonalAnalytics;
