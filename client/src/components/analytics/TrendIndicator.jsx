import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * TrendIndicator - Shows trend direction with icon and color
 */
export function TrendIndicator({
  value,
  label,
  size = 'md',
  showIcon = true
}) {
  const isPositive = value > 0;
  const isNegative = value < 0;
  const isNeutral = value === 0;

  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  const TrendIcon = isPositive ? TrendingUp : isNegative ? TrendingDown : Minus;

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("flex items-center gap-1", sizeClasses[size])}
    >
      {showIcon && (
        <TrendIcon className={cn(
          iconSizes[size],
          isPositive ? "text-green-400" :
          isNegative ? "text-red-400" :
          "text-text-muted"
        )} />
      )}
      <span className={cn(
        "font-medium",
        isPositive ? "text-green-400" :
        isNegative ? "text-red-400" :
        "text-text-muted"
      )}>
        {isPositive && '+'}{value}%
      </span>
      {label && <span className="text-text-muted ml-1">{label}</span>}
    </motion.div>
  );
}

/**
 * Sparkline - Mini line chart for trends
 */
export function Sparkline({ data, width = 100, height = 30, color = 'primary' }) {
  const colorClasses = {
    primary: '#8b5cf6',
    green: '#22c55e',
    blue: '#3b82f6',
    orange: '#f97316',
    red: '#ef4444',
  };

  const strokeColor = colorClasses[color] || colorClasses.primary;

  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;

  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - ((value - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={width} height={height} className="overflow-visible">
      <polyline
        points={points}
        fill="none"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default TrendIndicator;
