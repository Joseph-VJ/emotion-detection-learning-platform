import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Mail, Calendar, Clock, Trophy, Target, Flame,
  Award, BarChart3, Download, Edit, Shield, Ban,
  X, Search, Filter, ChevronDown, TrendingUp, Eye,
  BookOpen, Gamepad2, Settings, LogOut, Users,
  CheckCircle, XCircle, AlertTriangle, Info, Zap, Star,
  Activity, MessageSquare, RefreshCw
} from 'lucide-react';
import { adminAPI, socialAPI } from '../api';
import { cn } from '../lib/utils';

/**
 * Admin User Detail Page - View and manage user details
 * Features:
 * - User profile information
 * - Learning statistics
 * - Achievement overview
 * - Engagement data
 * - Account actions (edit, ban, reset progress)
 * - Activity timeline
 */
export function AdminUserDetail({ user, onNavigate, onLogout, userId }) {
  const [targetUser, setTargetUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // overview, achievements, engagement, activity, actions
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [engagementLogs, setEngagementLogs] = useState([]);
  const [userAchievements, setUserAchievements] = useState([]);
  const [activity, setActivity] = useState([]);
  const [actionMessage, setActionMessage] = useState(null);

  const fetchUserDetails = async (targetId) => {
    const response = await adminAPI.getUserById(targetId);
    const payload = response.data?.data || {};
    setTargetUser(payload.user || null);
    setUserAchievements(payload.achievements || []);
    setEngagementLogs(payload.engagementLogs || []);
  };

  // Fetch user data
  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const load = async () => {
      try {
        setLoading(true);
        await fetchUserDetails(userId);
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch user details:', error);
        setLoading(false);
      }
    };

    load();
  }, [userId]);

  // Handle user actions
  const handleBanUser = async () => {
    if (!confirm(`Are you sure you want to ban ${targetUser?.name}? This will prevent them from accessing the platform.`)) return;

    try {
      await adminAPI.updateUserStatus(targetUser.id, 'suspended');
      await fetchUserDetails(targetUser.id);
      setActionMessage({ type: 'success', text: `${targetUser?.name} has been suspended.` });
    } catch (error) {
      console.error('Failed to ban user:', error);
      setActionMessage({ type: 'error', text: 'Failed to suspend user.' });
    }
  };

  const handleResetProgress = async () => {
    if (!confirm(`Reset ${targetUser?.name}'s learning progress? This cannot be undone.`)) return;

    try {
      await adminAPI.resetUserProgress(targetUser.id);
      await fetchUserDetails(targetUser.id);
      setActionMessage({ type: 'success', text: `${targetUser?.name}'s progress has been reset.` });
    } catch (error) {
      console.error('Failed to reset progress:', error);
      setActionMessage({ type: 'error', text: 'Failed to reset user progress.' });
    }
  };

  const handleSendMessage = async () => {
    const content = prompt(`Send message to ${targetUser?.name}:`);
    if (!content) return;

    try {
      await socialAPI.sendMessage({
        recipientId: targetUser.id,
        content,
      });
      setActionMessage({ type: 'success', text: 'Message sent successfully.' });
    } catch (error) {
      console.error('Failed to send message:', error);
      setActionMessage({ type: 'error', text: 'Failed to send message.' });
    }
  };

  const handleExportData = async () => {
    try {
      // Export user data (placeholder)
      const userData = {
        user: targetUser,
        achievements: userAchievements,
        engagement: engagementLogs,
      };

      const blob = new Blob([JSON.stringify(userData, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `user-${targetUser?.name?.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.json`;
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
          <p className="text-text-muted">Loading User Details...</p>
        </div>
      </div>
    );
  }

  if (!targetUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="w-16 h-16 text-warning mx-auto mb-4" />
          <p className="text-text-primary text-xl">User not found</p>
          <button
            onClick={() => onNavigate('admin-users')}
            className="mt-4 px-4 py-2 bg-primary text-white rounded-lg interactive"
          >
            Back to Users
          </button>
        </div>
      </div>
    );
  }

  // Calculate stats
  const stats = {
    totalEngagement: engagementLogs.length,
    avgEngagement: engagementLogs.length > 0
      ? engagementLogs.reduce((sum, log) => sum + (log.score || 0), 0) / engagementLogs.length
      : 0,
    focusPercentage: engagementLogs.length > 0
      ? (engagementLogs.filter(log => log.emotion === 'happy' || log.emotion === 'neutral').length / engagementLogs.length) * 100
      : 0,
    totalNotes: userAchievements.filter(a => a.type === 'note').length,
    completedMissions: targetUser?.missionsCompleted?.length || 0,
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-slate-100 bg-surface-1/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => onNavigate('admin-users')}
                className="p-2 hover:bg-slate-100 rounded-lg transition-all"
              >
                <X className="w-6 h-6 text-text-muted" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
                  <User className="w-8 h-8 text-primary" />
                  {targetUser.name}
                </h1>
                <p className="text-text-muted text-sm mt-1">User Management</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportData}
                className="px-4 py-2 bg-surface-1 hover:bg-surface-2 text-text-primary rounded-lg transition-all border border-slate-200 interactive flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
            </div>
          </div>

          {/* User Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="glass-panel rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-text-primary">{targetUser.level || 1}</p>
              <p className="text-text-muted text-xs">Level</p>
            </div>
            <div className="glass-panel rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-warning">{targetUser.xp || 0}</p>
              <p className="text-text-muted text-xs">XP</p>
            </div>
            <div className="glass-panel rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-orange-400">{targetUser.streak || 0}</p>
              <p className="text-text-muted text-xs">Streak</p>
            </div>
            <div className="glass-panel rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-green-400">{stats.completedMissions}</p>
              <p className="text-text-muted text-xs">Missions</p>
            </div>
            <div className="glass-panel rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-primary">{stats.totalEngagement}</p>
              <p className="text-text-muted text-xs">Sessions</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Sidebar Tabs */}
          <div className="w-64 flex-shrink-0">
            <div className="glass-panel rounded-xl border border-slate-200 overflow-hidden">
              {[
                { id: 'overview', name: 'Overview', icon: User },
                { id: 'achievements', name: 'Achievements', icon: Trophy },
                { id: 'engagement', name: 'Engagement', icon: Activity },
                { id: 'activity', name: 'Activity', icon: Clock },
                { id: 'actions', name: 'Actions', icon: Shield },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 transition-all",
                      activeTab === tab.id
                        ? "bg-primary text-white"
                        : "text-text-muted hover:text-text-primary hover:bg-slate-100"
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{tab.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Profile Card */}
                <div className="glass-panel rounded-xl border border-slate-200 p-6">
                  <div className="flex items-start gap-6">
                    <img
                      src={targetUser.profilePic || 'https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg'}
                      alt={targetUser.name}
                      className="w-24 h-24 rounded-full"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h2 className="text-2xl font-bold text-text-primary">{targetUser.name}</h2>
                        {targetUser.role === 'admin' && (
                          <span className="px-2 py-1 bg-warning/20 text-warning rounded text-xs font-bold">
                            ADMIN
                          </span>
                        )}
                      </div>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-text-muted">
                          <Mail className="w-4 h-4" />
                          {targetUser.email}
                        </div>
                        <div className="flex items-center gap-2 text-text-muted">
                          <Calendar className="w-4 h-4" />
                          Joined {targetUser.createdAt ? new Date(targetUser.createdAt).toLocaleDateString() : 'N/A'}
                        </div>
                        <div className="flex items-center gap-2 text-text-muted">
                          <Clock className="w-4 h-4" />
                          Last login {targetUser.lastLogin ? new Date(targetUser.lastLogin).toLocaleDateString() : 'Never'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Gamification Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="glass-panel rounded-xl p-4 border border-slate-200 text-center">
                    <Zap className="w-8 h-8 text-warning mx-auto mb-2" />
                    <p className="text-2xl font-bold text-text-primary">{targetUser.xp || 0}</p>
                    <p className="text-text-muted text-xs">Total XP</p>
                  </div>
                  <div className="glass-panel rounded-xl p-4 border border-slate-200 text-center">
                    <Trophy className="w-8 h-8 text-primary mx-auto mb-2" />
                    <p className="text-2xl font-bold text-text-primary">{targetUser.level || 1}</p>
                    <p className="text-text-muted text-xs">Level</p>
                  </div>
                  <div className="glass-panel rounded-xl p-4 border border-slate-200 text-center">
                    <Flame className="w-8 h-8 text-orange-400 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-text-primary">{targetUser.streak || 0}</p>
                    <p className="text-text-muted text-xs">Day Streak</p>
                  </div>
                  <div className="glass-panel rounded-xl p-4 border border-slate-200 text-center">
                    <Target className="w-8 h-8 text-green-400 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-text-primary">{targetUser.coins || 0}</p>
                    <p className="text-text-muted text-xs">Coins</p>
                  </div>
                </div>

                {/* Learning Stats */}
                <div className="glass-panel rounded-xl border border-slate-200 p-6">
                  <h3 className="text-text-primary font-semibold mb-4 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-primary" />
                    Learning Statistics
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-text-muted">Missions Completed</span>
                      <span className="text-text-primary font-medium">{stats.completedMissions}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-text-muted">Total Watch Time</span>
                      <span className="text-text-primary font-medium">{Math.round((targetUser.totalWatchTime || 0) / 60)} minutes</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-text-muted">Learning Sessions</span>
                      <span className="text-text-primary font-medium">{stats.totalEngagement}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-text-muted">Average Engagement</span>
                      <span className="text-text-primary font-medium">{(stats.avgEngagement * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-text-muted">Focus Percentage</span>
                      <span className={cn(
                        "font-medium",
                        stats.focusPercentage >= 70 ? "text-green-400" :
                        stats.focusPercentage >= 40 ? "text-yellow-400" :
                        "text-red-400"
                      )}>
                        {stats.focusPercentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Achievements Tab */}
            {activeTab === 'achievements' && (
              <div className="glass-panel rounded-xl border border-slate-200 p-6">
                <h3 className="text-text-primary font-semibold mb-4 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-warning" />
                  Achievements ({userAchievements.length})
                </h3>
                <div className="space-y-3">
                  {userAchievements.length > 0 ? userAchievements.map((achievement, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-4 p-3 bg-surface-1/50 rounded-lg border border-slate-200"
                    >
                      <div className="text-2xl">{achievement.achievement?.icon || achievement.icon || '🏆'}</div>
                      <div className="flex-1">
                        <p className="text-text-primary font-medium">
                          {achievement.achievement?.title || achievement.title || 'Achievement'}
                        </p>
                        <p className="text-text-muted text-xs">
                          {achievement.achievement?.description || achievement.description || ''}
                        </p>
                      </div>
                      {achievement.unlockedAt && (
                        <span className="text-text-muted text-xs">
                          {new Date(achievement.unlockedAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  )) : (
                    <p className="text-text-muted text-center py-8">No achievements yet</p>
                  )}
                </div>
              </div>
            )}

            {/* Engagement Tab */}
            {activeTab === 'engagement' && (
              <div className="glass-panel rounded-xl border border-slate-200 p-6">
                <h3 className="text-text-primary font-semibold mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-primary" />
                  Recent Engagement
                </h3>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {engagementLogs.length > 0 ? engagementLogs.slice(0, 20).map((log, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-4 p-3 bg-surface-1/50 rounded-lg border border-slate-200"
                    >
                      <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold text-text-primary bg-surface-1">
                          {log.emotion === 'happy' ? '😊' :
                       log.emotion === 'sad' ? '😢' :
                       log.emotion === 'angry' ? '😠' :
                       log.emotion === 'fear' ? '😨' :
                       log.emotion === 'surprise' ? '😲' :
                       log.emotion === 'disgust' ? '🤢' : '😐'}
                        </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-text-primary text-sm truncate">Mission {log.missionId?.substring(0, 8)}...</p>
                        <p className="text-text-muted text-xs">{log.createdAt ? new Date(log.createdAt).toLocaleString() : ''}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-text-primary font-bold">{(log.score * 100).toFixed(0)}%</p>
                        <p className="text-text-muted text-xs">engagement</p>
                      </div>
                    </div>
                  )) : (
                    <p className="text-text-muted text-center py-8">No engagement data yet</p>
                  )}
                </div>
              </div>
            )}

            {/* Activity Tab */}
            {activeTab === 'activity' && (
              <div className="glass-panel rounded-xl border border-slate-200 p-6">
                <h3 className="text-text-primary font-semibold mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  Activity Timeline
                </h3>
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <div className="w-3 h-3 rounded-full bg-primary mt-2" />
                    <div>
                      <p className="text-text-primary text-sm">Account created</p>
                      <p className="text-text-muted text-xs">{targetUser.createdAt ? new Date(targetUser.createdAt).toLocaleString() : 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-3 h-3 rounded-full bg-green-400 mt-2" />
                    <div>
                      <p className="text-text-primary text-sm">Completed {stats.completedMissions} missions</p>
                      <p className="text-text-muted text-xs">Learning progress</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-3 h-3 rounded-full bg-warning mt-2" />
                    <div>
                      <p className="text-text-primary text-sm">Reached level {targetUser.level || 1}</p>
                      <p className="text-text-muted text-xs">Gamification progress</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Actions Tab */}
            {activeTab === 'actions' && (
              <div className="space-y-4">
                {actionMessage && (
                  <div className={cn(
                    "rounded-xl border px-4 py-3 text-sm font-medium",
                    actionMessage.type === 'success'
                      ? "border-green-400/40 bg-green-400/10 text-green-400"
                      : "border-red-400/40 bg-red-400/10 text-red-400"
                  )}>
                    {actionMessage.text}
                  </div>
                )}

                <div className="glass-panel rounded-xl border border-slate-200 p-6">
                  <h3 className="text-text-primary font-semibold mb-4 flex items-center gap-2">
                    <Shield className="w-5 h-5 text-primary" />
                    Account Actions
                  </h3>
                  <div className="space-y-3">
                    <button
                      onClick={handleSendMessage}
                      className="w-full py-3 bg-surface-1 hover:bg-surface-2 text-text-primary rounded-xl transition-all border border-slate-200 interactive flex items-center justify-center gap-2"
                    >
                      <MessageSquare className="w-4 h-4" />
                      Send Message
                    </button>
                    <button
                      onClick={handleResetProgress}
                      className="w-full py-3 bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 rounded-xl transition-all border border-yellow-500/50 flex items-center justify-center gap-2"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Reset Learning Progress
                    </button>
                    <button
                      onClick={handleBanUser}
                      className="w-full py-3 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-xl transition-all border border-red-500/50 flex items-center justify-center gap-2"
                    >
                      <Ban className="w-4 h-4" />
                      Ban User
                    </button>
                  </div>
                </div>

                {/* Danger Zone */}
                <div className="glass-panel rounded-xl border border-red-500/30 p-6">
                  <h3 className="text-red-400 font-semibold mb-2">Danger Zone</h3>
                  <p className="text-text-muted text-sm mb-4">
                    These actions are permanent and cannot be undone.
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => onNavigate('admin-users')}
                      className="flex-1 py-3 bg-surface-1 hover:bg-surface-2 text-text-primary rounded-xl transition-all interactive"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminUserDetail;
