import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

/**
 * OnlineIndicator - Show online status indicator
 */
export function OnlineIndicator({ isOnline, size = 'md', showPulse = false }) {
  const sizes = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4',
  };

  return (
    <div className={cn(
      "rounded-full border-2 border-surface-1",
      sizes[size],
      isOnline ? "bg-green-500" : "bg-text-muted"
    )}>
      {showPulse && isOnline && (
        <motion.div
          className="absolute inset-0 rounded-full bg-green-500"
          animate={{ scale: [1, 1.5, 1], opacity: [0.7, 0, 0.7] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}
    </div>
  );
}

/**
 * UserStatusBadge - Show user status with icon
 */
export function UserStatusBadge({ status, size = 'md' }) {
  const statusConfig = {
    online: { color: 'bg-green-500', label: 'Online', icon: '●' },
    idle: { color: 'bg-yellow-500', label: 'Idle', icon: '○' },
    dnd: { color: 'bg-red-500', label: 'Do Not Disturb', icon: '—' },
    offline: { color: 'bg-text-muted', label: 'Offline', icon: '○' },
    playing: { color: 'bg-primary', label: 'Playing', icon: '⚡' },
  };

  const config = statusConfig[status] || statusConfig.offline;

  const sizes = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-sm px-2.5 py-1 gap-1.5',
    lg: 'text-base px-3 py-1.5 gap-2',
  };

  return (
    <div className={cn(
      "inline-flex items-center rounded-full bg-surface-1 border border-white/10",
      sizes[size]
    )}>
      <span className={cn("w-2 h-2 rounded-full", config.color)} />
      <span className="text-text-muted">{config.label}</span>
    </div>
  );
}

/**
 * ActivityRing - Animated ring around avatar for active users
 */
export function ActivityRing({ children, active = false, color = 'primary' }) {
  const colors = {
    primary: 'border-primary',
    green: 'border-green-500',
    orange: 'border-orange-500',
    red: 'border-red-500',
  };

  return (
    <div className="relative">
      {active && (
        <motion.div
          className={cn(
            "absolute -inset-1 rounded-full border-2",
            colors[color]
          )}
          animate={{ scale: [1, 1.1, 1], opacity: [1, 0.5, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}
      {children}
    </div>
  );
}

export default OnlineIndicator;
