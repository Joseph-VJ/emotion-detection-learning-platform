import React, { useState, useEffect } from 'react';
import { ArrowLeft, Clock, BookOpen, Trophy, Lock, Play, CheckCircle, AlertCircle, Users, Star, ChevronRight } from 'lucide-react';
import { GameLayer } from '../components/game/GameLayer';
import { Sidebar } from '../components/layout/Sidebar';
import { ToastContainer } from '../components/game/Toast';
import { cn, calculatePercentage } from '../lib/utils';
import { missionsAPI } from '../api';

// Default images for courses
const defaultImages = [
  '/course_python_1770204412617.png',
  '/course_javascript_1770204431461.png',
  '/course_react_1770204449733.png',
  '/course_data_science_1770204466412.png'
];

const buildCourseChapter = (course) => {
  if (!course) return [];
  return [{
    id: `${course.id || course._id || 'course'}-chapter`,
    title: course.title || 'Course Module',
    duration: `${course.duration || 45} min`,
    xpReward: course.xpReward || 0,
    completed: course.status === 'completed',
    locked: course.status === 'locked',
    isCurrent: course.status !== 'completed',
  }];
};

/**
 * CourseDetail - Cobalt & Ivory Design
 */
export default function CourseDetail({ user, courseId, course: initialCourse, onNavigate, onLogout, onStartMission }) {
  const [course, setCourse] = useState(initialCourse || null);
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);
  const [activeNav, setActiveNav] = useState('catalog');

  useEffect(() => {
    if (!course && courseId) {
      fetchCourseDetails();
    } else if (course) {
      // Add default image if missing
      if (!course.previewImage) {
        const numericId = Number.parseInt(course.id, 10);
        const imageIndex = Number.isFinite(numericId) ? numericId % defaultImages.length : 0;
        setCourse({
          ...course,
          previewImage: defaultImages[imageIndex] || defaultImages[0]
        });
      }
      setChapters(buildCourseChapter(course));
      setLoading(false);
    }
  }, [course, courseId]);

  const fetchCourseDetails = async () => {
    try {
      setLoading(true);
      const response = await missionsAPI.getById(courseId);
      const mission = response?.data?.mission || response?.data?.data || response?.data;
      if (!mission) {
        throw new Error('Mission not found');
      }
      const numericId = Number.parseInt(courseId, 10);
      const imageIndex = Number.isFinite(numericId) ? numericId % defaultImages.length : 0;
      const courseData = {
        ...mission,
        previewImage: mission.previewImage || mission.thumbnail || defaultImages[imageIndex] || defaultImages[0]
      };
      setCourse(courseData);
      setChapters(buildCourseChapter(courseData));
    } catch (err) {
      console.error('Failed to fetch course details:', err);
      setCourse(null);
      setChapters([]);
    } finally {
      setLoading(false);
    }
  };

  const handleStart = () => {
    if (course.status === 'locked') return;

    const currentChapter = chapters.find(ch => ch.isCurrent) || chapters.find(ch => !ch.locked);

    const toast = {
      id: Date.now(),
      type: 'start',
      message: `Starting: ${course.title}`,
    };
    setToasts(prev => [...prev, toast]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== toast.id)), 3000);

    onStartMission?.(course, currentChapter);
    onNavigate?.('classroom', { mission: course, chapter: currentChapter });
  };

  const handleNav = (itemId) => {
    if (itemId === 'logout') {
      onLogout?.();
      return;
    }
    setActiveNav(itemId);
    if (itemId === 'catalog') {
      onNavigate?.('catalog');
    } else {
      onNavigate?.(itemId);
    }
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const difficultyConfig = {
    'Beginner': { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-100' },
    'Intermediate': { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-100' },
    'Advanced': { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-100' }
  };

  if (loading) {
    return (
      <GameLayer className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-cobalt/30 border-t-cobalt rounded-full animate-spin" />
          <p className="text-cobalt animate-pulse font-medium">Loading course...</p>
        </div>
      </GameLayer>
    );
  }

  if (!course && !loading) {
    return (
      <GameLayer className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white p-8 max-w-md text-center rounded-2xl border border-slate-100 shadow-lg">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Course Not Found</h2>
          <p className="text-slate-500 mb-6">The requested course could not be located.</p>
          <button
            onClick={() => onNavigate?.('catalog')}
            className="px-6 py-3 bg-cobalt hover:bg-cobalt-dark text-white rounded-xl font-semibold transition-colors"
          >
            Return to Catalog
          </button>
        </div>
      </GameLayer>
    );
  }

  const isLocked = course.status === 'locked';
  const progressPercentage = calculatePercentage(course.progress || 0, 100);
  const difficulty = difficultyConfig[course.difficulty] || difficultyConfig['Beginner'];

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
          <main className="flex-1 overflow-auto pb-24 lg:pb-8">
            {/* Hero Section */}
            <div className="relative h-72 lg:h-80 overflow-hidden">
              {course.previewImage ? (
                <img
                  src={course.previewImage}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-cobalt/20 via-slate-100 to-slate-50" />
              )}

              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-white via-white/80 to-transparent" />

              {/* Back Button */}
              <div className="absolute top-4 left-4 lg:top-6 lg:left-6 z-10">
                <button
                  onClick={() => onNavigate?.('catalog')}
                  className="p-2 lg:p-3 bg-white/90 backdrop-blur-sm border border-slate-200 rounded-xl hover:bg-white hover:border-cobalt/30 transition-all group shadow-sm"
                >
                  <ArrowLeft className="w-5 h-5 text-slate-600 group-hover:text-cobalt transition-colors" />
                </button>
              </div>

              {/* Course Title Overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-6 lg:p-8">
                <div className="max-w-4xl">
                  <div className="flex flex-wrap items-center gap-3 mb-3">
                    <span className={cn("px-3 py-1 rounded-lg text-xs font-semibold border", difficulty.bg, difficulty.text, difficulty.border)}>
                      {course.difficulty}
                    </span>
                    <span className="px-3 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                      {course.subject || 'Computer Science'}
                    </span>
                    {course.rating && (
                      <div className="flex items-center gap-1 text-amber-500">
                        <Star className="w-4 h-4 fill-amber-400" />
                        <span className="font-semibold">{course.rating}</span>
                      </div>
                    )}
                  </div>
                  <h1 className="text-3xl lg:text-4xl font-bold text-slate-800 mb-2">
                    {course.title}
                  </h1>
                  <p className="text-slate-500">
                    by {course.instructor || 'Expert Instructor'}
                  </p>
                </div>
              </div>
            </div>

            {/* Content Area */}
            <div className="p-6 lg:p-8 space-y-6 max-w-6xl mx-auto">
              {/* Quick Stats Bar */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-cobalt-subtle rounded-xl">
                      <BookOpen className="w-5 h-5 text-cobalt" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Missions</p>
                      <p className="text-lg font-bold text-slate-800">{course.totalMissions || 10}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-amber-50 rounded-xl">
                      <Clock className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Duration</p>
                      <p className="text-lg font-bold text-slate-800">{course.estimatedTime || course.duration || '5 hours'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-emerald-50 rounded-xl">
                      <Trophy className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Total XP</p>
                      <p className="text-lg font-bold text-slate-800">{course.totalXP || course.xpReward || 1000}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-slate-100 rounded-xl">
                      <Users className="w-5 h-5 text-slate-600" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Students</p>
                      <p className="text-lg font-bold text-slate-800">{course.students ? `${(course.students / 1000).toFixed(1)}k` : '5k+'}</p>
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                {course.status === 'in-progress' && (
                  <div className="mt-5 pt-5 border-t border-slate-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-slate-600">Progress</span>
                      <span className="text-sm font-bold text-cobalt">{course.progress || 0}%</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cobalt to-cobalt-light transition-all duration-500 rounded-full"
                        style={{ width: `${progressPercentage}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Locked State Warning */}
              {isLocked && (
                <div className="p-5 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-4">
                  <Lock className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-amber-800 mb-1">Prerequisites Required</h3>
                    <p className="text-sm text-amber-700">
                      Complete the following courses to unlock this mission:
                    </p>
                    <ul className="mt-2 space-y-1">
                      {course.prerequisites?.map((prereq, idx) => (
                        <li key={idx} className="text-sm text-amber-700 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                          {prereq}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Description & Objectives */}
              <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  {/* Description */}
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <h2 className="text-xl font-bold text-slate-800 mb-4">About This Course</h2>
                    <p className="text-slate-600 leading-relaxed">
                      {course.description || 'Learn the fundamentals and master practical skills through hands-on projects and exercises.'}
                    </p>
                  </div>

                  {/* Learning Objectives */}
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <h2 className="text-xl font-bold text-slate-800 mb-4">What You'll Learn</h2>
                    <ul className="space-y-3">
                      {(course.learningObjectives || [
                        'Master core concepts and fundamentals',
                        'Build practical, real-world projects',
                        'Learn industry best practices',
                        'Develop problem-solving skills'
                      ]).map((objective, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <div className="w-6 h-6 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                          </div>
                          <span className="text-slate-600">{objective}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Instructor */}
                  <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <h2 className="text-xl font-bold text-slate-800 mb-4">Your Instructor</h2>
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-cobalt to-cobalt-dark flex items-center justify-center flex-shrink-0">
                        <span className="text-2xl font-bold text-white">
                          {(course.instructor || 'E').charAt(0)}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800 mb-1">{course.instructor || 'Expert Instructor'}</h3>
                        <p className="text-sm text-slate-500 mb-2">{course.instructorBio || 'Industry expert with years of teaching experience.'}</p>
                        <p className="text-sm text-cobalt italic">
                          "This course is designed to take you from zero to hero. Each mission builds on the previous one!"
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Chapters List */}
                <div className="space-y-4">
                  <h2 className="text-xl font-bold text-slate-800 px-1">Course Content</h2>
                  <div className="space-y-3">
                    {chapters.map((chapter, idx) => (
                      <div
                        key={chapter.id}
                        className={cn(
                          "bg-white p-4 rounded-xl border transition-all",
                          chapter.locked
                            ? "border-slate-100 opacity-60"
                            : "border-slate-100 hover:border-cobalt/30 cursor-pointer hover:shadow-md",
                          chapter.isCurrent && "border-cobalt shadow-md shadow-cobalt/10"
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <div className={cn(
                            "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
                            chapter.completed
                              ? "bg-emerald-50 border border-emerald-100"
                              : chapter.locked
                                ? "bg-slate-50 border border-slate-200"
                                : chapter.isCurrent
                                  ? "bg-cobalt-subtle border border-cobalt/20"
                                  : "bg-slate-50 border border-slate-200"
                          )}>
                            {chapter.completed ? (
                              <CheckCircle className="w-4 h-4 text-emerald-600" />
                            ) : chapter.locked ? (
                              <Lock className="w-4 h-4 text-slate-400" />
                            ) : (
                              <span className="text-sm font-bold text-slate-600">{idx + 1}</span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className={cn(
                              "font-medium text-sm truncate",
                              chapter.completed ? "text-emerald-700" : chapter.locked ? "text-slate-400" : "text-slate-800"
                            )}>
                              {chapter.title}
                            </h4>
                            <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {chapter.duration}
                              </span>
                              <span className="flex items-center gap-1">
                                <Trophy className="w-3 h-3 text-amber-500" />
                                {chapter.xpReward} XP
                              </span>
                            </div>
                          </div>
                          {chapter.isCurrent && (
                            <span className="px-2 py-1 bg-cobalt-subtle border border-cobalt/20 rounded text-xs font-bold text-cobalt whitespace-nowrap">
                              CURRENT
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Start Button - Desktop */}
                  <button
                    onClick={handleStart}
                    disabled={isLocked}
                    className={cn(
                      "hidden lg:flex w-full py-4 rounded-xl font-bold text-white transition-all items-center justify-center gap-2",
                      isLocked
                        ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                        : "bg-gradient-to-r from-cobalt to-cobalt-dark hover:shadow-lg hover:shadow-cobalt/30 active:scale-[0.98]"
                    )}
                  >
                    {isLocked ? (
                      <>
                        <Lock className="w-5 h-5" />
                        Locked
                      </>
                    ) : course.status === 'in-progress' ? (
                      <>
                        <Play className="w-5 h-5" />
                        Continue Learning
                        <ChevronRight className="w-4 h-4" />
                      </>
                    ) : (
                      <>
                        <Play className="w-5 h-5" />
                        Start Course
                        <ChevronRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </main>

          {/* Sticky CTA Bar - Mobile */}
          <div className="lg:hidden fixed bottom-0 left-0 right-0 p-4 bg-white/95 backdrop-blur-md border-t border-slate-100 z-50">
            <button
              onClick={handleStart}
              disabled={isLocked}
              className={cn(
                "w-full py-4 rounded-xl font-bold text-white transition-all flex items-center justify-center gap-2",
                isLocked
                  ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-cobalt to-cobalt-dark active:scale-[0.98]"
              )}
            >
              {isLocked ? (
                <>
                  <Lock className="w-5 h-5" />
                  Locked
                </>
              ) : course.status === 'in-progress' ? (
                <>
                  <Play className="w-5 h-5" />
                  Continue Learning
                </>
              ) : (
                <>
                  <Play className="w-5 h-5" />
                  Start Course
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </GameLayer>
  );
}
