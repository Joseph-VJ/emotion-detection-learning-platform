import React, { useState, useEffect } from 'react';
import { Clock, Lock, Play, ChevronRight, Award, Zap, History, Code } from 'lucide-react';
import { GameLayer } from '../components/game/GameLayer';
import { HUDStrip } from '../components/game/HUDStrip';
import { QuestCard } from '../components/game/QuestCard';
import { QuestMap } from '../components/game/QuestMap';
import { Sidebar } from '../components/layout/Sidebar';
import { ToastContainer } from '../components/game/Toast';
import { cn } from '../lib/utils';
import { missionsAPI } from '../api';

/**
 * Dashboard - Cobalt & Ivory Design
 * Matches Stitch template with hero section, stats, and glass cards
 */
export default function Dashboard({ user, onNavigate, onLogout }) {
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [activeNav, setActiveNav] = useState('dashboard');

  useEffect(() => {
    fetchMissions();
  }, []);

  const fetchMissions = async () => {
    try {
      setLoading(true);
      const response = await missionsAPI.getAll();
      // Add default images to missions from API
      const defaultImages = [
        '/course_python_1770204412617.png',
        '/course_javascript_1770204431461.png',
        '/course_react_1770204449733.png',
        '/course_data_science_1770204466412.png'
      ];
      const missionsWithImages = (response.data.missions || []).map((m, idx) => ({
        ...m,
        image: m.image || defaultImages[idx % defaultImages.length]
      }));
      setMissions(missionsWithImages);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch missions:', err);
      setError('Failed to load missions.');
      setMissions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDailyClaim = () => {
    const newToast = {
      id: Date.now(),
      type: 'daily',
      message: 'Daily reward claimed!',
      amount: '100 XP'
    };
    setToasts(prev => [...prev, newToast]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== newToast.id));
    }, 3000);
  };

  const handleMissionClick = (mission) => {
    if (mission.status !== 'locked') {
      onNavigate?.('classroom', { mission });
    }
  };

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

  // Find current mission
  const currentMission = missions.find(m => m.status === 'in-progress') || missions[0];

  return (
    <GameLayer className="min-h-screen">
      <div className="relative flex h-full w-full overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          activeItem={activeNav}
          onNavigate={handleNav}
          userRole={user?.role}
        />

        {/* Main Content Area */}
        <main className="flex-1 h-screen overflow-y-auto relative z-10 p-6 md:p-8 scroll-smooth">
          <div className="max-w-[1440px] mx-auto flex flex-col gap-8 pb-20">
            {/* Header */}
            <header className="flex items-center justify-between w-full py-2 mb-2">
              <div className="flex items-center gap-3 pl-2">
                <span className="text-slate-400 font-medium tracking-wide text-sm">Dashboard</span>
                <ChevronRight className="w-4 h-4 text-slate-300" />
                <span className="text-cobalt-dark font-semibold tracking-wide text-sm">Overview</span>
              </div>
              <div className="flex items-center gap-4 pr-2">
                <button className="size-11 rounded-full bg-white flex items-center justify-center text-cobalt-dark hover:bg-cobalt-subtle transition-colors relative border border-slate-200 shadow-sm">
                  <span className="material-symbols-outlined text-[20px]">notifications</span>
                  <span className="absolute top-3 right-3.5 size-2 rounded-full bg-emerald-action border border-white" />
                </button>
              </div>
            </header>

            {/* Hero Section */}
            {error && (
              <div className="mb-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3">
                <p className="text-sm font-medium text-red-600">{error}</p>
              </div>
            )}

            <section className="relative w-full rounded-[32px] overflow-hidden shadow-lg shadow-cobalt-dark/5 min-h-[380px] flex items-center bg-white border border-slate-100">
              <div className="absolute inset-0 bg-gradient-to-br from-[#002D62] via-[#0047AB] to-[#FDFBF7] z-0" />
              <div className="absolute right-0 bottom-0 w-1/2 h-full bg-white/10 blur-3xl z-0" />

              <div className="grid grid-cols-1 lg:grid-cols-2 relative z-10 w-full h-full">
                <div className="p-10 md:p-14 flex flex-col justify-center h-full">
                  <div className="flex flex-col gap-6 max-w-lg">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-white uppercase tracking-widest shadow-sm">
                        Level {user?.level || 1}
                      </span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-light text-white leading-[1.1] tracking-tight">
                      Welcome back,<br />
                      <span className="font-bold text-white">{user?.name || 'Explorer'}.</span>
                    </h1>
                    <p className="text-blue-100 text-lg font-light leading-relaxed">
                      Continue your journey in <span className="text-white font-medium border-b border-emerald-action pb-0.5">{currentMission?.title || 'Python Programming'}</span>.
                    </p>
                    <div className="flex items-center gap-4 mt-6">
                      <button
                        onClick={() => currentMission && handleMissionClick(currentMission)}
                        className="h-12 px-8 rounded-full bg-emerald-action hover:bg-emerald-dark text-white shadow-lg shadow-emerald-900/20 font-medium tracking-wide flex items-center gap-2 transition-all transform hover:-translate-y-0.5"
                      >
                        <span>Continue Learning</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Hero Decoration */}
                <div className="relative hidden lg:flex items-center justify-center p-10 z-10">
                  <div className="w-[280px] h-[280px] rounded-[60px] bg-gradient-to-br from-white/20 to-white/5 backdrop-blur-xl border border-white/30 rotate-12 relative flex items-center justify-center shadow-2xl shadow-cobalt-dark/20">
                    <div className="absolute inset-0 rounded-[60px] bg-gradient-to-br from-white/10 to-transparent opacity-50" />
                    <div className="absolute top-[-20px] left-[-20px] size-24 bg-gradient-to-br from-emerald-action to-emerald-soft rounded-3xl blur-md opacity-80 animate-pulse" />
                    <div className="absolute bottom-[20px] right-[-10px] size-16 bg-cobalt-light rounded-full blur-md opacity-60" />
                    <Code className="w-20 h-20 text-white opacity-90" />
                  </div>
                </div>
              </div>
            </section>

            {/* Stats and Current Focus Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column - Stats */}
              <div className="lg:col-span-4 flex flex-col gap-6">
                {/* Stat Cards */}
                <div className="grid grid-cols-2 gap-4">
                  <StatCard label="Total Hours" value="128" unit="h" />
                  <StatCard label="Ranking" value="Top 5" unit="%" />
                </div>

                {/* Current Focus */}
                <section>
                  <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4 px-1">Current Focus</h2>
                  {currentMission && (
                    <div
                      className="glass-card rounded-2xl p-8 relative overflow-hidden cursor-pointer border-l-[6px] border-l-cobalt transition-all hover:shadow-lg group"
                      onClick={() => handleMissionClick(currentMission)}
                    >
                      <div className="flex flex-col gap-4">
                        <div className="flex justify-between items-start">
                          <span className="text-xs font-bold text-slate-400 tracking-widest">MODULE {String(currentMission.id).padStart(2, '0')}</span>
                          <span className="px-2 py-1 bg-emerald-50 text-emerald-600 border border-emerald-100 text-[10px] font-bold rounded uppercase tracking-wider">In Progress</span>
                        </div>
                        <h3 className="text-2xl font-light text-slate-800">{currentMission.title}</h3>
                        <div className="flex items-center gap-4 mt-2">
                          <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-action shadow-[0_0_10px_rgba(16,185,129,0.5)]" style={{ width: `${currentMission.progress}%` }} />
                          </div>
                          <span className="text-sm font-mono text-slate-500">{currentMission.progress}%</span>
                        </div>
                        <p className="text-slate-400 text-sm mt-1 font-light">Next: {currentMission.description?.slice(0, 40)}...</p>
                      </div>
                    </div>
                  )}
                </section>

                {/* Quick Action */}
                <section>
                  <div className="glass-card rounded-2xl p-6 flex items-center gap-4 group cursor-pointer transition-all hover:shadow-lg mb-3">
                    <div className="size-12 rounded-xl bg-cobalt-subtle flex items-center justify-center text-cobalt shrink-0 group-hover:bg-cobalt group-hover:text-white transition-colors">
                      <Code className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <h4 className="text-sm font-semibold text-slate-800">Clean Code Principles</h4>
                      <p className="text-xs text-slate-400">Readability & Maintenance</p>
                    </div>
                    <div className="ml-auto">
                      <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-cobalt group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                  <div className="glass-card rounded-2xl p-4">
                    <p className="text-xs uppercase tracking-wider text-slate-400 mb-3">New Tools</p>
                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={() => onNavigate?.('learning-plan')} className="px-3 py-2 rounded-lg bg-cobalt-subtle text-cobalt text-sm font-medium hover:bg-cobalt hover:text-white transition-colors">Learning Plan</button>
                      <button onClick={() => onNavigate?.('session-replay')} className="px-3 py-2 rounded-lg bg-cobalt-subtle text-cobalt text-sm font-medium hover:bg-cobalt hover:text-white transition-colors">Session Replay</button>
                      <button onClick={() => onNavigate?.('revision-lab')} className="px-3 py-2 rounded-lg bg-cobalt-subtle text-cobalt text-sm font-medium hover:bg-cobalt hover:text-white transition-colors">Revision Lab</button>
                      <button onClick={() => onNavigate?.('study-rooms')} className="px-3 py-2 rounded-lg bg-cobalt-subtle text-cobalt text-sm font-medium hover:bg-cobalt hover:text-white transition-colors">Study Rooms</button>
                    </div>
                  </div>
                </section>
              </div>

              {/* Right Column - Courses */}
              <div className="lg:col-span-8 flex flex-col gap-8">
                {/* Course Grid */}
                <section>
                  <div className="flex items-center justify-between mb-6 px-2">
                    <h2 className="text-xl font-light text-slate-800 tracking-tight">Available Courses</h2>
                    <a className="text-xs text-cobalt font-medium hover:text-cobalt-dark transition-colors uppercase tracking-widest flex items-center gap-1" href="#">
                      View All <ChevronRight className="w-3 h-3" />
                    </a>
                  </div>

                  {loading ? (
                    <div className="flex items-center justify-center h-64">
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-12 h-12 border-4 border-cobalt/30 border-t-cobalt rounded-full animate-spin" />
                        <p className="text-cobalt animate-pulse text-sm">Loading courses...</p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {missions.slice(0, 4).map((mission) => (
                        <CourseCard
                          key={mission._id || mission.id}
                          mission={mission}
                          onClick={() => handleMissionClick(mission)}
                        />
                      ))}
                    </div>
                  )}
                </section>

                {/* Recent Activity */}
                <section className="glass-card rounded-2xl p-8">
                  <h2 className="text-lg font-light text-slate-800 mb-6 border-b border-slate-100 pb-4 flex items-center justify-between">
                    Recent Activity
                    <History className="w-5 h-5 text-slate-300" />
                  </h2>
                  <div className="flex flex-col gap-2">
                    <ActivityItem
                      icon={<Code className="w-4 h-4" />}
                      title="Submitted Challenge: Binary Trees"
                      time="2 hours ago"
                      xp="+50 XP"
                    />
                    <ActivityItem
                      icon={<Award className="w-4 h-4" />}
                      title="Earned Badge: Fast Learner"
                      time="5 hours ago"
                    />
                  </div>
                </section>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </GameLayer>
  );
}

