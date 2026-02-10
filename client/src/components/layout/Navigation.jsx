import React from 'react';
import {
  Home, Map, Trophy, Target, ShoppingBag, Users,
  BookOpen, Gamepad2, BarChart3, Sparkles,
  Settings, HelpCircle, LogOut
} from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * Navigation - Student navigation menu
 */
export function Navigation({ onNavigate, onClose }) {
  const menuSections = [
    {
      title: 'Main',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: Home },
        { id: 'catalog', label: 'Courses', icon: BookOpen },
        { id: 'missions', label: 'Quest Map', icon: Map },
        { id: 'classroom', label: 'Classroom', icon: Sparkles },
      ]
    },
    {
      title: 'Gamification',
      items: [
        { id: 'achievements', label: 'Achievements', icon: Trophy },
        { id: 'challenges', label: 'Daily Challenges', icon: Target },
        { id: 'shop', label: 'Rewards Shop', icon: ShoppingBag },
        { id: 'minigames', label: 'Mini Games', icon: Gamepad2 },
      ]
    },
    {
      title: 'Social',
      items: [
        { id: 'social', label: 'Social Hub', icon: Users },
        { id: 'leaderboard', label: 'Leaderboard', icon: BarChart3 },
        { id: 'journal', label: 'Learning Journal', icon: BookOpen },
      ]
    },
    {
      title: 'Analytics',
      items: [
        { id: 'analytics', label: 'Personal Analytics', icon: BarChart3 },
        { id: 'emotions', label: 'Emotion Insights', icon: Sparkles },
        { id: 'profile', label: 'Profile', icon: Users },
      ]
    },
    {
      title: 'Settings',
      items: [
        { id: 'settings', label: 'Settings', icon: Settings },
        { id: 'help', label: 'Help & Support', icon: HelpCircle },
      ]
    },
  ];

  const handleNavClick = (itemId) => {
    onNavigate(itemId);
    onClose?.();
  };

  return (
    <nav className="flex flex-col h-full">
      {menuSections.map((section) => (
        <div key={section.title} className="mb-6">
          <h3 className="px-3 mb-2 text-xs font-semibold text-text-muted uppercase tracking-wider">
            {section.title}
          </h3>
          <div className="space-y-1">
            {section.items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all",
                    "text-text-muted hover:text-white hover:bg-white/5 interactive"
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {/* Logout */}
      <div className="mt-auto pt-6 border-t border-white/10">
        <button
          onClick={() => handleNavClick('logout')}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all",
            "text-red-400 hover:text-red-300 hover:bg-red-500/10 interactive"
          )}
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </nav>
  );
}

/**
 * AdminNavigation - Admin navigation menu
 */
export function AdminNavigation({ onNavigate, onClose }) {
  const menuSections = [
    {
      title: 'Dashboard',
      items: [
        { id: 'admin-dashboard', label: 'Overview', icon: Home },
        { id: 'admin-courses', label: 'Courses', icon: BookOpen },
        { id: 'admin-users', label: 'Users', icon: Users },
        { id: 'admin-missions', label: 'Mission Builder', icon: Map },
      ]
    },
    {
      title: 'Management',
      items: [
        { id: 'admin-reports', label: 'Analytics & Reports', icon: BarChart3 },
        { id: 'admin-media', label: 'Media Library', icon: Settings },
        { id: 'admin-settings', label: 'Settings', icon: Settings },
      ]
    },
  ];

  const handleNavClick = (itemId) => {
    onNavigate(itemId);
    onClose?.();
  };

  return (
    <nav className="flex flex-col h-full">
      <div className="px-3 mb-4 p-3 bg-primary/10 border border-primary/20 rounded-lg">
        <p className="text-xs text-text-muted">Admin Panel</p>
      </div>

      {menuSections.map((section) => (
        <div key={section.title} className="mb-6">
          <h3 className="px-3 mb-2 text-xs font-semibold text-text-muted uppercase tracking-wider">
            {section.title}
          </h3>
          <div className="space-y-1">
            {section.items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all",
                    "text-text-muted hover:text-white hover:bg-white/5 interactive"
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {/* Back to customer view */}
      <div className="mt-auto pt-6 border-t border-white/10">
        <button
          onClick={() => handleNavClick('dashboard')}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all",
            "text-text-muted hover:text-white hover:bg-white/5 interactive"
          )}
        >
          <Home className="w-5 h-5" />
          <span className="font-medium">Customer View</span>
        </button>
        <button
          onClick={() => handleNavClick('logout')}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all mt-1",
            "text-red-400 hover:text-red-300 hover:bg-red-500/10 interactive"
          )}
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </nav>
  );
}

/**
 * BottomNavigation - Mobile bottom navigation
 */
export function BottomNavigation({ currentScreen, onNavigate }) {
  const navItems = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'missions', label: 'Quests', icon: Map },
    { id: 'shop', label: 'Shop', icon: ShoppingBag },
    { id: 'social', label: 'Social', icon: Users },
    { id: 'profile', label: 'Profile', icon: Users },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-surface-1/95 backdrop-blur-sm border-t border-white/10 z-50 md:hidden">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentScreen === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cn(
                "flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg transition-all",
                isActive ? "text-primary" : "text-text-muted"
              )}
            >
              <Icon className={cn("w-5 h-5", isActive && "fill-current")} />
              <span className="text-xs">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

/**
 * QuickNav - Quick access navigation bar
 */
export function QuickNav({ currentScreen, onNavigate }) {
  const quickItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'catalog', label: 'Courses', icon: BookOpen },
    { id: 'missions', label: 'Quest Map', icon: Map },
    { id: 'challenges', label: 'Challenges', icon: Target },
    { id: 'shop', label: 'Shop', icon: ShoppingBag },
  ];

  return (
    <div className="flex items-center gap-1 overflow-x-auto pb-2 scrollbar-hide">
      {quickItems.map((item) => {
        const Icon = item.icon;
        const isActive = currentScreen === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-all",
              isActive
                ? "bg-primary text-white"
                : "bg-surface-1 text-text-muted hover:text-white hover:bg-white/10 interactive"
            )}
          >
            <Icon className="w-4 h-4" />
            <span className="text-sm font-medium">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default Navigation;
