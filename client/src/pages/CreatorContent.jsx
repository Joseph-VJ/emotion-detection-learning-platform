import React, { useState, useEffect } from 'react';
import { creatorAPI } from '../api';
import Sidebar from '../components/layout/Sidebar';
import GameLayer from '../components/game/GameLayer';

function CreatorContent({ user, onNavigate, onLogout }) {
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, active, inactive
  const [searchQuery, setSearchQuery] = useState('');
  const [actionMenu, setActionMenu] = useState(null);

  useEffect(() => {
    fetchMissions();
  }, [filter]);

  const fetchMissions = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filter !== 'all') {
        params.status = filter;
      }

      const response = await creatorAPI.getMyMissions(params);
      if (response.data.success) {
        setMissions(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch missions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (missionId) => {
    if (!window.confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      return;
    }

    try {
      await creatorAPI.deleteMission(missionId);
      setMissions(prev => prev.filter(m => m.id !== missionId));
      setActionMenu(null);
    } catch (error) {
      alert('Failed to delete course: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleToggleStatus = async (mission) => {
    try {
      await creatorAPI.updateMission(mission.id, { isActive: !mission.isActive });
      setMissions(prev => prev.map(m =>
        m.id === mission.id ? { ...m, isActive: !m.isActive } : m
      ));
      setActionMenu(null);
    } catch (error) {
      alert('Failed to update course: ' + (error.response?.data?.message || error.message));
    }
  };

  const filteredMissions = missions.filter(mission =>
    mission.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    mission.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getDifficultyColor = (difficulty) => {
    const colors = {
      'Beginner': 'text-green-400 bg-green-500/20',
      'Intermediate': 'text-yellow-400 bg-yellow-500/20',
      'Advanced': 'text-orange-400 bg-orange-500/20',
      'Expert': 'text-red-400 bg-red-500/20'
    };
    return colors[difficulty] || colors['Beginner'];
  };

  return (
    <GameLayer user={user}>
      <div className="flex min-h-screen">
        <Sidebar user={user} onNavigate={onNavigate} />

        <div className="flex-1 flex flex-col">
          <main className="flex-1 p-6 overflow-y-auto">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-text-primary mb-2">My Content</h1>
              <p className="text-text-muted">Manage your published courses and drafts</p>
            </div>

            {/* Action Bar */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              {/* Search */}
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Search courses..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 bg-surface/50 border border-border/50 rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-primary"
                />
              </div>

              {/* Filter Tabs */}
              <div className="flex gap-2">
                {['all', 'active', 'inactive'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setFilter(tab)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors capitalize ${
                      filter === tab
                        ? 'bg-primary text-white'
                        : 'bg-surface/30 text-text-muted hover:text-text-primary'
                    }`}
                  >
                    {tab === 'all' ? 'All' : tab === 'active' ? 'Published' : 'Drafts'}
                  </button>
                ))}
              </div>

              {/* Upload Button */}
              <button
                onClick={() => onNavigate('creator-upload')}
                className="px-4 py-2 bg-primary hover:bg-primary-hover rounded-xl text-white font-medium flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                New Course
              </button>
            </div>

            {/* Content List */}
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
              </div>
            ) : filteredMissions.length > 0 ? (
              <div className="grid grid-cols-1 gap-4">
                {filteredMissions.map((mission) => (
                  <div
                    key={mission.id}
                    className="bg-surface/50 border border-border/50 rounded-xl p-5 hover:border-border transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-semibold text-text-primary">{mission.title}</h3>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getDifficultyColor(mission.difficulty)}`}>
                            {mission.difficulty}
                          </span>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            mission.isActive ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'
                          }`}>
                            {mission.isActive ? 'Published' : 'Draft'}
                          </span>
                        </div>
                        <p className="text-text-muted mb-3 line-clamp-2">{mission.description}</p>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="text-text-muted flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                            {mission.subject}
                          </span>
                          <span className="text-text-muted flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {Math.floor(mission.duration / 60)} min
                          </span>
                          <span className="text-primary flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            {mission.xpReward} XP
                          </span>
                        </div>
                      </div>

                      {/* Action Menu */}
                      <div className="relative ml-4">
                        <button
                          onClick={() => setActionMenu(actionMenu === mission.id ? null : mission.id)}
                          className="p-2 hover:bg-surface/30 rounded-lg transition-colors"
                        >
                          <svg className="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                          </svg>
                        </button>

                        {actionMenu === mission.id && (
                          <div className="absolute right-0 mt-2 w-48 bg-surface border border-border/50 rounded-xl shadow-xl z-10">
                            <button
                              onClick={() => {
                                onNavigate('creator-analytics');
                                setActionMenu(null);
                              }}
                              className="w-full px-4 py-3 text-left text-text-primary hover:bg-surface/50 transition-colors flex items-center gap-2"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                              </svg>
                              View Analytics
                            </button>
                            <button
                              onClick={() => handleToggleStatus(mission)}
                              className="w-full px-4 py-3 text-left text-text-primary hover:bg-surface/50 transition-colors flex items-center gap-2"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                              {mission.isActive ? 'Unpublish' : 'Publish'}
                            </button>
                            <hr className="border-border/50" />
                            <button
                              onClick={() => handleDelete(mission.id)}
                              className="w-full px-4 py-3 text-left text-red-400 hover:bg-red-500/10 transition-colors flex items-center gap-2"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-surface/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-text-primary mb-2">No courses found</h3>
                <p className="text-text-muted mb-4">
                  {searchQuery ? 'Try a different search term' : 'You haven\'t created any courses yet'}
                </p>
                {!searchQuery && (
                  <button
                    onClick={() => onNavigate('creator-upload')}
                    className="px-6 py-3 bg-primary hover:bg-primary-hover rounded-xl text-white font-medium"
                  >
                    Create Your First Course
                  </button>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </GameLayer>
  );
}

export default CreatorContent;
