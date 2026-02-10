import React from 'react';
import { Zap, Flame, Gift, User, Bell, Search } from 'lucide-react';
import { cn, formatXP, calculatePercentage, getRank } from '../../lib/utils';
import { StreakFire } from './StreakFire';

/**
 * XPBar - Mini progress bar for XP display (Cobalt theme)
 */
export function XPBar({ current, total, className }) {
  const percentage = calculatePercentage(current, total);
  const rank = getRank(Math.floor(current / 1000));

  return (
    <div className={cn('flex items-center gap-4', className)}>
      <div className="flex items-center gap-2">
        <Zap className="w-4 h-4 text-cobalt fill-cobalt/20" />
        <div className="w-32">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-bold text-cobalt-dark/60 uppercase tracking-widest">XP</span>
            <span className="font-mono text-[10px] text-slate-500">
              {formatXP(current, total)}
            </span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cobalt to-cobalt-light relative transition-all duration-1000 ease-out"
              style={{ width: `${percentage}%` }}
            >
              <div className="absolute right-0 top-0 bottom-0 w-1 bg-white/50 shadow-[0_0_10px_rgba(0,71,171,0.5)]" />
            </div>
          </div>
        </div>
      </div>
      <span className={cn('text-sm font-bold text-cobalt-dark')}>
        {rank.rank}
      </span>
    </div>
  );
}

/**
 * StreakBadge - Fire icon + number display (Cobalt theme)
 */
export function StreakBadge({ streak, className }) {
  return (
    <div className={cn(
      'flex items-center gap-2 px-3 py-1.5 rounded-full border border-amber-200 bg-amber-50',
      className
    )}>
      <Flame className="w-4 h-4 text-amber-500 fill-amber-500/20" />
      <div>
        <span className="text-lg font-bold text-amber-600 leading-none block">{streak}</span>
      </div>
    </div>
  );
}

/**
 * StreakBadgeAnimated - Animated fire emoji display with pulsing effect
 */
export function StreakBadgeAnimated({ streak, size = 'md', showMessage = false, className }) {
  return (
    <StreakFire streak={streak} size={size} showMessage={showMessage} />
  );
}

/**
 * DailyClaimButton - Daily reward button (Cobalt theme)
 */
export function DailyClaimButton({ onClick, claimed = false, className }) {
  return (
    <button
      onClick={onClick}
      disabled={claimed}
      className={cn(
        'flex items-center gap-2 px-4 py-2 rounded-full font-semibold text-xs tracking-wide transition-all border',
        claimed
          ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
          : 'bg-emerald-action hover:bg-emerald-dark text-white border-emerald-action shadow-lg shadow-emerald-action/20 hover:-translate-y-0.5',
        className
      )}
    >
      <Gift className={cn("w-4 h-4", !claimed && "animate-bounce")} />
      <span>{claimed ? 'Claimed' : 'Daily Reward'}</span>
    </button>
  );
}

/**
 * UserAvatar - User profile display (Cobalt theme)
 */
export function UserAvatar({ user, className }) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="text-right hidden sm:block">
        <p className="text-sm font-semibold text-slate-800">{user?.name || 'Explorer'}</p>
        <p className="text-[10px] font-medium text-cobalt">Level {user?.level || 1}</p>
      </div>
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-action to-emerald-soft border-2 border-white shadow-md flex items-center justify-center text-white font-bold">
        {(user?.name || 'E')[0].toUpperCase()}
      </div>
    </div>
  );
}

/**
 * HUDStrip - Cobalt & Ivory Header
 * Matches Stitch template with search bar, notifications, and user profile
 */
export function HUDStrip({ user, onDailyClaim, className, pageTitle = "Dashboard" }) {
  const xp = user?.xp || 0;
  const level = user?.level || 1;
  const xpToNextLevel = user?.xpToNextLevel || (level * 1000);
  const streak = user?.streak || 0;
  const dailyClaimed = user?.dailyClaimed || false;

  return (
    <header className={cn(
      "sticky top-0 z-50 bg-ivory-canvas/80 backdrop-blur-md border-b border-slate-100",
      className
    )}>
      <div className="flex items-center justify-between px-6 lg:px-8 py-4">
        {/* Left: Breadcrumb */}
        <div className="flex items-center gap-3">
          <span className="text-slate-400 font-medium tracking-wide text-sm">Dashboard</span>
          <span className="text-slate-300 text-xs">›</span>
          <span className="text-cobalt-dark font-semibold tracking-wide text-sm">{pageTitle}</span>
        </div>

        {/* Right: Search, Stats, User */}
        <div className="flex items-center gap-4 lg:gap-6">
          {/* Search Bar */}
          <div className="hidden lg:flex items-center gap-3 px-4 py-2 rounded-full bg-white h-11 group focus-within:ring-2 ring-cobalt/20 transition-all border border-slate-200 shadow-sm">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              className="bg-transparent border-none text-sm text-slate-700 placeholder-slate-400 focus:ring-0 w-48 md:w-64 outline-none"
              placeholder="Search resources..."
              type="text"
            />
            <div className="flex items-center gap-1 opacity-50">
              <span className="px-1.5 py-0.5 rounded bg-slate-50 text-[10px] text-slate-400 font-mono border border-slate-100">⌘</span>
              <span className="px-1.5 py-0.5 rounded bg-slate-50 text-[10px] text-slate-400 font-mono border border-slate-100">K</span>
            </div>
          </div>

          {/* XP Bar */}
          <XPBar
            current={xp}
            total={xpToNextLevel}
            className="hidden md:flex"
          />

          {/* Streak */}
          <StreakBadge streak={streak} className="hidden sm:flex" />

          {/* Daily Claim */}
          <DailyClaimButton
            onClick={onDailyClaim}
            claimed={dailyClaimed}
            className="hidden sm:flex"
          />

          {/* Notifications */}
          <button className="size-11 rounded-full bg-white flex items-center justify-center text-cobalt-dark hover:bg-cobalt-subtle transition-colors relative border border-slate-200 shadow-sm">
            <Bell className="w-5 h-5" />
            <span className="absolute top-3 right-3.5 size-2 rounded-full bg-emerald-action border border-white" />
          </button>

          {/* User Avatar */}
          <UserAvatar user={user} />
        </div>
      </div>
    </header>
  );
}
