import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3, TrendingUp, Users, BookOpen, Target,
  Download, Calendar, Filter, RefreshCw, Eye,
  Award, Clock, AlertCircle, CheckCircle, FileText,
  PieChart, Activity, Zap, ShoppingBag, DollarSign
} from 'lucide-react';
import { analyticsAPI } from '../api';
import { cn } from '../lib/utils';

/**
 * AdminReports Page - Comprehensive analytics and reports dashboard
 * Features:
 * - Overview stats with trends
 * - User activity reports
 * - Course/mission completion rates
 * - Engagement analytics
 * - Shop/economy reports
 * - Export functionality
 * - Date range filtering
 */
export function AdminReports({ user, onNavigate, onLogout }) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [dateRange, setDateRange] = useState('30d'); // 7d, 30d, 90d, all

  // Report data
  const [overviewStats, setOverviewStats] = useState(null);
  const [userActivity, setUserActivity] = useState(null);
  const [courseStats, setCourseStats] = useState(null);
  const [engagementData, setEngagementData] = useState(null);
  const [shopReport, setShopReport] = useState(null);

  const tabs = [
    { id: 'overview', name: 'Overview', icon: BarChart3 },
    { id: 'users', name: 'User Activity', icon: Users },
    { id: 'courses', name: 'Courses', icon: BookOpen },
    { id: 'engagement', name: 'Engagement', icon: Activity },
    { id: 'shop', name: 'Economy', icon: Award },
    { id: 'emotions', name: 'Emotions', icon: Target },
  ];

  // Fetch all report data
  const fetchReports = async () => {
    try {
      setError('');
      const response = await analyticsAPI.getAdminReports({ dateRange });
      setOverviewStats(response.overview);
      setUserActivity(response.userActivity);
      setCourseStats(response.courseStats);
      setEngagementData(response.engagement);
      setShopReport(response.shop);
    } catch (error) {
      console.error('Failed to fetch reports:', error);
      setError(error.response?.data?.error || 'Unable to load admin reports right now.');
      setOverviewStats({
        totalUsers: 0,
        activeUsers: 0,
        newUsers: 0,
        totalCourses: 0,
        completedCourses: 0,
        completionRate: 0,
        totalWatchTime: 0,
        avgSessionTime: 0,
        totalXP: 0,
        totalCoins: 0,
        totalGems: 0,
        shopPurchases: 0,
        totalRevenue: 0,
      });
      setUserActivity({
        dailyActiveUsers: [0, 0, 0, 0, 0, 0, 0],
        weeklyActiveUsers: [0, 0, 0, 0, 0, 0, 0],
        topActiveUsers: [],
        userRetention: { day1: 0, day7: 0, day30: 0, day90: 0 },
      });
      setCourseStats({
        bySubject: [],
        completionRate: [],
        difficultyDistribution: {},
      });
      setEngagementData({
        avgEngagementScore: 0,
        emotionDistribution: {},
        interventionsTriggered: 0,
        interventionEffectiveness: 0,
        peakHours: [],
        avgSessionDuration: 0,
      });
      setShopReport({
        totalPurchases: 0,
        totalRevenue: 0,
        avgOrderValue: 0,
        popularItems: [],
        currencyFlow: {
          earned: { coins: 0, gems: 0 },
          spent: { coins: 0, gems: 0 },
          balance: { coins: 0, gems: 0 },
        },
      });
    }
  };

  // Load data on mount
  useEffect(() => {
    fetchReports().then(() => setLoading(false));
  }, [dateRange]);

  // Handle refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchReports();
    setRefreshing(false);
  };

  // Handle export
  const handleExport = async (format = 'csv') => {
    try {
      const blob = await analyticsAPI.exportReports({ dateRange, format, tab: activeTab });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `eduquest-report-${activeTab}-${dateRange}.${format}`;
      a.click();
    } catch (error) {
      console.error('Failed to export:', error);
    }
  };

  // Format numbers
  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  // Format time
  const formatTime = (minutes) => {
    if (minutes >= 60) return `${(minutes / 60).toFixed(1)}h`;
    return `${minutes}m`;
  };

  // Render overview tab
  const renderOverview = () => (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-4 gap-4">
        <MetricCard
          title="Total Users"
          value={overviewStats?.totalUsers || 0}
          change={overviewStats?.newUsers || 0}
          icon={Users}
          color="blue"
        />
        <MetricCard
          title="Active Users"
          value={overviewStats?.activeUsers || 0}
          change="+12%"
          icon={Activity}
          color="green"
        />
        <MetricCard
          title="Completions"
          value={overviewStats?.completedCourses || 0}
          change="+8%"
          icon={CheckCircle}
          color="purple"
        />
        <MetricCard
          title="Watch Time"
          value={formatTime(overviewStats?.totalWatchTime || 0)}
          change="+15%"
          icon={Clock}
          color="orange"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-2 gap-6">
        {/* User Activity Chart */}
        <div className="glass-panel rounded-xl p-6 border border-slate-200">
          <h3 className="text-text-primary font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Daily Active Users (Last 7 Days)
          </h3>
          <div className="h-48 flex items-end gap-2">
            {userActivity?.dailyActiveUsers.map((count, i) => (
              <div key={i} className="flex-1 flex flex-col items-center">
                <div
                  className="w-full bg-gradient-to-t from-primary to-cobalt-light rounded-t-lg transition-all hover:opacity-80 interactive"
                  style={{ height: `${(count / Math.max(...userActivity.dailyActiveUsers)) * 100}%` }}
                />
                <span className="text-xs text-text-muted mt-2">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Completion Rate */}
        <div className="glass-panel rounded-xl p-6 border border-slate-200">
          <h3 className="text-text-primary font-semibold mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-green-400" />
            Course Completion Rate
          </h3>
          <div className="flex items-center justify-center h-48">
            <div className="relative">
              <svg className="w-40 h-40 transform -rotate-90">
                <circle
                  cx="80" cy="80" r="70"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="none"
                  className="text-slate-200"
                />
                <circle
                  cx="80" cy="80" r="70"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 70}`}
                  strokeDashoffset={`${2 * Math.PI * 70 * (1 - (overviewStats?.completionRate || 0) / 100)}`}
                  className="text-green-400"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-3xl font-bold text-text-primary">
                  {overviewStats?.completionRate || 0}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4">
        <QuickStat
          label="Avg Session Time"
          value={`${overviewStats?.avgSessionTime || 0} min`}
          icon={Clock}
        />
        <QuickStat
          label="Total XP Earned"
          value={formatNumber(overviewStats?.totalXP || 0)}
          icon={Zap}
        />
        <QuickStat
          label="Shop Purchases"
          value={overviewStats?.shopPurchases || 0}
          icon={Award}
        />
      </div>
    </div>
  );

  // Render users tab
  const renderUsers = () => (
    <div className="space-y-6">
      {/* User Retention */}
      <div className="glass-panel rounded-xl p-6 border border-slate-200">
        <h3 className="text-text-primary font-semibold mb-4">User Retention</h3>
        <div className="grid grid-cols-4 gap-4">
          {Object.entries(userActivity?.userRetention || {}).map(([period, rate]) => (
            <div key={period} className="text-center">
              <div className="text-2xl font-bold text-text-primary">{rate}%</div>
              <div className="text-sm text-text-muted capitalize">
                {period === 'day1' ? 'Day 1' : period === 'day7' ? 'Day 7' : period === 'day30' ? 'Day 30' : 'Day 90'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Active Users */}
      <div className="glass-panel rounded-xl p-6 border border-slate-200">
        <h3 className="text-text-primary font-semibold mb-4">Top Active Users</h3>
        <div className="space-y-3">
          {userActivity?.topActiveUsers.map((user, i) => (
            <div key={user.id} className="flex items-center gap-4 p-3 bg-surface-1/50 rounded-lg">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-cobalt-light rounded-full flex items-center justify-center text-white font-bold">
                {i + 1}
              </div>
              <div className="flex-1">
                <div className="text-text-primary font-medium">{user.name}</div>
                <div className="text-sm text-text-muted">{user.sessions} sessions</div>
              </div>
              <div className="text-right">
                <div className="text-primary font-semibold">{formatNumber(user.xp)} XP</div>
                <div className="text-sm text-text-muted">{formatTime(user.timeSpent)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Weekly Activity */}
      <div className="glass-panel rounded-xl p-6 border border-slate-200">
        <h3 className="text-text-primary font-semibold mb-4">Weekly Active Users</h3>
        <div className="h-48 flex items-end gap-2">
          {userActivity?.weeklyActiveUsers.map((count, i) => (
            <div key={i} className="flex-1 flex flex-col items-center">
              <div
                className="w-full bg-gradient-to-t from-green-400 to-emerald-500 rounded-t-lg transition-all hover:opacity-80 interactive"
                style={{ height: `${(count / Math.max(...userActivity.weeklyActiveUsers)) * 100}%` }}
              />
              <span className="text-xs text-text-muted mt-2">W{i + 1}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Render courses tab
  const renderCourses = () => (
    <div className="space-y-6">
      {/* By Subject */}
      <div className="glass-panel rounded-xl p-6 border border-slate-200">
        <h3 className="text-text-primary font-semibold mb-4">Performance by Subject</h3>
        <div className="space-y-3">
          {courseStats?.bySubject.map((subject) => (
            <div key={subject.subject} className="p-4 bg-surface-1/50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-text-primary font-medium">{subject.subject}</span>
                <span className="text-sm text-text-muted">
                  {subject.completed} completed · {subject.inProgress} in progress
                </span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <div className="text-sm text-text-muted mb-1">Avg Score</div>
                  <div className="h-2 bg-surface-2 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-cobalt-light"
                      style={{ width: `${subject.avgScore}%` }}
                    />
                  </div>
                </div>
                <div className="text-text-primary font-semibold">{subject.avgScore}%</div>
                <div className="text-sm text-text-muted">{formatTime(subject.avgTime)}/lesson</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Completion Rates */}
      <div className="glass-panel rounded-xl p-6 border border-slate-200">
        <h3 className="text-text-primary font-semibold mb-4">Course Completion Rates</h3>
        <div className="space-y-3">
          {courseStats?.completionRate.map((course) => (
            <div key={course.course} className="flex items-center gap-4">
              <div className="flex-1">
                <div className="text-text-primary font-medium">{course.course}</div>
                <div className="text-sm text-text-muted">{course.completions} completions</div>
              </div>
              <div className="w-32">
                <div className="h-2 bg-surface-2 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-400"
                    style={{ width: `${course.rate}%` }}
                  />
                </div>
              </div>
              <div className="text-text-primary font-semibold w-12 text-right">{course.rate}%</div>
            </div>
          ))}
        </div>
      </div>

      {/* Difficulty Distribution */}
      <div className="glass-panel rounded-xl p-6 border border-slate-200">
        <h3 className="text-text-primary font-semibold mb-4">Difficulty Distribution</h3>
        <div className="flex items-center gap-4">
          {Object.entries(courseStats?.difficultyDistribution || {}).map(([level, percent]) => (
            <div key={level} className="flex-1">
              <div className="text-center">
                <div className="text-2xl font-bold text-text-primary">{percent}%</div>
                <div className="text-sm text-text-muted capitalize">{level}</div>
              </div>
              <div className="h-2 bg-surface-2 rounded-full overflow-hidden mt-2">
                <div
                  className={cn(
                    "h-full",
                    level === 'beginner' ? "bg-green-400" : level === 'intermediate' ? "bg-yellow-400" : "bg-red-400"
                  )}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Render engagement tab
  const renderEngagement = () => (
    <div className="space-y-6">
      {/* Overall Score */}
      <div className="glass-panel rounded-xl p-6 border border-slate-200">
        <h3 className="text-text-primary font-semibold mb-4">Overall Engagement Score</h3>
        <div className="flex items-center gap-8">
          <div className="flex-1">
            <div className="h-4 bg-surface-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-green-400 to-emerald-500 transition-all"
                style={{ width: `${(engagementData?.avgEngagementScore || 0) * 100}%` }}
              />
            </div>
          </div>
          <div className="text-3xl font-bold text-text-primary">
            {((engagementData?.avgEngagementScore || 0) * 100).toFixed(0)}%
          </div>
        </div>
      </div>

      {/* Emotion Distribution */}
      <div className="glass-panel rounded-xl p-6 border border-slate-200">
        <h3 className="text-text-primary font-semibold mb-4">Emotion Distribution</h3>
        <div className="grid grid-cols-5 gap-4">
          {Object.entries(engagementData?.emotionDistribution || {}).map(([emotion, percent]) => (
            <div key={emotion} className="text-center">
              <div
                className={cn(
                  "w-full aspect-square rounded-full flex items-center justify-center text-text-primary font-bold mb-2",
                  emotion === 'happy' ? "bg-green-500/20 border-2 border-green-500" :
                  emotion === 'neutral' ? "bg-blue-500/20 border-2 border-blue-500" :
                  emotion === 'confused' ? "bg-yellow-500/20 border-2 border-yellow-500" :
                  emotion === 'frustrated' ? "bg-red-500/20 border-2 border-red-500" :
                  "bg-gray-500/20 border-2 border-gray-500"
                )}
              >
                {percent}%
              </div>
              <div className="text-sm text-text-muted capitalize">{emotion}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Interventions */}
      <div className="grid grid-cols-2 gap-6">
        <div className="glass-panel rounded-xl p-6 border border-slate-200">
          <h3 className="text-text-primary font-semibold mb-2">Interventions Triggered</h3>
          <div className="text-3xl font-bold text-primary">{engagementData?.interventionsTriggered || 0}</div>
        </div>
        <div className="glass-panel rounded-xl p-6 border border-slate-200">
          <h3 className="text-text-primary font-semibold mb-2">Effectiveness Rate</h3>
          <div className="text-3xl font-bold text-green-400">{engagementData?.interventionEffectiveness || 0}%</div>
        </div>
      </div>

      {/* Peak Hours */}
      <div className="glass-panel rounded-xl p-6 border border-slate-200">
        <h3 className="text-text-primary font-semibold mb-4">Peak Activity Hours</h3>
        <div className="flex items-center gap-1">
          {Array.from({ length: 24 }, (_, i) => {
            const isPeak = engagementData?.peakHours?.includes(i);
            return (
              <div
                key={i}
                className={cn(
                  "flex-1 h-12 rounded flex items-center justify-center text-xs",
                  isPeak ? "bg-primary" : "bg-surface-1/50"
                )}
              >
                <span className={cn(isPeak ? "text-text-primary" : "text-text-muted")}>{i}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  // Render shop tab
  const renderShop = () => (
    <div className="space-y-6">
      {/* Revenue Overview */}
      <div className="grid grid-cols-3 gap-4">
        <MetricCard
          title="Total Purchases"
          value={shopReport?.totalPurchases || 0}
          icon={ShoppingBag}
          color="purple"
        />
        <MetricCard
          title="Total Revenue"
          value={`$${shopReport?.totalRevenue || 0}`}
          icon={DollarSign}
          color="green"
        />
        <MetricCard
          title="Avg Order Value"
          value={`$${shopReport?.avgOrderValue || 0}`}
          icon={TrendingUp}
          color="blue"
        />
      </div>

      {/* Popular Items */}
      <div className="glass-panel rounded-xl p-6 border border-slate-200">
        <h3 className="text-text-primary font-semibold mb-4">Popular Items</h3>
        <div className="space-y-3">
          {shopReport?.popularItems.map((item, i) => (
            <div key={i} className="flex items-center gap-4 p-3 bg-surface-1/50 rounded-lg">
              <div className="w-8 h-8 bg-gradient-to-br from-cobalt-light to-cobalt-light rounded-full flex items-center justify-center text-white font-bold">
                {i + 1}
              </div>
              <div className="flex-1">
                <div className="text-text-primary font-medium">{item.name}</div>
                <div className="text-sm text-text-muted">{item.purchases} purchases</div>
              </div>
              <div className="text-green-400 font-semibold">${item.revenue}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Currency Flow */}
      <div className="glass-panel rounded-xl p-6 border border-slate-200">
        <h3 className="text-text-primary font-semibold mb-4">Currency Flow</h3>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <h4 className="text-text-muted text-sm mb-3">Coins</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-green-400">Earned</span>
                <span className="text-text-primary">+{formatNumber(shopReport?.currencyFlow?.earned.coins || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-red-400">Spent</span>
                <span className="text-text-primary">-{formatNumber(shopReport?.currencyFlow?.spent.coins || 0)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2">
                <span className="text-text-muted">Balance</span>
                <span className="text-text-primary font-semibold">{formatNumber(shopReport?.currencyFlow?.balance.coins || 0)}</span>
              </div>
            </div>
          </div>
          <div>
            <h4 className="text-text-muted text-sm mb-3">Gems</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-green-400">Earned</span>
                <span className="text-text-primary">+{formatNumber(shopReport?.currencyFlow?.earned.gems || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-red-400">Spent</span>
                <span className="text-text-primary">-{formatNumber(shopReport?.currencyFlow?.spent.gems || 0)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2">
                <span className="text-text-muted">Balance</span>
                <span className="text-text-primary font-semibold">{formatNumber(shopReport?.currencyFlow?.balance.gems || 0)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Render emotions tab
  const renderEmotions = () => (
    <div className="space-y-6">
      <div className="glass-panel rounded-xl p-6 border border-slate-200">
        <h3 className="text-text-primary font-semibold mb-4">Emotion Analysis</h3>
        <p className="text-text-muted">
          Detailed emotion tracking and analysis across all learning sessions.
        </p>
      </div>

      {/* Emotion trends would go here */}
      <div className="glass-panel rounded-xl p-6 border border-slate-200">
        <h3 className="text-text-primary font-semibold mb-4">Emotion Trends Over Time</h3>
        <div className="h-64 flex items-center justify-center text-text-muted">
          <TrendingUp className="w-12 h-12 mb-2" />
          <span>Chart visualization would render here</span>
        </div>
      </div>

      <div className="glass-panel rounded-xl p-6 border border-slate-200">
        <h3 className="text-text-primary font-semibold mb-4">Confusion Hotspots</h3>
        <p className="text-text-muted">
          Identify specific course sections where students commonly show confusion.
        </p>
      </div>
    </div>
  );

  // Render active tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview': return renderOverview();
      case 'users': return renderUsers();
      case 'courses': return renderCourses();
      case 'engagement': return renderEngagement();
      case 'shop': return renderShop();
      case 'emotions': return renderEmotions();
      default: return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
          <p className="text-text-muted">Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-slate-100 bg-surface-1/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
                <BarChart3 className="w-8 h-8 text-primary" />
                Analytics & Reports
              </h1>
              <p className="text-text-muted text-sm mt-1">Comprehensive platform analytics</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className={cn(
                  "px-4 py-2 bg-surface-1 hover:bg-surface-2 text-text-primary rounded-lg transition-all border border-slate-200 flex items-center gap-2",
                  refreshing && "opacity-50"
                )}
              >
                <RefreshCw className={cn("w-4 h-4", refreshing && "animate-spin")} />
                Refresh
              </button>
              <button
                onClick={() => handleExport()}
                className="px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg transition-all flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {error && (
          <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        {/* Filters */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-text-muted" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 bg-surface-1 border border-slate-200 rounded-lg text-text-primary focus:outline-none focus:border-primary"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="all">All time</option>
            </select>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg transition-all whitespace-nowrap",
                  activeTab === tab.id
                    ? "bg-primary text-white"
                    : "bg-surface-1 text-text-muted hover:text-text-primary hover:bg-slate-100"
                )}
              >
                <Icon className="w-4 h-4" />
                {tab.name}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {renderTabContent()}
        </motion.div>
      </main>
    </div>
  );
}

// Metric Card Component
function MetricCard({ title, value, change, icon: Icon, color }) {
  const colorClasses = {
    blue: "from-blue-500 to-cyan-500",
    green: "from-green-500 to-emerald-500",
    purple: "from-cobalt to-cobalt-light",
    orange: "from-orange-500 to-amber-500",
    red: "from-red-500 to-rose-500",
  };

  return (
    <div className="glass-panel rounded-xl p-6 border border-slate-200">
      <div className="flex items-center gap-3 mb-2">
        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center`}>
          <Icon className="w-5 h-5 text-text-primary" />
        </div>
        <span className="text-text-muted text-sm">{title}</span>
      </div>
      <div className="text-2xl font-bold text-text-primary">{value}</div>
      {change && (
        <div className="text-sm text-green-400 mt-1">{change} this period</div>
      )}
    </div>
  );
}

// Quick Stat Component
function QuickStat({ label, value, icon: Icon }) {
  return (
    <div className="glass-panel rounded-xl p-4 border border-slate-200">
      <div className="flex items-center gap-3">
        <Icon className="w-5 h-5 text-primary" />
        <div>
          <div className="text-sm text-text-muted">{label}</div>
          <div className="text-lg font-semibold text-text-primary">{value}</div>
        </div>
      </div>
    </div>
  );
}

export default AdminReports;
