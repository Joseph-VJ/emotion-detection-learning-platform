import React, { useState, useEffect } from 'react';
import { creatorAPI } from '../api';
import Sidebar from '../components/layout/Sidebar';
import GameLayer from '../components/game/GameLayer';

function CreatorAnalytics({ user, onNavigate, onLogout }) {
  const [analytics, setAnalytics] = useState({
    totalMissions: 0,
    totalViews: 0,
    totalStudents: 0,
    avgCompletion: 0,
    emotionCounts: {},
    recentActivity: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await creatorAPI.getMyAnalytics();
      if (response.data.success) {
        setAnalytics(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const emotions = [
    { key: 'happy', label: 'Happy', emoji: '😊', color: 'bg-green-500' },
    { key: 'neutral', label: 'Neutral', emoji: '😐', color: 'bg-gray-500' },
    { key: 'sad', label: 'Confused', emoji: '😕', color: 'bg-blue-500' },
    { key: 'angry', label: 'Frustrated', emoji: '😠', color: 'bg-red-500' },
    { key: 'surprise', label: 'Surprised', emoji: '😲', color: 'bg-yellow-500' },
    { key: 'fear', label: 'Anxious', emoji: '😰', color: 'bg-cobalt' }
  ];

  const statCards = [
    { title: 'Total Courses', value: analytics.totalMissions, icon: '📚', description: 'Published content' },
    { title: 'Total Views', value: analytics.totalViews, icon: '👁️', description: 'Video plays' },
    { title: 'Unique Students', value: analytics.totalStudents, icon: '👥', description: 'Learners reached' },
    { title: 'Avg XP Reward', value: Math.round(analytics.avgCompletion), icon: '⭐', description: 'Per course' }
  ];

  const getTotalEmotions = () => {
    return Object.values(analytics.emotionCounts).reduce((sum, count) => sum + count, 0);
  };

  const getEmotionPercentage = (count) => {
    const total = getTotalEmotions();
    return total > 0 ? Math.round((count / total) * 100) : 0;
  };

  return (
    <GameLayer user={user}>
      <div className="flex min-h-screen">
        <Sidebar user={user} onNavigate={onNavigate} />

        <div className="flex-1 flex flex-col">
          <main className="flex-1 p-6 overflow-y-auto">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-text-primary mb-2">Analytics</h1>
              <p className="text-text-muted">Track your content performance and student engagement</p>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
              </div>
            ) : (
              <>
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                  {statCards.map((stat, index) => (
                    <div
                      key={index}
                      className="bg-gradient-to-br from-surface to-surface/50 rounded-xl p-5 border border-border/50"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="text-3xl">{stat.icon}</div>
                      </div>
                      <p className="text-text-muted text-sm mb-1">{stat.title}</p>
                      <p className="text-3xl font-bold text-text-primary mb-1">{stat.value}</p>
                      <p className="text-text-muted text-xs">{stat.description}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                  {/* Emotion Breakdown */}
                  <div className="bg-surface/50 rounded-xl border border-border/50 p-5">
                    <h2 className="text-xl font-semibold text-text-primary mb-4">Student Engagement</h2>
                    <p className="text-text-muted text-sm mb-4">How students feel while watching your courses</p>

                    {getTotalEmotions() > 0 ? (
                      <div className="space-y-3">
                        {emotions.map(emotion => {
                          const count = analytics.emotionCounts[emotion.key] || 0;
                          const percentage = getEmotionPercentage(count);

                          return (
                            <div key={emotion.key}>
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-text-primary text-sm flex items-center gap-2">
                                  <span>{emotion.emoji}</span>
                                  {emotion.label}
                                </span>
                                <span className="text-text-muted text-sm">{count} ({percentage}%)</span>
                              </div>
                              <div className="w-full bg-surface/30 rounded-full h-2 overflow-hidden">
                                <div
                                  className={`h-full ${emotion.color} transition-all duration-500`}
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-6 text-text-muted">
                        <p>No engagement data yet</p>
                        <p className="text-sm mt-1">Data will appear once students start watching</p>
                      </div>
                    )}
                  </div>

                  {/* Performance Summary */}
                  <div className="bg-surface/50 rounded-xl border border-border/50 p-5">
                    <h2 className="text-xl font-semibold text-text-primary mb-4">Performance Metrics</h2>

                    <div className="space-y-4">
                      <div className="p-4 bg-surface/30 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-text-muted text-sm">Engagement Rate</p>
                            <p className="text-2xl font-bold text-text-primary">
                              {getTotalEmotions() > 0
                                ? Math.round(((analytics.emotionCounts.happy || 0) + (analytics.emotionCounts.neutral || 0)) / getTotalEmotions() * 100)
                                : 0}%
                            </p>
                          </div>
                          <div className="text-3xl">📈</div>
                        </div>
                        <p className="text-text-muted text-xs mt-2">Happy + Neutral responses</p>
                      </div>

                      <div className="p-4 bg-surface/30 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-text-muted text-sm">Confusion Rate</p>
                            <p className="text-2xl font-bold text-text-primary">
                              {getTotalEmotions() > 0
                                ? Math.round(((analytics.emotionCounts.sad || 0) + (analytics.emotionCounts.fear || 0)) / getTotalEmotions() * 100)
                                : 0}%
                            </p>
                          </div>
                          <div className="text-3xl">🤔</div>
                        </div>
                        <p className="text-text-muted text-xs mt-2">May need clarification</p>
                      </div>

                      <div className="p-4 bg-surface/30 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-text-muted text-sm">Total Engagement Events</p>
                            <p className="text-2xl font-bold text-text-primary">{getTotalEmotions()}</p>
                          </div>
                          <div className="text-3xl">⚡</div>
                        </div>
                        <p className="text-text-muted text-xs mt-2">Emotion detections logged</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Activity */}
                {analytics.recentActivity && analytics.recentActivity.length > 0 && (
                  <div className="bg-surface/50 rounded-xl border border-border/50 p-5">
                    <h2 className="text-xl font-semibold text-text-primary mb-4">Recent Activity</h2>
                    <div className="space-y-3">
                      {analytics.recentActivity.slice(0, 10).map((activity, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-surface/30 rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                              {activity.emotion === 'happy' && '😊'}
                              {activity.emotion === 'neutral' && '😐'}
                              {activity.emotion === 'sad' && '😕'}
                              {activity.emotion === 'angry' && '😠'}
                              {activity.emotion === 'surprise' && '😲'}
                              {activity.emotion === 'fear' && '😰'}
                            </div>
                            <div>
                              <p className="text-text-primary text-sm capitalize">{activity.emotion || 'Unknown'}</p>
                              <p className="text-text-muted text-xs">
                                Score: {activity.score?.toFixed(2) || 'N/A'}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-text-muted text-xs">
                              {new Date(activity.timestamp).toLocaleDateString()}
                            </p>
                            <p className="text-text-muted text-xs">
                              {new Date(activity.timestamp).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </GameLayer>
  );
}

export default CreatorAnalytics;
