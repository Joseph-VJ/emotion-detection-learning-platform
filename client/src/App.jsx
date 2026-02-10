import React, { useState, useEffect } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboardV2';
import AdminMissionBuilder from './pages/AdminMissionBuilder';
import AdminUserDetail from './pages/AdminUserDetail';
import AdminReports from './pages/AdminReports';
import Classroom from './pages/Classroom';
import CourseCatalog from './pages/CourseCatalog';
import CourseDetail from './pages/CourseDetail';
import Profile from './pages/Profile';
import Leaderboard from './pages/Leaderboard';
import QuestMap from './pages/QuestMap';
import Achievements from './pages/Achievements';
import DailyChallenges from './pages/DailyChallenges';
import RewardsShop from './pages/RewardsShop';
import SocialHub from './pages/SocialHub';
import LearningJournal from './pages/LearningJournal';
import MiniGames from './pages/MiniGames';
import PersonalAnalytics from './pages/PersonalAnalytics';
import EmotionInsights from './pages/EmotionInsights';
import Settings from './pages/Settings';
import LearningPlan from './pages/LearningPlan';
import SessionReplay from './pages/SessionReplay';
import RevisionLab from './pages/RevisionLab';
import StudyRooms from './pages/StudyRooms';
import Certificates from './pages/Certificates';
import CreatorDashboard from './pages/CreatorDashboard';
import CreatorCourseUpload from './pages/CreatorCourseUpload';
import CreatorContent from './pages/CreatorContent';
import CreatorAnalytics from './pages/CreatorAnalytics';
import CreatorApplication from './pages/CreatorApplication';
import CreatorApplicationStatus from './pages/CreatorApplicationStatus';
import CreatorBuilder from './pages/CreatorBuilder';
import CreatorSubmissions from './pages/CreatorSubmissions';
import CreatorFeedback from './pages/CreatorFeedback';
import AdminUsers from './pages/AdminUsers';
import AdminCreatorApplications from './pages/AdminCreatorApplications';
import AdminReviewQueue from './pages/AdminReviewQueue';
import AdminModeration from './pages/AdminModeration';
import AdminEventsManager from './pages/AdminEventsManager';
import { LevelUpModal } from './components/game/LevelUpModal';
import { AchievementModal } from './components/game/AchievementModal';
import { StreakModal } from './components/game/StreakModal';
import { canAccessScreen, getHomeScreenForRole, normalizeRole } from './utils/roles';
import { missionAPI } from './api';
import './index.css';

/**
 * AppContent - Inner component that uses game context
 */
