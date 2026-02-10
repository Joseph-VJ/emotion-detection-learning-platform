import React from 'react';
import { Activity } from 'lucide-react';
import { cn, calculatePercentage } from '../../lib/utils';

/**
 * FocusBar - Health bar for "Focus" during video playback
 * Shows in the Classroom screen
 */
export function FocusBar({ 
  current, 
  max, 
  label = "FOCUS LEVEL",
  className 
}) {
  const percentage = calculatePercentage(current, max);
  
  // Color based on focus level
  const getColor = (pct) => {
    if (pct > 60) return 'bg-success';
    if (pct > 30) return 'bg-warning';
    return 'bg-danger';
  };

  const barColor = getColor(percentage);

  return (
    <div className={cn('w-full', className)}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-text-muted" />
          <span className="font-pixel text-sm text-text-muted tracking-wider">
            {label}
          </span>
        </div>
        <span className={cn('font-pixel text-lg', 
          percentage > 60 ? 'text-success' : 
          percentage > 30 ? 'text-warning' : 'text-danger'
        )}>
          {Math.round(percentage)}%
        </span>
      </div>
      
      <div className="h-3 bg-surface-2 rounded-full overflow-hidden border border-surface-2">
        <div 
          className={cn('h-full rounded-full transition-all duration-500', barColor)}
          style={{ width: `${percentage}%` }}
        />
      </div>
      
      {/* Segments for visual feedback */}
      <div className="flex justify-between mt-1 px-1">
        {[0, 25, 50, 75, 100].map((mark) => (
          <div 
            key={mark} 
            className="w-0.5 h-1 bg-surface-2"
          />
        ))}
      </div>
    </div>
  );
}
