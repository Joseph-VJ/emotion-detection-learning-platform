import React, { useState, useEffect } from 'react';
import { Search, Filter, Clock, Trophy, Lock, Star, BookOpen, ChevronDown, Users } from 'lucide-react';
import { GameLayer } from '../components/game/GameLayer';
import { Sidebar } from '../components/layout/Sidebar';
import { ToastContainer } from '../components/game/Toast';
import { cn } from '../lib/utils';
import { missionsAPI } from '../api';

const subjects = ['All Subjects', 'Computer Science', 'Data Science', 'Web Development', 'Mobile'];
const difficulties = ['All Levels', 'Beginner', 'Intermediate', 'Advanced'];
const sortOptions = ['Recommended', 'Newest', 'Popular', 'XP Reward', 'Duration'];

/**
 * CourseCatalog - Cobalt & Ivory Design
 */
export default function CourseCatalog({ user, onNavigate, onLogout, onCourseSelect }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [activeNav, setActiveNav] = useState('catalog');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('All Subjects');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All Levels');
  const [sortBy, setSortBy] = useState('Recommended');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await missionsAPI.getAll();
      // Add default images to courses from API
      const defaultImages = [
        '/course_python_1770204412617.png',
        '/course_javascript_1770204431461.png',
        '/course_react_1770204449733.png',
        '/course_data_science_1770204466412.png'
      ];
      const coursesWithImages = (response.data.missions || []).map((c, idx) => ({
        ...c,
        thumbnail: c.thumbnail || defaultImages[idx % defaultImages.length],
        subject: c.subject || 'Computer Science',
        difficulty: c.difficulty || 'Beginner',
        totalMissions: c.totalMissions || 10,
        estimatedTime: c.estimatedTime || c.duration || '5 hours',
        xpRange: c.xpRange || `${c.xpReward || 500}-${(c.xpReward || 500) + 500}`,
        status: c.status || 'available'
      }));
      setCourses(coursesWithImages);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch courses:', err);
      setError('Failed to load courses.');
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCourseClick = (course) => {
    if (course.status !== 'locked') {
      onCourseSelect?.(course);
      onNavigate?.('course-detail', { course });
    } else {
      const toast = {
        id: Date.now(),
        type: 'locked',
        message: `Complete prerequisites: ${course.prerequisites?.join(', ') || 'previous courses'}`,
      };
      setToasts(prev => [...prev, toast]);
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== toast.id)), 4000);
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

  // Filter and sort courses
  const filteredCourses = courses
    .filter(course => {
      const matchesSearch = (course.title?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
        (course.subject?.toLowerCase() || '').includes(searchQuery.toLowerCase());
      const matchesSubject = selectedSubject === 'All Subjects' || course.subject === selectedSubject;
      const matchesDifficulty = selectedDifficulty === 'All Levels' || course.difficulty === selectedDifficulty;
      return matchesSearch && matchesSubject && matchesDifficulty;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'Newest':
          return b.id - a.id;
        case 'Popular':
          return (b.students || 0) - (a.students || 0);
        case 'XP Reward':
          return parseInt(b.xpRange) - parseInt(a.xpRange);
        case 'Duration':
          return parseInt(a.estimatedTime) - parseInt(b.estimatedTime);
        default:
          return 0;
      }
    });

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
          <main className="flex-1 p-6 lg:p-8 overflow-auto">
            {/* Page Header */}
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-slate-800 mb-2">Course Catalog</h1>
                <p className="text-slate-500">Discover new learning paths and unlock your potential</p>
              </div>

              {/* Search Bar */}
              <div className="w-full lg:w-auto relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search courses..."
                  className="w-full lg:w-80 pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-cobalt focus:ring-2 focus:ring-cobalt/20 transition-all"
                />
              </div>
            </div>

            {/* Filters Bar */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 mb-8">
              <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
                {/* Filter Groups */}
                <div className="flex flex-wrap gap-3 items-center flex-1">
                  {/* Subject Filter */}
                  <div className="relative">
                    <button
                      onClick={() => setShowFilters(!showFilters)}
                      className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-600 hover:text-slate-800 hover:border-slate-300 transition-all min-w-[140px] justify-between"
                    >
                      <Filter className="w-4 h-4" />
                      <span className="text-sm font-medium">{selectedSubject}</span>
                      <ChevronDown className="w-4 h-4" />
                    </button>

                    {showFilters && (
                      <div className="absolute top-full left-0 mt-2 w-56 bg-white rounded-xl border border-slate-100 shadow-xl z-50 overflow-hidden">
                        <div className="p-2 space-y-1">
                          {subjects.map(subject => (
                            <button
                              key={subject}
                              onClick={() => {
                                setSelectedSubject(subject);
                                setShowFilters(false);
                              }}
                              className={cn(
                                "w-full text-left px-3 py-2 rounded-lg text-sm transition-all",
                                selectedSubject === subject
                                  ? "bg-cobalt-subtle text-cobalt font-medium"
                                  : "text-slate-600 hover:text-slate-800 hover:bg-slate-50"
                              )}
                            >
                              {subject}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Difficulty Chips */}
                  <div className="flex flex-wrap gap-2">
                    {difficulties.map(diff => {
                      const isActive = selectedDifficulty === diff;
                      const colorClass = {
                        'All Levels': 'border-slate-200',
                        'Beginner': 'border-emerald-200 bg-emerald-50 text-emerald-700',
                        'Intermediate': 'border-amber-200 bg-amber-50 text-amber-700',
                        'Advanced': 'border-red-200 bg-red-50 text-red-700'
                      }[diff];

                      return (
                        <button
                          key={diff}
                          onClick={() => setSelectedDifficulty(diff)}
                          className={cn(
                            "px-3 py-1.5 rounded-lg border text-sm font-medium transition-all",
                            isActive
                              ? colorClass
                              : "bg-slate-50 text-slate-500 border-slate-200 hover:border-slate-300"
                          )}
                        >
                          {diff}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sort */}
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="appearance-none pr-10 pl-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-600 hover:text-slate-800 hover:border-slate-300 transition-all text-sm cursor-pointer focus:outline-none focus:border-cobalt"
                  >
                    {sortOptions.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
              </div>
            </div>

            {error && (
              <div className="mb-6 rounded-xl border border-red-100 bg-red-50 px-4 py-3">
                <p className="text-sm font-medium text-red-600">{error}</p>
              </div>
            )}

            {/* Loading State */}
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-12 h-12 border-4 border-cobalt/30 border-t-cobalt rounded-full animate-spin" />
                  <p className="text-cobalt animate-pulse text-sm font-medium">Loading courses...</p>
                </div>
              </div>
            ) : filteredCourses.length === 0 ? (
              /* Empty State */
              <div className="bg-slate-50 p-12 rounded-2xl text-center border border-slate-100">
                <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-cobalt-subtle flex items-center justify-center">
                  <Search className="w-10 h-10 text-cobalt" />
                </div>
                <h3 className="text-xl font-semibold text-slate-800 mb-2">No Courses Found</h3>
                <p className="text-slate-500 mb-6 max-w-md mx-auto">
                  Try adjusting your filters or search terms to find available courses.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedSubject('All Subjects');
                    setSelectedDifficulty('All Levels');
                  }}
                  className="px-6 py-3 bg-cobalt hover:bg-cobalt-dark text-white rounded-xl font-semibold transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              /* Course Grid */
              <div className="grid gap-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                {filteredCourses.map((course) => (
                  <CourseCard
                    key={course.id || course._id}
                    course={course}
                    onClick={() => handleCourseClick(course)}
                  />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </GameLayer>
  );
}

/**
 * CourseCard Component - Cobalt & Ivory
 */
function CourseCard({ course, onClick }) {
  const statusConfig = {
    'in-progress': { bg: 'bg-cobalt', text: 'text-white', label: 'In Progress' },
    'available': { bg: 'bg-emerald-500', text: 'text-white', label: 'Available' },
    'locked': { bg: 'bg-slate-400', text: 'text-white', label: 'Locked' },
    'completed': { bg: 'bg-emerald-500', text: 'text-white', label: 'Completed' },
  };

  const difficultyConfig = {
    'Beginner': { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-100' },
    'Intermediate': { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-100' },
    'Advanced': { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-100' },
  };

  const status = statusConfig[course.status] || statusConfig['available'];
  const difficulty = difficultyConfig[course.difficulty] || difficultyConfig['Beginner'];

  return (
    <button
      onClick={onClick}
      disabled={course.status === 'locked'}
      className={cn(
        "group text-left w-full relative overflow-hidden rounded-2xl border border-slate-100 bg-white transition-all duration-300 shadow-sm",
        course.status === 'locked'
          ? "opacity-60 hover:opacity-80"
          : "hover:shadow-xl hover:-translate-y-1 cursor-pointer"
      )}
    >
      {/* Thumbnail */}
      <div className="relative aspect-video bg-slate-100 overflow-hidden">
        {course.thumbnail ? (
          <img
            src={course.thumbnail}
            alt={course.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-cobalt/10 to-cobalt-light/5 flex items-center justify-center">
            <BookOpen className="w-12 h-12 text-cobalt/30" />
          </div>
        )}

        {/* Status Badge */}
        <div className={cn(
          "absolute top-3 left-3 px-3 py-1 rounded-lg text-xs font-bold",
          status.bg, status.text
        )}>
          {status.label}
        </div>

        {/* Lock Overlay */}
        {course.status === 'locked' && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <Lock className="w-8 h-8 text-white/80" />
          </div>
        )}

        {/* Progress Bar */}
        {course.status === 'in-progress' && course.progress > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/50">
            <div
              className="h-full bg-cobalt"
              style={{ width: `${course.progress}%` }}
            />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-slate-800 truncate group-hover:text-cobalt transition-colors">
              {course.title}
            </h4>
            <p className="text-sm text-slate-500">{course.subject}</p>
          </div>
          {course.rating && (
            <div className="flex items-center gap-1 text-sm text-amber-500 flex-shrink-0">
              <Star className="w-4 h-4 fill-amber-400" />
              <span className="font-medium">{course.rating}</span>
            </div>
          )}
        </div>

        {/* Difficulty Badge */}
        <div className={cn(
          "inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold border",
          difficulty.bg, difficulty.text, difficulty.border
        )}>
          {course.difficulty}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 text-sm text-slate-500">
          <div className="flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" />
            <span>{course.totalMissions} missions</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            <span>{course.estimatedTime}</span>
          </div>
        </div>

        {/* XP Reward */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-bold text-amber-600">{course.xpRange} XP</span>
          </div>
          {course.students && (
            <div className="flex items-center gap-1.5 text-sm text-slate-400">
              <Users className="w-4 h-4" />
              <span>{(course.students / 1000).toFixed(1)}k</span>
            </div>
          )}
        </div>
      </div>
    </button>
  );
}
