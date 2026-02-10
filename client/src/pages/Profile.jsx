import React, { useState, useEffect } from 'react';
import { Award, Calendar, Flame, Trophy, Target, Zap, BookOpen, Star, Activity, Settings, Edit3, Save, LogOut } from 'lucide-react';
import { GameLayer } from '../components/game/GameLayer';
import { Sidebar } from '../components/layout/Sidebar';
import { ToastContainer } from '../components/game/Toast';
import { cn, formatXP, calculatePercentage, getRank } from '../lib/utils';
import { useGame } from '../context/GameContext';
import { achievementsAPI, missionsAPI, authAPI } from '../api';
import { extractArray } from '../utils/apiResponse';
import { normalizeRole } from '../utils/roles';

const generateStreakCalendar = (streak = 0) => {
  const today = new Date();
  const calendar = [];
  const activeDays = Math.min(Math.max(Number(streak || 0), 0), 30);

  for (let i = 29; i >= 0; i -= 1) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const isActive = i < activeDays;
    calendar.push({
      date: date.toISOString().split('T')[0],
      day: date.getDate(),
      isActive,
    });
  }
  return calendar;
};

/**
 * Profile - Student Profile Page
 * Cobalt & Ivory Design System
 */
export default function Profile({ user, onNavigate, onLogout, onUserUpdate }) {
  const gameContext = useGame();
  const [badges, setBadges] = useState([]);
  const [completedCourses, setCompletedCourses] = useState([]);
  const [streakCalendar, setStreakCalendar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);
  const [activeNav, setActiveNav] = useState('profile');
  const [selectedBadge, setSelectedBadge] = useState(null);
  const [profileForm, setProfileForm] = useState({ name: '', email: '' });
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState(null);

  const currentUser = user || gameContext?.user;
  const role = normalizeRole(currentUser?.role);
  const roleConfig = {
    customer: {
      title: 'Learner Profile',
      subtitle: 'Manage your learning identity and keep your account details up to date.',
      badge: 'Customer',
      badgeClasses: 'bg-cobalt-subtle border border-cobalt/20 text-cobalt-dark',
    },
    creator: {
      title: 'Creator Profile',
      subtitle: 'Keep your creator identity and contact details updated for course publishing workflows.',
      badge: 'Creator',
      badgeClasses: 'bg-emerald-50 border border-emerald-200 text-emerald-700',
    },
    admin: {
      title: 'Administrator Profile',
      subtitle: 'Manage your administrator account details and secure access settings.',
      badge: 'Admin',
      badgeClasses: 'bg-amber-50 border border-amber-200 text-amber-700',
    },
  };
  const profileMeta = roleConfig[role] || roleConfig.customer;

  useEffect(() => {
    const loadProfileData = async () => {
      try {
        setLoading(true);

        const [allAchievementsRes, userAchievementsRes, missionsRes] = await Promise.all([
          achievementsAPI.getAll(),
          achievementsAPI.getUserAchievements(),
          missionsAPI.getAll(),
        ]);

        const allAchievements = extractArray(allAchievementsRes);
        const userAchievements = extractArray(userAchievementsRes);
        const missions = extractArray(missionsRes);
        const completedMissionIds = Array.isArray(currentUser?.missionsCompleted) ? currentUser.missionsCompleted : [];

        const userAchievementById = new Map(
          userAchievements.map((entry) => [
            entry.achievementId || entry.achievement?.id || entry.id,
            entry,
          ])
        );

        const sourceAchievements = allAchievements.length > 0
          ? allAchievements
          : userAchievements.map((entry) => entry.achievement || entry);

        const normalizedBadges = sourceAchievements.map((achievement) => {
          const achievementId = achievement.id || achievement.achievementId;
          const userEntry = userAchievementById.get(achievementId);
          const unlockedAt = userEntry?.unlockedAt || achievement.unlockedAt;

          const progressData = userEntry?.progress || achievement.progress;
          const progress = typeof progressData?.completed === 'number' && typeof progressData?.total === 'number'
            ? Math.round((progressData.completed / Math.max(progressData.total, 1)) * 100)
            : undefined;

          return {
            id: achievementId,
            name: achievement.title || achievement.name || userEntry?.achievement?.title || 'Achievement',
            description: achievement.description || userEntry?.achievement?.description || '',
            icon: achievement.icon || userEntry?.achievement?.icon || '🏆',
            unlocked: Boolean(unlockedAt),
            unlockedAt,
            progress: unlockedAt ? undefined : progress,
          };
        });

        const normalizedCompletedCourses = missions
          .filter((mission) => completedMissionIds.includes(mission.id))
          .map((mission) => ({
            id: mission.id,
            title: mission.title,
            completedAt: new Date().toISOString().split('T')[0],
            xpEarned: Number(mission.xpReward || 0),
            finalScore: null,
            image: mission.previewImage || mission.thumbnail || '/course_python_1770204412617.png',
          }));

        setBadges(normalizedBadges);
        setCompletedCourses(normalizedCompletedCourses);
      } catch (error) {
        console.error('Failed to load profile data:', error);
        setBadges([]);
        setCompletedCourses([]);
      } finally {
        setLoading(false);
      }
    };

    loadProfileData();
  }, [currentUser?.id, JSON.stringify(currentUser?.missionsCompleted || [])]);

  useEffect(() => {
    setStreakCalendar(generateStreakCalendar(currentUser?.streak || 0));
  }, [currentUser?.streak]);

  useEffect(() => {
    setProfileForm({
      name: currentUser?.name || '',
      email: currentUser?.email || '',
    });
  }, [currentUser?.id, currentUser?.name, currentUser?.email]);

  // Calculate derived stats
  const totalXP = Number(currentUser?.xp || 0);
  const currentLevel = Number(currentUser?.level || 1);
  const xpToNextLevel = currentLevel * 1000;
  const currentStreak = Number(currentUser?.streak || 0);
  const rank = getRank(currentLevel);

  const unlockedBadges = badges.filter(b => b.unlocked);
  const totalBadgesCount = badges.length;
  const badgeProgress = totalBadgesCount > 0
    ? Math.round((unlockedBadges.length / totalBadgesCount) * 100)
    : 0;
  const activeDays = streakCalendar.filter(d => d.isActive).length;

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

  const handleProfileFieldChange = (field, value) => {
    setProfileForm((prev) => ({ ...prev, [field]: value }));
    if (profileMessage) {
      setProfileMessage(null);
    }
  };

  const handleProfileSave = async () => {
    const name = profileForm.name.trim();
    const email = profileForm.email.trim().toLowerCase();

    if (!name || !email) {
      setProfileMessage({ type: 'error', text: 'Name and email are required.' });
      return;
    }

    const isUnchanged = name === (currentUser?.name || '').trim()
      && email === (currentUser?.email || '').trim().toLowerCase();

    if (isUnchanged) {
      setProfileMessage({ type: 'info', text: 'No changes to save.' });
      setIsEditingProfile(false);
      return;
    }

    try {
      setIsSavingProfile(true);
      setProfileMessage(null);

      const response = await authAPI.updateProfile({ name, email });
      const updatedUser = response?.data?.user || { ...currentUser, name, email };

      onUserUpdate?.(updatedUser);
      setProfileForm({
        name: updatedUser?.name || name,
        email: updatedUser?.email || email,
      });
      setIsEditingProfile(false);
      setProfileMessage({ type: 'success', text: 'Profile updated successfully.' });
    } catch (error) {
      console.error('Failed to update profile:', error);
      setProfileMessage({
        type: 'error',
        text: error?.response?.data?.error || 'Failed to update profile. Please try again.',
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleProfileCancel = () => {
    setProfileForm({
      name: currentUser?.name || '',
      email: currentUser?.email || '',
    });
    setIsEditingProfile(false);
    setProfileMessage(null);
  };

  if (loading) {
    return (
      <GameLayer className="min-h-screen">
        <div className="flex min-h-screen">
          <Sidebar activeItem={activeNav} onNavigate={handleNav} userRole={user?.role} />
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-cobalt/20 border-t-cobalt rounded-full animate-spin mx-auto mb-4" />
              <p className="text-slate-500">Loading profile...</p>
            </div>
          </div>
        </div>
      </GameLayer>
    );
  }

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
          {/* Profile Content */}
          <main className="flex-1 p-6 lg:p-8 overflow-auto">
            {/* Page Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-slate-800 mb-2">{profileMeta.title}</h1>
              <p className="text-slate-500">{profileMeta.subtitle}</p>
            </div>

            {/* Profile Header Card */}
            <div className="bg-white rounded-[32px] border border-slate-100 shadow-lg shadow-cobalt/5 p-8 mb-8 relative overflow-hidden">
              {/* Gradient accent */}
              <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-br from-cobalt via-cobalt-dark to-cobalt-light opacity-90 rounded-t-[32px]" />

              <div className="relative z-10 flex flex-col lg:flex-row items-center gap-8 pt-16">
                {/* Avatar */}
                <div className="relative -mt-20">
                  <div className="w-32 h-32 rounded-3xl bg-white border-4 border-white shadow-xl flex items-center justify-center">
                    <span className="text-5xl font-bold text-cobalt">
                      {currentUser?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile((prev) => !prev)}
                    className="absolute -bottom-2 -right-2 w-10 h-10 bg-cobalt rounded-xl flex items-center justify-center text-white shadow-lg hover:bg-cobalt-dark transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>

                {/* User Info */}
                <div className="flex-1 text-center lg:text-left">
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 mb-3">
                    <h2 className="text-2xl font-bold text-slate-800">
                      {currentUser?.name || 'Explorer'}
                    </h2>
                    <span className={cn('px-3 py-1 rounded-full text-xs font-semibold', profileMeta.badgeClasses)}>
                      {profileMeta.badge}
                    </span>
                  </div>
                  <p className="text-slate-500 mb-4">Member since 2025</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4 text-left">
                    <div>
                      <label className="text-xs text-slate-500 mb-1 block">Display Name</label>
                      <input
                        type="text"
                        value={profileForm.name}
                        onChange={(event) => handleProfileFieldChange('name', event.target.value)}
                        disabled={!isEditingProfile || isSavingProfile}
                        className={cn(
                          'w-full px-3 py-2 rounded-lg border text-sm transition-colors',
                          isEditingProfile
                            ? 'border-cobalt/40 focus:outline-none focus:border-cobalt bg-white'
                            : 'border-slate-200 bg-slate-50 text-slate-600 cursor-not-allowed'
                        )}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-500 mb-1 block">Email</label>
                      <input
                        type="email"
                        value={profileForm.email}
                        onChange={(event) => handleProfileFieldChange('email', event.target.value)}
                        disabled={!isEditingProfile || isSavingProfile}
                        className={cn(
                          'w-full px-3 py-2 rounded-lg border text-sm transition-colors',
                          isEditingProfile
                            ? 'border-cobalt/40 focus:outline-none focus:border-cobalt bg-white'
                            : 'border-slate-200 bg-slate-50 text-slate-600 cursor-not-allowed'
                        )}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-center lg:justify-start gap-3 mb-4">
                    {isEditingProfile ? (
                      <>
                        <button
                          type="button"
                          onClick={handleProfileSave}
                          disabled={isSavingProfile}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cobalt text-white hover:bg-cobalt-dark disabled:opacity-60"
                        >
                          <Save className="w-4 h-4" />
                          {isSavingProfile ? 'Saving...' : 'Save Changes'}
                        </button>
                        <button
                          type="button"
                          onClick={handleProfileCancel}
                          disabled={isSavingProfile}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setIsEditingProfile(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-cobalt/30 text-cobalt hover:bg-cobalt-subtle"
                      >
                        <Edit3 className="w-4 h-4" />
                        Edit Profile
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onLogout?.()}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>

                  {profileMessage && (
                    <div
                      className={cn(
                        'px-3 py-2 rounded-lg text-sm border mb-4',
                        profileMessage.type === 'success' && 'bg-emerald-50 border-emerald-200 text-emerald-700',
                        profileMessage.type === 'error' && 'bg-red-50 border-red-200 text-red-700',
                        profileMessage.type === 'info' && 'bg-slate-50 border-slate-200 text-slate-700'
                      )}
                    >
                      {profileMessage.text}
                    </div>
                  )}

                  {/* Quick Stats */}
                  <div className="flex flex-wrap justify-center lg:justify-start gap-6">
                    <div className="flex items-center gap-3 bg-cobalt-subtle rounded-xl px-4 py-3">
                      <Zap className="w-5 h-5 text-cobalt" />
                      <div>
                        <p className="text-xs text-slate-500">Total XP</p>
                        <p className="text-lg font-bold text-slate-800">{totalXP.toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 bg-amber-50 rounded-xl px-4 py-3">
                      <Flame className="w-5 h-5 text-amber-500" />
                      <div>
                        <p className="text-xs text-slate-500">Day Streak</p>
                        <p className="text-lg font-bold text-amber-600">{currentStreak}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 bg-emerald-50 rounded-xl px-4 py-3">
                      <Award className="w-5 h-5 text-emerald-500" />
                      <div>
                        <p className="text-xs text-slate-500">Badges</p>
                        <p className="text-lg font-bold text-emerald-600">{unlockedBadges.length}/{totalBadgesCount}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Level Display */}
                <div className="text-center">
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-cobalt to-cobalt-dark flex items-center justify-center shadow-lg shadow-cobalt/25">
                    <div>
                      <p className="text-3xl font-bold text-white">{currentLevel}</p>
                      <p className="text-xs text-white/70">Level</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-500 mt-2 font-medium">{rank.rank || 'Explorer'}</p>
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              {/* XP Progress */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-slate-800">Experience Progress</h3>
                  <span className="text-sm text-slate-500">
                    {totalXP} / {xpToNextLevel} XP
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="h-4 bg-slate-100 rounded-full overflow-hidden mb-6">
                  <div
                    className="h-full bg-gradient-to-r from-cobalt to-cobalt-light rounded-full transition-all duration-500"
                    style={{ width: `${calculatePercentage(totalXP, xpToNextLevel)}%` }}
                  />
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-slate-50 rounded-xl">
                    <p className="text-2xl font-bold text-cobalt">{totalXP.toLocaleString()}</p>
                    <p className="text-xs text-slate-500">Total XP</p>
                  </div>
                  <div className="text-center p-4 bg-slate-50 rounded-xl">
                    <p className="text-2xl font-bold text-slate-800">{currentLevel}</p>
                    <p className="text-xs text-slate-500">Current Level</p>
                  </div>
                  <div className="text-center p-4 bg-slate-50 rounded-xl">
                    <p className="text-2xl font-bold text-amber-600">{xpToNextLevel - totalXP}</p>
                    <p className="text-xs text-slate-500">XP to Next</p>
                  </div>
                  <div className="text-center p-4 bg-slate-50 rounded-xl">
                    <p className="text-2xl font-bold text-emerald-600">{completedCourses.length}</p>
                    <p className="text-xs text-slate-500">Courses Done</p>
                  </div>
                </div>
              </div>

              {/* Streak Card */}
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl border border-amber-100 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-amber-100 rounded-xl">
                    <Flame className="w-6 h-6 text-amber-500" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-800">Streak Status</h3>
                </div>

                <div className="text-center py-6">
                  <p className="text-5xl font-bold text-amber-600 mb-2">{currentStreak}</p>
                  <p className="text-sm text-slate-600">Day Streak</p>
                </div>

                {/* Mini Calendar */}
                <div className="grid grid-cols-7 gap-1">
                  {streakCalendar.slice(-14).map((day, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        "w-full aspect-square rounded-lg flex items-center justify-center text-xs font-medium",
                        day.isActive
                          ? "bg-amber-400 text-white"
                          : "bg-white/60 text-slate-400"
                      )}
                    >
                      {day.day}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Badges Section */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 mb-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-slate-800">Badge Collection</h3>
                <div className="px-3 py-1 bg-emerald-50 border border-emerald-100 rounded-lg">
                  <span className="text-sm font-medium text-emerald-600">{badgeProgress}% Complete</span>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
                {badges.map((badge) => (
                  <button
                    key={badge.id}
                    onClick={() => setSelectedBadge(badge)}
                    className={cn(
                      "p-4 rounded-2xl border transition-all duration-300 text-center group hover:scale-105 hover:shadow-lg",
                      badge.unlocked
                        ? "bg-emerald-50 border-emerald-100 hover:border-emerald-200"
                        : "bg-slate-50 border-slate-100 opacity-60 hover:opacity-80"
                    )}
                  >
                    <div className={cn(
                      "text-3xl mb-2 transition-transform group-hover:scale-110 block",
                      badge.unlocked ? "" : "grayscale"
                    )}>
                      {badge.icon}
                    </div>
                    <h4 className={cn(
                      "font-medium text-xs",
                      badge.unlocked ? "text-slate-800" : "text-slate-400"
                    )}>
                      {badge.name}
                    </h4>
                    {!badge.unlocked && badge.progress && (
                      <div className="mt-2 h-1 bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-400" style={{ width: `${badge.progress}%` }} />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Completed Courses */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-slate-800">Completed Courses</h3>
                <span className="text-sm text-slate-500">{completedCourses.length} courses finished</span>
              </div>

              {completedCourses.length === 0 ? (
                <div className="text-center py-12">
                  <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500">No completed courses yet. Start learning!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {completedCourses.map((course) => (
                    <div
                      key={course.id}
                      className="flex items-center gap-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl hover:bg-slate-100 transition-colors"
                    >
                      <img
                        src={course.image}
                        alt={course.title}
                        className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-slate-800 truncate">{course.title}</h4>
                        <p className="text-sm text-slate-500">Completed {course.completedAt}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-lg font-bold text-cobalt">+{course.xpEarned}</p>
                        <p className="text-xs text-slate-500">XP Earned</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className={cn(
                          "text-lg font-bold",
                          course.finalScore == null
                            ? "text-slate-400"
                            : course.finalScore >= 90
                              ? "text-emerald-600"
                              : course.finalScore >= 70
                                ? "text-amber-600"
                                : "text-red-500"
                        )}>
                          {course.finalScore == null ? '--' : `${course.finalScore}%`}
                        </p>
                        <p className="text-xs text-slate-500">Score</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

      {/* Badge Detail Modal */}
      {selectedBadge && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedBadge(null)}
        >
          <div
            className="bg-white p-8 rounded-3xl border border-slate-100 max-w-md w-full text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={cn(
              "text-6xl mb-4 block",
              selectedBadge.unlocked ? "" : "grayscale"
            )}>
              {selectedBadge.icon}
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">
              {selectedBadge.name}
            </h3>
            <p className="text-slate-500 mb-6">{selectedBadge.description}</p>
            {selectedBadge.unlocked ? (
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl mb-6">
                <p className="text-sm text-emerald-600 font-medium">
                  Unlocked on {new Date(selectedBadge.unlockedAt).toLocaleDateString()}
                </p>
              </div>
            ) : selectedBadge.progress ? (
              <div className="mb-6">
                <div className="flex justify-between text-sm text-slate-500 mb-2">
                  <span>Progress</span>
                  <span>{selectedBadge.progress}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-400" style={{ width: `${selectedBadge.progress}%` }} />
                </div>
              </div>
            ) : (
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl mb-6">
                <p className="text-sm text-slate-500">Keep learning to unlock this badge!</p>
              </div>
            )}
            <button
              onClick={() => setSelectedBadge(null)}
              className="w-full py-3 bg-cobalt hover:bg-cobalt-dark text-white rounded-xl font-semibold transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </GameLayer>
  );
}