/**
 * StatCard Component - Cobalt & Ivory
 */
function StatCard({ label, value, unit }) {
  return (
    <div className="glass-card p-6 rounded-2xl flex flex-col gap-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <span className="text-xs text-cobalt-dark/60 font-bold uppercase tracking-widest">{label}</span>
      <span className="text-4xl font-light text-slate-800">
        {value}<span className="text-xl text-slate-400">{unit}</span>
      </span>
    </div>
  );
}

/**
 * CourseCard Component - Cobalt & Ivory
 */
function CourseCard({ mission, onClick }) {
  const isLocked = mission.status === 'locked';
  const isCompleted = mission.status === 'completed';
  const isInProgress = mission.status === 'in-progress';

  return (
    <div
      className={cn(
        "bg-white rounded-2xl p-5 border border-slate-100 transition-all duration-300 flex flex-col gap-4 group h-full",
        isLocked ? "opacity-60 cursor-not-allowed" : "hover:shadow-xl hover:shadow-cobalt-dark/5 hover:-translate-y-1 cursor-pointer"
      )}
      onClick={() => !isLocked && onClick?.()}
    >
      {/* Course Image */}
      <div className="w-full aspect-[16/9] rounded-xl bg-gradient-to-br from-cobalt/20 to-cobalt-light/10 relative overflow-hidden">
        {mission.image ? (
          <img
            src={mission.image}
            alt={mission.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Code className="w-12 h-12 text-cobalt/30" />
          </div>
        )}
        <div className="absolute top-3 right-3 px-2 py-1 bg-white/90 backdrop-blur rounded text-[10px] font-bold text-cobalt-dark uppercase tracking-wider shadow-sm">
          {isCompleted ? 'Completed' : isInProgress ? 'In Progress' : isLocked ? 'Locked' : 'Available'}
        </div>
        {isLocked && (
          <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center">
            <Lock className="w-8 h-8 text-white/80" />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 flex-1 pt-2">
        <h3 className="text-lg font-medium text-slate-800 leading-tight group-hover:text-cobalt transition-colors">{mission.title}</h3>
        <p className="text-slate-500 text-sm font-light line-clamp-2">{mission.description}</p>
      </div>

      <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
        <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
          <Clock className="w-3 h-3" /> {mission.duration}
        </span>
        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded border border-emerald-100">
          +{mission.xpReward} XP
        </span>
      </div>
    </div>
  );
}

/**
 * ActivityItem Component
 */
function ActivityItem({ icon, title, time, xp }) {
  return (
    <div className="flex items-center gap-5 p-3 rounded-xl hover:bg-cobalt-subtle/50 transition-colors cursor-pointer group border border-transparent hover:border-cobalt-subtle">
      <div className="size-10 rounded-full bg-slate-50 text-cobalt flex items-center justify-center border border-slate-100 group-hover:bg-white group-hover:shadow-sm transition-all">
        {icon}
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-medium text-slate-700 group-hover:text-cobalt-dark">{title}</span>
        <span className="text-xs text-slate-400">{time}</span>
      </div>
      {xp && (
        <div className="ml-auto text-emerald-600 text-xs font-bold font-mono bg-emerald-50 px-2 py-1 rounded border border-emerald-100">{xp}</div>
      )}
    </div>
  );
}
