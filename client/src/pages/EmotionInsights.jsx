import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Smile, Meh, Frown, Angry, AlertTriangle, CircleDot, Heart,
  TrendingUp, TrendingDown, Activity, Calendar,
  Brain, Lightbulb, Target, Zap, Flame, Cherry,
  Coffee, Sun, Moon, Clock, BarChart3, PieChart,
  Download, Filter, ChevronDown, Info
} from 'lucide-react';
import { analyticsAPI, missionsAPI } from '../api';
import { cn } from '../lib/utils';

/**
 * Emotion Insights Page - Deep emotion analytics
 * Features:
 * - Emotion trends over time
 * - Focus/confusion patterns
 * - Emotion distribution by subject
 * - Time-of-day emotion patterns
 * - Personalized recommendations
 * - Comparison with averages
 * - Export emotion data
 */
export function EmotionInsights({ user, onNavigate, onLogout }) {
  const [emotionData, setEmotionData] = useState(null);
  const [learningTime, setLearningTime] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30');
  const [selectedView, setSelectedView] = useState('overview'); // overview, patterns, recommendations

  // Emotion configurations with colors
  const emotions = {
    happy: { label: 'Happy', icon: Smile, color: '#22c55e', bg: 'bg-green-500', bgColor: 'bg-green-500/20', description: 'Positive engagement' },
    neutral: { label: 'Neutral', icon: Meh, color: '#9ca3af', bg: 'bg-gray-500', bgColor: 'bg-gray-500/20', description: 'Calm focus' },
    sad: { label: 'Sad', icon: Frown, color: '#4169E1', bg: 'bg-primary', bgColor: 'bg-primary/20', description: 'May need support' },
    angry: { label: 'Frustrated', icon: Angry, color: '#ef4444', bg: 'bg-red-500', bgColor: 'bg-red-500/20', description: 'Blocked learning' },
    fear: { label: 'Anxious', icon: AlertTriangle, color: '#0047AB', bg: 'bg-cobalt', bgColor: 'bg-cobalt-subtle', description: 'Feeling overwhelmed' },
    surprise: { label: 'Surprised', icon: CircleDot, color: '#f59e0b', bg: 'bg-yellow-500', bgColor: 'bg-yellow-500/20', description: 'New discovery' },
    disgust: { label: 'Bored', icon: Activity, color: '#14b8a6', bg: 'bg-teal-500', bgColor: 'bg-teal-500/20', description: 'Losing interest' },
  };

  // Time of day configurations
  const timeOfDay = {
    morning: { label: 'Morning', icon: Sun, hours: '6-12', color: '#f59e0b' },
    afternoon: { label: 'Afternoon', icon: Coffee, hours: '12-18', color: '#f97316' },
    evening: { label: 'Evening', icon: Moon, hours: '18-24', color: '#4169E1' },
  };

  // Fetch emotion data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [emotionRes, timeRes] = await Promise.all([
          analyticsAPI.getEmotions({ days: timeRange }),
          analyticsAPI.getLearningTime({ days: timeRange }),
        ]);

        const emotionResData = emotionRes.data?.data || emotionRes.data;
        const timeResData = timeRes.data?.data || timeRes.data || [];

        setEmotionData(emotionResData);
        setLearningTime(timeResData);
      } catch (error) {
        console.error('Failed to fetch emotion data:', error);
        setEmotionData(null);
        setLearningTime([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [timeRange]);

  const emotionDistribution = emotionData?.emotionDistribution || [];
  const focusPercentage = emotionData?.focusPercentage || 0;
  const confusionHotspots = emotionData?.confusionHotspots || [];
  const suggestions = emotionData?.suggestions || [];

  // Get dominant emotion
  const getDominantEmotion = () => {
    if (emotionDistribution.length === 0) return null;
    const sorted = [...emotionDistribution].sort((a, b) => b.count - a.count);
    return sorted[0].emotion;
  };

  // Get emotion score (0-100)
  const getEmotionScore = (emotion) => {
    const scores = { happy: 100, neutral: 60, surprise: 80, sad: 30, fear: 20, angry: 10, disgust: 15 };
    return scores[emotion] || 50;
  };

  // Calculate average emotion score
  const getAverageEmotionScore = () => {
    if (emotionDistribution.length === 0) return 0;
    const totalScore = emotionDistribution.reduce((sum, emotion) => {
      return sum + (emotion.avgScore || 0) * emotion.count;
    }, 0);
    const totalCount = emotionDistribution.reduce((sum, emotion) => sum + emotion.count, 0);
    return totalCount > 0 ? totalScore / totalCount : 0;
  };

  // Generate recommendations based on emotion patterns
  const generateRecommendations = () => {
    const recs = [];
    const dominant = getDominantEmotion();
    const avgScore = getAverageEmotionScore();

    if (avgScore < 40) {
      recs.push({
        type: 'warning',
        title: 'Low Engagement Detected',
        description: 'Your overall emotion score is below average. Consider taking breaks or trying different subjects.',
        action: 'Try 25-5 rule: 25 minutes focus, 5 minutes break'
      });
    }

    if (dominant === 'sad' || dominant === 'angry') {
      recs.push({
        type: 'info',
        title: 'Emotional Pattern Detected',
        description: `You frequently experience ${dominant} during learning. This might indicate difficulty with the material.`,
        action: 'Consider reaching out to peers or instructors for help'
      });
    }

    if (focusPercentage < 50) {
      recs.push({
        type: 'warning',
        title: 'Focus Improvement Needed',
        description: 'Your focus percentage is below optimal. Try the Pomodoro technique.',
        action: 'Study in 25-minute focused sessions with 5-minute breaks'
      });
    }

    if (avgScore > 70) {
      recs.push({
        type: 'success',
        title: 'Excellent Emotional State!',
        description: 'Your average emotion score is great! Keep up the positive mindset.',
        action: 'Share your study tips with peers'
      });
    }

    return recs.length > 0 ? recs : suggestions;
  };

  const recommendations = generateRecommendations();

  // Handle export
  const handleExport = async () => {
    try {
      const res = await analyticsAPI.export({ type: 'engagement', days: timeRange });
      const blob = new Blob([res.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `emotion-insights-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
          <p className="text-text-muted">Loading Emotion Insights...</p>
        </div>
      </div>
    );
  }

  const dominantEmotion = getDominantEmotion();
  const avgEmotionScore = getAverageEmotionScore();

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-slate-100 bg-surface-1/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
                <Brain className="w-8 h-8 text-primary" />
                Emotion Insights
              </h1>
              <p className="text-text-muted text-sm mt-1">Understand your learning patterns</p>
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

          {/* Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass-panel rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-text-primary">{focusPercentage.toFixed(0)}%</p>
              <p className="text-text-muted text-xs mt-1">Focus Score</p>
            </div>
            <div className="glass-panel rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-text-primary">{avgEmotionScore.toFixed(0)}</p>
              <p className="text-text-muted text-xs mt-1">Emotion Score</p>
            </div>
            <div className="glass-panel rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-text-primary">{emotionDistribution.length}</p>
              <p className="text-text-muted text-xs mt-1">Emotions Tracked</p>
            </div>
            <div className="glass-panel rounded-xl p-4 text-center">
              {dominantEmotion && (
                <>
                  <p className="text-3xl font-bold capitalize" style={{ color: emotions[dominantEmotion]?.color }}>
                    {dominantEmotion}
                  </p>
                  <p className="text-text-muted text-xs mt-1">Dominant Mood</p>
                </>
              )}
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
          {/* Emotion Distribution */}
          <div className="glass-panel rounded-xl border border-slate-200 p-6">
            <h3 className="text-text-primary font-semibold mb-4 flex items-center gap-2">
              <PieChart className="w-5 h-5 text-primary" />
              Emotion Distribution
            </h3>

            {emotionDistribution.length > 0 ? (
              <div className="space-y-3">
                {emotionDistribution.map((emotion, index) => {
                  const config = emotions[emotion.emotion];
                  if (!config) return null;
                  const Icon = config.icon;
                  const maxCount = Math.max(...emotionDistribution.map(e => e.count));
                  const width = maxCount > 0 ? (emotion.count / maxCount) * 100 : 0;

                  return (
                    <div key={index} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={cn("p-1 rounded", config.bgColor)}>
                            <Icon className="w-4 h-4" style={{ color: config.color }} />
                          </div>
                          <span className="text-text-primary text-sm capitalize">{config.label}</span>
                        </div>
                        <span className="text-text-muted text-sm">{emotion.count}x</span>
                      </div>
                      <div className="h-2 bg-surface-1 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${width}%` }}
                          transition={{ duration: 0.5, delay: index * 0.1 }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: config.color }}
                        />
                      </div>
                      <p className="text-text-muted text-xs">{config.description}</p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <Activity className="w-12 h-12 text-text-muted mx-auto mb-3" />
                <p className="text-text-muted">No emotion data yet</p>
                <p className="text-text-muted text-sm mt-1">Complete missions to see your insights</p>
              </div>
            )}
          </div>

          {/* Focus Analysis */}
          <div className="glass-panel rounded-xl border border-slate-200 p-6">
            <h3 className="text-text-primary font-semibold mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-warning" />
              Focus Analysis
            </h3>

            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-text-muted">Overall Focus Score</span>
                <span className={cn(
                  "text-2xl font-bold",
                  focusPercentage >= 70 ? "text-green-400" :
                  focusPercentage >= 40 ? "text-yellow-400" :
                  "text-red-400"
                )}>
                  {focusPercentage.toFixed(1)}%
                </span>
              </div>
              <div className="h-6 bg-surface-1 rounded-full overflow-hidden mb-4">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${focusPercentage}%` }}
                  transition={{ duration: 1 }}
                  className={cn(
                    "h-full rounded-full transition-all",
                    focusPercentage >= 70 ? "bg-gradient-to-r from-green-500 to-emerald-500" :
                    focusPercentage >= 40 ? "bg-gradient-to-r from-yellow-500 to-orange-500" :
                    "bg-gradient-to-r from-red-500 to-cobalt-light"
                  )}
                />
              </div>

              {/* Focus Status */}
              <div className="flex items-start gap-3 p-3 bg-surface-1/50 rounded-lg">
                {focusPercentage >= 70 ? (
                  <Flame className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                ) : focusPercentage >= 40 ? (
                  <Coffee className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                ) : (
                  <Cherry className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="text-text-primary font-medium">
                    {focusPercentage >= 70 ? "On Fire!" :
                     focusPercentage >= 40 ? "Steady Progress" :
                     "Needs Improvement"}
                  </p>
                  <p className="text-text-muted text-xs">
                    {focusPercentage >= 70 ? "You're highly focused during learning!" :
                     focusPercentage >= 40 ? "You maintain decent focus levels." :
                     "Your focus could use some improvement."}
                  </p>
                </div>
              </div>
            </div>

            {/* Learning Time by Emotion */}
            {learningTime.length > 0 && (
              <div>
                <h4 className="text-text-muted text-sm mb-3 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Learning Over Time
                </h4>
                <div className="flex items-end gap-2 h-32">
                  {learningTime.slice(-7).map((item, index) => {
                    const maxMinutes = Math.max(...learningTime.map(l => l.minutes || 0));
                    const height = maxMinutes > 0 ? ((item.minutes || 0) / maxMinutes) * 100 : 0;
                    return (
                      <div key={index} className="flex-1 flex flex-col items-center gap-1">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${Math.max(height, 5)}%` }}
                          transition={{ duration: 0.3, delay: index * 0.05 }}
                          className="w-full bg-gradient-to-t from-primary/50 to-primary rounded-t"
                        />
                        <span className="text-text-muted text-xs">
                          {new Date(item.date).toLocaleDateString('en-US', { weekday: 'short' })}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Confusion Hotspots */}
        {confusionHotspots.length > 0 && (
          <div className="glass-panel rounded-xl border border-slate-200 p-6 mb-6">
            <h3 className="text-text-primary font-semibold mb-4 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-yellow-400" />
              Areas for Improvement
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {confusionHotspots.slice(0, 6).map((hotspot, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-red-500/10 border border-red-500/30 rounded-xl p-4"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-text-primary font-medium truncate">{hotspot.missionTitle}</span>
                    <span className="text-red-400 text-sm font-bold">{hotspot.score.toFixed(0)}%</span>
                  </div>
                  <p className="text-text-muted text-sm">{hotspot.subject}</p>
                  <p className="text-text-muted text-xs mt-1">
                    Low engagement detected • Consider reviewing this topic
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Personalized Recommendations */}
        {recommendations.length > 0 && (
          <div className="glass-panel rounded-xl border border-slate-200 p-6 mb-6">
            <h3 className="text-text-primary font-semibold mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-primary" />
              Personalized Insights
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recommendations.map((rec, index) => {
                const Icon = rec.type === 'warning' ? AlertCircle :
                  rec.type === 'success' ? Trophy :
                  rec.type === 'info' ? Info :
                  Lightbulb;
                const color = rec.type === 'warning' ? 'text-red-400 border-red-400/50 bg-red-400/10' :
                  rec.type === 'success' ? 'text-green-400 border-green-400/50 bg-green-400/10' :
                  rec.type === 'info' ? 'text-primary border-primary/50 bg-primary/10' :
                  'text-cobalt border-cobalt/40 bg-cobalt-subtle';

                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={cn("border rounded-xl p-4", color)}
                  >
                    <div className="flex items-start gap-3">
                      <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-text-primary font-medium mb-1">{rec.title}</p>
                        <p className="text-text-muted text-sm mb-2">{rec.description}</p>
                        {rec.action && (
                          <div className="flex items-center gap-2 text-primary text-sm">
                            <Target className="w-3 h-3" />
                            <span>{rec.action}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* Emotion Reference Guide */}
        <div className="glass-panel rounded-xl border border-slate-200 p-6">
          <h3 className="text-text-primary font-semibold mb-4 flex items-center gap-2">
            <Heart className="w-5 h-5 text-cobalt" />
            Understanding Your Emotions
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {Object.entries(emotions).map(([key, emotion]) => {
              const Icon = emotion.icon;
              return (
                <div key={key} className="text-center">
                  <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-2", emotion.bgColor)}>
                    <Icon className="w-6 h-6" style={{ color: emotion.color }} />
                  </div>
                  <p className="text-text-primary text-sm font-medium capitalize">{emotion.label}</p>
                  <p className="text-text-muted text-xs">{emotion.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}

export default EmotionInsights;