function AppContent({
  currentScreen,
  user,
  activeMission,
  activeCourse,
  screenParams,
  handleNavigate,
  handleLogout,
  handleMissionComplete,
  handleLogin,
  handleUserUpdate
}) {
  console.log('🔍 AppContent rendering:', { currentScreen, hasUser: !!user });
  
  const {
    showLevelUp,
    setShowLevelUp,
    levelUpData,
    showAchievement,
    setShowAchievement,
    achievementData,
    showStreakModal,
    setShowStreakModal,
    user: gameUser,
    login
  } = useGame();

  console.log('🔍 Game context loaded:', { hasGameUser: !!gameUser });

  // Keep game context in sync with app-level user state.
  useEffect(() => {
    if (user) {
      login(user);
      return;
    }
    if (!user && gameUser) {
      login(null);
    }
  }, [user, gameUser, login]);

  // Render current screen
  const renderScreen = () => {
    console.log('🔍 Rendering screen:', currentScreen);
    try {
      switch (currentScreen) {
        case 'login':
          return <Login onLogin={handleLogin} />;

        case 'dashboard':
          return (
            <Dashboard
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'admin-dashboard':
          return (
            <AdminDashboard
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'catalog':
          return (
            <CourseCatalog
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
              onCourseSelect={(course) => handleNavigate('course-detail', { course })}
            />
          );

        case 'course-detail':
          return (
            <CourseDetail
              user={user}
              course={activeCourse}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
              onStartMission={(course) => handleNavigate('classroom', { mission: course })}
            />
          );

        case 'classroom':
          return (
            <Classroom
              user={user}
              mission={activeMission}
              onBack={() => handleNavigate('dashboard')}
              onComplete={handleMissionComplete}
              onLogout={handleLogout}
            />
          );

        case 'profile':
          return (
            <Profile
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
              onUserUpdate={handleUserUpdate}
            />
          );

        case 'leaderboard':
          return (
            <Leaderboard
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'missions':
          return (
            <QuestMap
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'achievements':
          return (
            <Achievements
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'challenges':
          return (
            <DailyChallenges
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'shop':
          return (
            <RewardsShop
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'social':
          return (
            <SocialHub
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'journal':
          return (
            <LearningJournal
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'minigames':
          return (
            <MiniGames
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'analytics':
          return (
            <PersonalAnalytics
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'emotions':
          return (
            <EmotionInsights
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'settings':
          return (
            <Settings
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
              onUserUpdate={handleUserUpdate}
            />
          );

        case 'learning-plan':
          return (
            <LearningPlan
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'session-replay':
          return (
            <SessionReplay
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'revision-lab':
          return (
            <RevisionLab
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'study-rooms':
          return (
            <StudyRooms
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'certificates':
          return (
            <Certificates
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'admin-missions':
          return (
            <AdminMissionBuilder
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'admin-user-detail':
          return (
            <AdminUserDetail
              user={user}
              userId={screenParams?.userId}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'admin-users':
          return (
            <AdminUsers
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'admin-reports':
          return (
            <AdminReports
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'admin-creator-apps':
          return (
            <AdminCreatorApplications
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'admin-review-queue':
          return (
            <AdminReviewQueue
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'admin-moderation':
          return (
            <AdminModeration
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'admin-events':
          return (
            <AdminEventsManager
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'creator-dashboard':
          return (
            <CreatorDashboard
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'creator-upload':
          return (
            <CreatorCourseUpload
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'creator-content':
          return (
            <CreatorContent
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'creator-analytics':
          return (
            <CreatorAnalytics
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'creator-application':
          return (
            <CreatorApplication
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'creator-application-status':
          return (
            <CreatorApplicationStatus
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'creator-builder':
          return (
            <CreatorBuilder
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'creator-submissions':
          return (
            <CreatorSubmissions
              user={user}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        case 'creator-feedback':
          return (
            <CreatorFeedback
              user={user}
              submissionId={screenParams?.submissionId}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );

        default:
          return <Login onLogin={handleLogin} />;
      }
    } catch (error) {
      console.error('Error rendering screen:', error);
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center text-text-primary">
            <h1 className="text-2xl font-bold mb-4">Oops! Something went wrong</h1>
            <p className="text-text-muted mb-4">{error.message}</p>
            <button 
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-primary hover:bg-primary-hover rounded-lg transition-colors"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
  };

  return (
    <>
      {renderScreen()}

      {/* Level Up Modal */}
      <LevelUpModal
        show={showLevelUp}
        onClose={() => setShowLevelUp(false)}
        newLevel={levelUpData.level}
        xpGained={levelUpData.xpGained}
        rank={levelUpData.rank}
      />

      {/* Achievement Modal */}
      <AchievementModal
        show={showAchievement}
        onClose={() => setShowAchievement(false)}
        achievement={achievementData}
      />

      {/* Streak Warning Modal */}
      <StreakModal
        show={showStreakModal}
        onClose={() => setShowStreakModal(false)}
        streak={user?.streak || 0}
        freezeAvailable={true}
        onActivateFreeze={() => {
          // Handle streak freeze activation
          console.log('Streak freeze activated');
        }}
      />
    </>
  );
}

/**
 * App - Main Application Component
 * Handles routing between Login, Dashboard, Classroom, Catalog, Profile, and Leaderboard screens
 */
function App() {
  const getInitialSession = () => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (!token || !savedUser) {
      return { user: null, currentScreen: 'login' };
    }

    try {
      const parsedUser = JSON.parse(savedUser);
      const normalizedUser = { ...parsedUser, role: normalizeRole(parsedUser.role) };

      // Keep persisted session aligned with the normalized role model.
      localStorage.setItem('user', JSON.stringify(normalizedUser));

      return {
        user: normalizedUser,
        currentScreen: getHomeScreenForRole(normalizedUser.role),
      };
    } catch (error) {
      console.error('Failed to parse saved user:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return { user: null, currentScreen: 'login' };
    }
  };

  const [initialSession] = useState(() => getInitialSession());
  const [currentScreen, setCurrentScreen] = useState(initialSession.currentScreen);
  const [user, setUser] = useState(initialSession.user);
  const [activeMission, setActiveMission] = useState(null);
  const [activeCourse, setActiveCourse] = useState(null);
  const [screenParams, setScreenParams] = useState({});
  const [loading] = useState(false);

  const handleLogout = () => {
    setUser(null);
    setActiveMission(null);
    setScreenParams({});
    setCurrentScreen('login');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const handleLogin = (userData) => {
    const normalizedUser = { ...userData, role: normalizeRole(userData?.role) };
    setUser(normalizedUser);
    setScreenParams({});
    setCurrentScreen(getHomeScreenForRole(normalizedUser.role));
  };

  const handleUserUpdate = (nextUser) => {
    if (!nextUser) return;
    setUser((prevUser) => {
      const mergedUser = {
        ...prevUser,
        ...nextUser,
        role: normalizeRole(nextUser.role || prevUser?.role),
      };
      localStorage.setItem('user', JSON.stringify(mergedUser));
      return mergedUser;
    });
  };

  const handleNavigate = (screen, params = {}) => {
    const currentRole = normalizeRole(user?.role);

    if (!canAccessScreen(currentRole, screen)) {
      console.warn(`Blocked unauthorized navigation to "${screen}" for role "${currentRole}"`);
      setScreenParams({});
      setCurrentScreen(getHomeScreenForRole(currentRole));
      return;
    }

    if (screen === 'classroom' && params.mission) {
      setActiveMission(params.mission);
      setScreenParams(params);
      setCurrentScreen('classroom');
    } else if (screen === 'dashboard') {
      setActiveMission(null);
      setActiveCourse(null);
      setScreenParams({});
      setCurrentScreen('dashboard');
    } else if (screen === 'course-detail' && params.course) {
      setActiveCourse(params.course);
      setScreenParams(params);
      setCurrentScreen('course-detail');
    } else if (screen === 'catalog') {
      setActiveCourse(null);
      setScreenParams({});
      setCurrentScreen('catalog');
    } else if (screen === 'logout') {
      handleLogout();
    } else {
      setScreenParams(params || {});
      setCurrentScreen(screen);
    }
  };

  const handleMissionComplete = async (mission) => {
    console.log('Mission completed:', mission);

    try {
      const missionId = mission?.id || mission?._id;
      if (missionId) {
        const response = await missionAPI.complete(missionId);
        const updatedUser = response?.data?.user;
        if (updatedUser) {
          handleUserUpdate(updatedUser);
        }
      }
    } catch (error) {
      console.error('Failed to persist mission completion:', error);
    } finally {
      setCurrentScreen('dashboard');
      setActiveMission(null);
    }
  };

  // Debug: Log state changes
  console.log('🔍 App State:', { currentScreen, loading, hasUser: !!user });

  return (
    <GameProvider>
      {loading ? (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
            <p className="text-text-muted">Loading EduQuest...</p>
          </div>
        </div>
      ) : (
        <AppContent
          currentScreen={currentScreen}
          user={user}
          activeMission={activeMission}
          activeCourse={activeCourse}
          screenParams={screenParams}
          handleNavigate={handleNavigate}
          handleLogout={handleLogout}
          handleMissionComplete={handleMissionComplete}
          handleLogin={handleLogin}
          handleUserUpdate={handleUserUpdate}
        />
      )}
    </GameProvider>
  );
}

console.log('✅ App.jsx loaded successfully');

export default App;
