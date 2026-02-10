import React from 'react';
import {
  LayoutDashboard,
  Map,
  FileText,
  Settings,
  Shield,
  LogOut,
  BookOpen,
  User,
  Trophy,
  GraduationCap,
  Upload,
  FolderOpen,
  BarChart3,
  Award,
  Target,
  ShoppingBag,
  Users,
  Gamepad2,
  Activity
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { normalizeRole } from '../../utils/roles';

/**
 * Sidebar - Cobalt & Ivory Design
 * Matches Stitch template: rounded sidebar with gradient, icon-only nav with tooltips
 */
export function Sidebar({
  activeItem = 'dashboard',
  user = null,
  userRole = null,
  onNavigate,
  className
}) {
  const effectiveRole = normalizeRole(userRole || user?.role);

  const customerItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'catalog', label: 'Courses', icon: BookOpen },
    { id: 'missions', label: 'Quest Map', icon: Map },
    { id: 'achievements', label: 'Achievements', icon: Award },
    { id: 'challenges', label: 'Challenges', icon: Target },
    { id: 'shop', label: 'Rewards Shop', icon: ShoppingBag },
    { id: 'social', label: 'Social Hub', icon: Users },
    { id: 'journal', label: 'Journal', icon: BookOpen },
    { id: 'minigames', label: 'Mini Games', icon: Gamepad2 },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'emotions', label: 'Emotion Insights', icon: Activity },
    { id: 'learning-plan', label: 'Learning Plan', icon: FileText },
    { id: 'revision-lab', label: 'Revision Lab', icon: Trophy },
    { id: 'study-rooms', label: 'Study Rooms', icon: User },
    { id: 'certificates', label: 'Certificates', icon: Shield },
    { id: 'creator-application', label: 'Become Creator', icon: Upload },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
  ];

  const adminItems = [
    { id: 'admin-dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'admin-missions', label: 'Mission Builder', icon: FileText },
    { id: 'admin-users', label: 'Users', icon: Shield },
    { id: 'admin-creator-apps', label: 'Creator Apps', icon: User },
    { id: 'admin-review-queue', label: 'Review Queue', icon: FolderOpen },
    { id: 'admin-moderation', label: 'Moderation', icon: Shield },
    { id: 'admin-events', label: 'Events', icon: Map },
    { id: 'admin-reports', label: 'Reports', icon: BarChart3 },
  ];

  const creatorItems = [
    { id: 'creator-dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'creator-upload', label: 'Upload', icon: Upload },
    { id: 'creator-builder', label: 'Builder', icon: FileText },
    { id: 'creator-content', label: 'My Courses', icon: FolderOpen },
    { id: 'creator-submissions', label: 'Submissions', icon: Shield },
    { id: 'creator-feedback', label: 'Feedback', icon: BarChart3 },
    { id: 'creator-application-status', label: 'Application', icon: User },
    { id: 'creator-analytics', label: 'Analytics', icon: BarChart3 },
  ];

  const navItems = effectiveRole === 'admin' ? adminItems : effectiveRole === 'creator' ? creatorItems : customerItems;

  return (
    <aside className={cn(
      'hidden md:flex flex-col w-[90px] lg:w-[100px] h-[calc(100vh-2rem)] m-4 rounded-[24px] z-20 items-center py-6 gap-4 shrink-0 relative text-white overflow-hidden',
      'bg-gradient-to-b from-[#00308F] to-[#002D62] shadow-[4px_0_24px_rgba(0,45,98,0.15)]',
      className
    )}>
      {/* Logo */}
      <div className="flex flex-col items-center gap-2 mb-2 cursor-pointer group shrink-0">
        <div className="size-10 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-sm border border-white/20 group-hover:bg-emerald-action transition-all duration-300">
          <GraduationCap className="w-6 h-6 text-white" />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-4 w-full px-3 flex-1 items-center overflow-y-auto overflow-x-hidden py-2 sidebar-scroll">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeItem === item.id;

          return (
            <div key={item.id} className="relative group">
              <button
                onClick={() => onNavigate?.(item.id)}
                title={item.label}
                aria-label={item.label}
                className={cn(
                  'flex items-center justify-center size-12 rounded-xl cursor-pointer transition-all duration-300',
                  isActive
                    ? 'bg-white text-cobalt-dark shadow-lg'
                    : 'hover:bg-white/10 text-white/70 hover:text-white'
                )}
              >
                <Icon className="w-5 h-5" />
              </button>
            </div>
          );
        })}
      </nav>

      {/* Footer - Always visible account controls */}
      <div className="w-full px-4 pt-3 border-t border-white/10 flex flex-col gap-3 items-center shrink-0">
        {/* Profile */}
        <div className="relative group">
          <button
            onClick={() => onNavigate?.('profile')}
            title="Profile"
            aria-label="Profile"
            className={cn(
              'flex items-center justify-center size-12 rounded-xl cursor-pointer transition-all duration-300',
              activeItem === 'profile'
                ? 'bg-white text-cobalt-dark shadow-lg'
                : 'hover:bg-white/10 text-white/70 hover:text-white'
            )}
          >
            <User className="w-5 h-5" />
          </button>
        </div>

        {/* Settings */}
        <div className="relative group">
          <button
            onClick={() => onNavigate?.('settings')}
            title="Settings"
            aria-label="Settings"
            className="flex items-center justify-center size-12 rounded-xl hover:bg-white/10 text-white/70 hover:text-white cursor-pointer transition-all duration-300"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>

        {/* Logout */}
        <div className="relative group">
          <button
            onClick={() => onNavigate?.('logout')}
            title="Logout"
            aria-label="Logout"
            className="flex items-center justify-center size-12 rounded-xl hover:bg-red-500/20 text-white/70 hover:text-red-300 cursor-pointer transition-all duration-300"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
