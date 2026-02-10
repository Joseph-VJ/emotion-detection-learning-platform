import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

/**
 * ProgressRing - Circular progress indicator
 */
export function ProgressRing({
  value = 0,
  max = 100,
  size = 120,
  strokeWidth = 8,
  color = 'primary',
  showLabel = true,
  label,
  subtitle,
  animated = true
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(Math.max(value / max, 0), 1);
  const offset = circumference - (progress * circumference);

  const colorClasses = {
    primary: 'text-primary',
    green: 'text-green-400',
    blue: 'text-primary',
    orange: 'text-orange-400',
    red: 'text-red-400',
    purple: 'text-cobalt',
    yellow: 'text-yellow-400',
  };

  const strokeColor = colorClasses[color] || colorClasses.primary;

  const svgRef = useRef(null);

  useEffect(() => {
    if (animated && svgRef.current) {
      svgRef.current.style.transition = 'stroke-dashoffset 0.5s ease-out';
    }
  }, [progress, animated]);

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          ref={svgRef}
          width={size}
          height={size}
          className="transform -rotate-90"
        >
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="none"
            className="text-slate-200"
          />

          {/* Progress circle */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className={strokeColor}
            initial={animated ? { strokeDashoffset: circumference } : {}}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </svg>

        {/* Center content */}
        {showLabel && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={cn(
              "font-bold text-text-primary",
              size >= 100 ? "text-2xl" : "text-lg"
            )}>
              {Math.round(progress * 100)}%
            </span>
            {label && (
              <span className="text-xs text-text-muted">{label}</span>
            )}
          </div>
        )}
      </div>

      {/* Subtitle */}
      {subtitle && (
        <div className="text-text-muted text-sm mt-2">{subtitle}</div>
      )}
    </div>
  );
}

/**
 * CircularProgress - Alternative name for same component
 */
export function CircularProgress(props) {
  return <ProgressRing {...props} />;
}

export default ProgressRing;
