import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * StatCard - Display a single metric with trend indicator
 */
export function StatCard({
  title,
  value,
  change,
  changeType = 'neutral', // 'positive', 'negative', 'neutral'
  icon: Icon,
  size = 'md',
  color = 'primary'
}) {
  const sizes = {
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
  };

  const colorClasses = {
    primary: 'from-primary to-cobalt-light',
    green: 'from-green-500 to-emerald-500',
    blue: 'from-blue-500 to-cyan-500',
    orange: 'from-orange-500 to-amber-500',
    red: 'from-red-500 to-rose-500',
    purple: 'from-cobalt to-cobalt-light',
  };

  const trendIcon = changeType === 'positive'
    ? <TrendingUp className="w-4 h-4 text-green-400" />
    : changeType === 'negative'
    ? <TrendingDown className="w-4 h-4 text-red-400" />
    : <Minus className="w-4 h-4 text-text-muted" />;

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      className={cn(
        "glass-panel rounded-xl border border-white/10 transition-all",
        sizes[size]
      )}
    >
      <div className="flex items-start justify-between">
        {/* Icon */}
        {Icon && (
          <div className={cn(
            "w-12 h-12 rounded-lg flex items-center justify-center",
            `bg-gradient-to-br ${colorClasses[color]}`
          )}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        )}

        {/* Trend */}
        {change !== undefined && (
          <div className="flex items-center gap-1 px-2 py-1 bg-surface-1/50 rounded-lg">
            {trendIcon}
            <span className={cn(
              "text-sm font-medium",
              changeType === 'positive' ? "text-green-400" :
              changeType === 'negative' ? "text-red-400" :
              "text-text-muted"
            )}>
              {typeof change === 'number' ? `${change > 0 ? '+' : ''}${change}%` : change}
            </span>
          </div>
        )}
      </div>

      {/* Value */}
      <div className="mt-4">
        <div className="text-2xl lg:text-3xl font-bold text-white">
          {value}
        </div>
        <div className="text-text-muted text-sm mt-1">{title}</div>
      </div>
    </motion.div>
  );
}

export default StatCard;
