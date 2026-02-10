import React, { useState, useEffect } from 'react';
import { creatorAPI } from '../api';
import Sidebar from '../components/layout/Sidebar';
import GameLayer from '../components/game/GameLayer';

function CreatorDashboard({ user, onNavigate, onLogout }) {
  const [stats, setStats] = useState({
    totalMissions: 0,
    totalViews: 0,
    totalStudents: 0,
    avgCompletion: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [myMissions, setMyMissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCreatorData();
  }, []);

  const fetchCreatorData = async () => {
    try {
      setLoading(true);

      // Fetch analytics and missions in parallel
      const [analyticsRes, missionsRes] = await Promise.all([
        creatorAPI.getMyAnalytics(),
        creatorAPI.getMyMissions({ limit: 5 })
      ]);

      if (analyticsRes.data.success) {
        setStats({
          totalMissions: analyticsRes.data.data.totalMissions,
          totalViews: analyticsRes.data.data.totalViews,
          totalStudents: analyticsRes.data.data.totalStudents,
          avgCompletion: Math.round(analyticsRes.data.data.avgCompletion)
        });
        setRecentActivity(analyticsRes.data.data.recentActivity || []);
      }

      if (missionsRes.data.success) {
        setMyMissions(missionsRes.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch creator data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { title: 'Total Courses', value: stats.totalMissions, icon: '📚', color: 'from-blue-500 to-blue-600' },
    { title: 'Total Views', value: stats.totalViews, icon: '👁️', color: 'from-cobalt to-cobalt-dark' },
    { title: 'Students', value: stats.totalStudents, icon: '👥', color: 'from-green-500 to-green-600' },
    { title: 'Avg XP', value: stats.avgCompletion, icon: '⭐', color: 'from-yellow-500 to-yellow-600' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
          <p className="text-text-muted">Loading Creator Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <GameLayer user={user}>
      <div className="flex min-h-screen">
        <Sidebar user={user} onNavigate={onNavigate} />

        <div className="flex-1 flex flex-col">
          <main className="flex-1 p-6 overflow-y-auto">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-text-primary mb-2">Creator Dashboard</h1>
              <p className="text-text-muted">Manage your courses and track your content performance</p>
            </div>

            {/* Quick Upload Button */}
            <button
              onClick={() => onNavigate('creator-upload')}
              className="mb-8 px-6 py-3 bg-gradient-to-r from-primary to-primary-hover rounded-xl text-white font-semibold hover:shadow-lg hover:shadow-primary/30 transition-all flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Upload New Course
            </button>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {statCards.map((stat, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-br from-surface to-surface/50 rounded-xl p-5 border border-border/50"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-text-muted text-sm mb-1">{stat.title}</p>
                      <p className="text-3xl font-bold text-text-primary">{stat.value}</p>
                    </div>
                    <div className="text-3xl">{stat.icon}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* My Courses */}
            <div className="bg-surface/50 rounded-xl border border-border/50 mb-8">
              <div className="p-5 border-b border-border/50 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-text-primary">My Courses</h2>
                <button
                  onClick={() => onNavigate('creator-content')}
                  className="text-primary hover:text-primary-hover text-sm font-medium"
                >
                  View All →
                </button>
              </div>
              <div className="p-5">
                {myMissions.length > 0 ? (
                  <div className="grid grid-cols-1 gap-3">
                    {myMissions.map((mission) => (
                      <div
                        key={mission.id}
                        className="flex items-center justify-between p-4 bg-surface/30 rounded-lg hover:bg-surface/50 transition-colors cursor-pointer"
                        onClick={() => onNavigate('creator-content')}
                      >
                        <div className="flex-1">
                          <h3 className="text-text-primary font-medium mb-1">{mission.title}</h3>
                          <p className="text-text-muted text-sm">{mission.subject} • {mission.difficulty}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="px-3 py-1 text-xs font-medium rounded-full bg-green-500/20 text-green-400">
                            {mission.isActive ? 'Published' : 'Draft'}
                          </span>
                          <span className="text-text-muted text-sm">+{mission.xpReward} XP</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-text-muted mb-4">You haven't created any courses yet</p>
                    <button
                      onClick={() => onNavigate('creator-upload')}
                      className="px-4 py-2 bg-primary hover:bg-primary-hover rounded-lg text-white text-sm"
                    >
                      Create Your First Course
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Analytics Quick View */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-surface/50 rounded-xl border border-border/50 p-5">
                <h2 className="text-xl font-semibold text-text-primary mb-4">Performance</h2>
                <button
                  onClick={() => onNavigate('creator-analytics')}
                  className="w-full py-3 bg-surface/30 hover:bg-surface/50 rounded-lg text-text-muted hover:text-text-primary transition-colors"
                >
                  View Full Analytics →
                </button>
              </div>

              <div className="bg-surface/50 rounded-xl border border-border/50 p-5">
                <h2 className="text-xl font-semibold text-text-primary mb-4">Quick Actions</h2>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => onNavigate('creator-upload')}
                    className="py-3 bg-primary/20 hover:bg-primary/30 rounded-lg text-primary transition-colors text-sm font-medium"
                  >
                    Upload Course
                  </button>
                  <button
                    onClick={() => onNavigate('creator-builder')}
                    className="py-3 bg-surface/30 hover:bg-surface/50 rounded-lg text-text-muted hover:text-text-primary transition-colors text-sm font-medium"
                  >
                    Course Builder
                  </button>
                  <button
                    onClick={() => onNavigate('creator-content')}
                    className="py-3 bg-surface/30 hover:bg-surface/50 rounded-lg text-text-muted hover:text-text-primary transition-colors text-sm font-medium"
                  >
                    Manage Content
                  </button>
                  <button
                    onClick={() => onNavigate('creator-submissions')}
                    className="py-3 bg-surface/30 hover:bg-surface/50 rounded-lg text-text-muted hover:text-text-primary transition-colors text-sm font-medium"
                  >
                    Review Status
                  </button>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </GameLayer>
  );
}

export default CreatorDashboard;
