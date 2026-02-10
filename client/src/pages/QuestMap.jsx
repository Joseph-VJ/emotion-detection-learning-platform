import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lock, CheckCircle, ChevronLeft, Clock, TrendingUp } from 'lucide-react';
import { missionsAPI } from '../api';
import { cn } from '../lib/utils';
import { GameLayer } from '../components/game/GameLayer';
import { HUDStrip } from '../components/game/HUDStrip';
import { Sidebar } from '../components/layout/Sidebar';
import { useGame } from '../context/GameContext';
import { extractArray } from '../utils/apiResponse';

export function QuestMap({ user, onNavigate }) {
  const gameContext = useGame();
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeNav, setActiveNav] = useState('missions');

  // Use user from props or game context
  const currentUser = user || gameContext?.user;

  const handleNav = (itemId) => {
    if (itemId === 'logout') {
      return;
    }
    setActiveNav(itemId);
    onNavigate?.(itemId);
  };

  useEffect(() => {
    const fetchMissions = async () => {
      try {
        setLoading(true);
        const response = await missionsAPI.getAll();
        const missionsData = extractArray(response).sort((a, b) => (a.order || 0) - (b.order || 0));
        const completedMissions = currentUser?.missionsCompleted || [];
        let inProgressAssigned = false;

        const missionsWithStatus = missionsData.map((mission) => {
          const isCompleted = completedMissions.includes(mission.id);
          const prerequisites = mission.prerequisites || [];
          const prerequisitesMet = prerequisites.length === 0 ||
            prerequisites.every(req => completedMissions.includes(req));
          const isLocked = !prerequisitesMet && !isCompleted;

          let status = 'available';
          if (isCompleted) {
            status = 'completed';
          } else if (isLocked) {
            status = 'locked';
          } else if (!inProgressAssigned) {
            status = 'in-progress';
            inProgressAssigned = true;
          }

          return {
            ...mission,
            status,
            progress: status === 'completed'
              ? 100
              : status === 'in-progress'
                ? Math.max(5, Number(mission.progress || 25))
                : 0,
          };
        });

        setMissions(missionsWithStatus);
      } catch (error) {
        console.error('Failed to fetch missions:', error);
        setMissions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMissions();
  }, [currentUser?.id, currentUser?.missionsCompleted]);

  const calculateOverallProgress = () => {
    if (missions.length === 0) return { completed: 0, total: 0, percentage: 0 };
    const completed = missions.filter(m => m.status === 'completed').length;
    return {
      completed,
      total: missions.length,
      percentage: Math.round((completed / missions.length) * 100)
    };
  };

  const calculateCategoryProgress = (category) => {
    const categoryMissions = missions.filter((_, idx) => 
      category === 'technical' ? idx % 2 === 0 : idx % 2 !== 0
    );
    if (categoryMissions.length === 0) return 0;
    const completed = categoryMissions.filter(m => m.status === 'completed').length;
    return Math.round((completed / categoryMissions.length) * 100);
  };

  const getUpcomingMilestones = () => {
    const inProgress = missions.find(m => m.status === 'in-progress');
    const nextAvailable = missions.find(m => m.status === 'available');
    const milestones = [];
    const today = new Date();
    
    if (inProgress) {
      const date = new Date(today);
      date.setDate(date.getDate() + 3);
      milestones.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        title: `Complete ${inProgress.title}`
      });
    }
    
    if (nextAvailable) {
      const date = new Date(today);
      date.setDate(date.getDate() + 7);
      milestones.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        title: `Start ${nextAvailable.title}`
      });
    }
    
    const futureDate = new Date(today);
    futureDate.setDate(futureDate.getDate() + 14);
    milestones.push({
      date: futureDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      title: 'Complete 50% of Learning Path'
    });
    
    return milestones.slice(0, 3);
  };

  const handleMissionClick = (mission) => {
    if (mission.status === 'locked') return;
    onNavigate('classroom', { mission });
  };

  const overallProgress = calculateOverallProgress();
  const technicalSkills = calculateCategoryProgress('technical');
  const softSkills = calculateCategoryProgress('soft');
  const upcomingMilestones = getUpcomingMilestones();

  if (loading) {
    return (
      <GameLayer className="min-h-screen">
        <div className="flex min-h-screen">
          <Sidebar
            activeItem={activeNav}
            onNavigate={handleNav}
            userRole={user?.role}
            className="hidden lg:flex"
          />
          <div className="flex-1 flex items-center justify-center bg-background">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
              <p className="text-text-muted">Loading Learning Path...</p>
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
          className="hidden lg:flex"
        />

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* HUD Strip */}
          <HUDStrip
            user={currentUser}
            pageTitle="QUEST MAP"
          />

          {/* Page Content */}
          <main className="flex-1 p-4 lg:p-8 overflow-auto">
            <div className="max-w-6xl mx-auto">
              {/* Page Header */}
              <div className="mb-8">
                <h1 className="text-3xl font-bold text-text-primary mb-2">My Learning Path</h1>
                <p className="text-text-muted">Track your progress and upcoming milestones</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Learning Path */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">My Learning Path</h2>
              
              {/* Vertical Timeline */}
              <div className="relative">
                <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-gray-200" />
                
                {missions.map((mission, index) => (
                  <motion.div
                    key={mission.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="relative mb-6 last:mb-0"
                  >
                    <div className="flex items-start gap-6">
                      {/* Status Icon */}
                      <div className="relative z-10 flex-shrink-0">
                        {mission.status === 'completed' ? (
                          <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center">
                            <CheckCircle className="w-6 h-6 text-white" />
                          </div>
                        ) : mission.status === 'in-progress' ? (
                          <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center relative">
                            <div className="text-white text-sm font-bold">{mission.progress}%</div>
                          </div>
                        ) : (
                          <div className={cn(
                            "w-12 h-12 rounded-full flex items-center justify-center",
                            mission.status === 'locked' ? "bg-gray-200" : "bg-gray-100 border-2 border-gray-300"
                          )}>
                            <Lock className="w-5 h-5 text-gray-400" />
                          </div>
                        )}
                      </div>

                      {/* Module Card */}
                      <div
                        onClick={() => handleMissionClick(mission)}
                        className={cn(
                          "flex-1 bg-white rounded-lg border p-5 transition-all",
                          mission.status === 'locked' 
                            ? "border-gray-200 opacity-60 cursor-not-allowed" 
                            : "border-gray-200 hover:border-blue-500 hover:shadow-md cursor-pointer"
                        )}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className={cn(
                                "font-semibold text-base",
                                mission.status === 'locked' ? "text-gray-400" : "text-gray-900"
                              )}>
                                Module {index + 1}: {mission.title}
                              </h3>
                              {mission.status === 'completed' && (
                                <span className="px-2 py-0.5 bg-green-100 text-green-600 text-xs font-medium rounded">
                                  Completed
                                </span>
                              )}
                              {mission.status === 'in-progress' && (
                                <span className="px-2 py-0.5 bg-blue-100 text-blue-600 text-xs font-medium rounded">
                                  In Progress
                                </span>
                              )}
                              {mission.status === 'locked' && (
                                <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs font-medium rounded">
                                  Locked
                                </span>
                              )}
                            </div>
                            <p className={cn(
                              "text-sm mb-3",
                              mission.status === 'locked' ? "text-gray-400" : "text-gray-600"
                            )}>
                              {mission.description || `Learn about ${mission.title.toLowerCase()}`}
                            </p>
                            {mission.status === 'in-progress' && (
                              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-blue-500 rounded-full"
                                  style={{ width: `${mission.progress}%` }}
                                />
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-1 text-gray-500">
                            <Clock className="w-4 h-4" />
                            <span className="text-sm">
                              {mission.estimatedTime || `${mission.duration || 45} mins`}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-1 space-y-6">
            {/* Progress Overview */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Progress Overview</h3>
              
              <div className="space-y-6">
                {/* Technical Skills */}
                <div className="text-center">
                  <div className="relative inline-flex items-center justify-center mb-3">
                    <svg className="w-32 h-32 -rotate-90">
                      <circle cx="64" cy="64" r="56" fill="none" stroke="#e5e7eb" strokeWidth="8" />
                      <circle
                        cx="64" cy="64" r="56" fill="none" stroke="#4f46e5" strokeWidth="8"
                        strokeDasharray={`${(technicalSkills / 100) * 351.86} 351.86`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute text-3xl font-bold text-gray-900">{technicalSkills}%</span>
                  </div>
                  <p className="text-sm font-semibold text-gray-900">Technical Skills</p>
                </div>

                {/* Soft Skills */}
                <div className="text-center">
                  <div className="relative inline-flex items-center justify-center mb-3">
                    <svg className="w-32 h-32 -rotate-90">
                      <circle cx="64" cy="64" r="56" fill="none" stroke="#e5e7eb" strokeWidth="8" />
                      <circle
                        cx="64" cy="64" r="56" fill="none" stroke="#10b981" strokeWidth="8"
                        strokeDasharray={`${(softSkills / 100) * 351.86} 351.86`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className="absolute text-3xl font-bold text-gray-900">{softSkills}%</span>
                  </div>
                  <p className="text-sm font-semibold text-gray-900">Soft Skills</p>
                </div>
              </div>
            </div>

            {/* Upcoming Milestones */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Upcoming Milestones</h3>
              <div className="space-y-4">
                {upcomingMilestones.map((milestone, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="flex-shrink-0 w-14 text-center">
                      <div className="text-sm font-bold text-gray-900">{milestone.date.split(' ')[1]}</div>
                      <div className="text-xs text-gray-500">{milestone.date.split(' ')[0]}</div>
                    </div>
                    <p className="text-sm text-gray-900 font-medium pt-1">{milestone.title}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Overall Progress */}
            <div className="bg-gradient-to-br from-cobalt to-cobalt-light rounded-xl shadow-sm p-6 text-white">
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="w-6 h-6" />
                <h3 className="text-lg font-bold">Overall Progress</h3>
              </div>
              <div className="text-center mb-4">
                <div className="text-5xl font-bold mb-2">{overallProgress.percentage}%</div>
                <p className="text-white/80 text-sm">
                  {overallProgress.completed} of {overallProgress.total} modules completed
                </p>
              </div>
              <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-white rounded-full"
                  style={{ width: `${overallProgress.percentage}%` }}
                />
              </div>
            </div>
          </div>
        </div>
            </div>
          </main>
        </div>
      </div>
    </GameLayer>
  );
}

export default QuestMap;
