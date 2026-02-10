import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

/**
 * LineChart - Simple SVG line chart
 */
export function LineChart({
  data = [],
  labels = [],
  color = 'primary',
  height = 200,
  showDots = true,
  showGrid = true,
  fillArea = false
}) {
  const colorClasses = {
    primary: '#8b5cf6',
    green: '#22c55e',
    blue: '#3b82f6',
    orange: '#f97316',
    red: '#ef4444',
  };

  const strokeColor = colorClasses[color] || colorClasses.primary;

  const { points, areaPath, gridLines } = useMemo(() => {
    if (!data.length) return { points: '', areaPath: '', gridLines: [] };

    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;
    const padding = 20;

    const width = 100;
    const height = 100;

    const points = data.map((value, index) => {
      const x = padding + (index / (data.length - 1)) * (width - 2 * padding);
      const y = padding + (1 - (value - min) / range) * (height - 2 * padding);
      return { x, y, value };
    });

    const pathD = points.map((p, i) =>
      `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`
    ).join(' ');

    const areaD = fillArea
      ? `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${padding} ${height - padding} Z`
      : '';

    const gridLines = showGrid ? [0, 25, 50, 75, 100].map(y => ({
      y1: y,
      y2: y,
      label: Math.round(max - (y / 100) * range)
    })) : [];

    return { points, pathD, areaD, gridLines };
  }, [data, showGrid, fillArea]);

  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-full text-text-muted">
        No data available
      </div>
    );
  }

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={cn("w-full overflow-visible", fillArea && "overflow-hidden")}
      style={{ height }}
    >
      {/* Grid lines */}
      {gridLines.map((line, i) => (
        <g key={i}>
          <line
            x1="0"
            y1={line.y1}
            x2="100"
            y2={line.y2}
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="0.5"
          />
          <text
            x="98"
            y={line.y1 - 2}
            fill="rgba(255,255,255,0.5)"
            fontSize="4"
            textAnchor="end"
          >
            {line.label}
          </text>
        </g>
      ))}

      {/* Area fill */}
      {fillArea && areaPath && (
        <motion.path
          d={areaPath}
          fill={strokeColor}
          fillOpacity="0.1"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
        />
      )}

      {/* Line */}
      <motion.path
        d={points.pathD}
        fill="none"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.8, ease: 'easeInOut' }}
      />

      {/* Dots */}
      {showDots && points.points.map((point, i) => (
        <g key={i}>
          <circle
            cx={point.x}
            cy={point.y}
            r="1.5"
            fill={strokeColor}
            className="interactive hover:r-2 transition-all"
          />
          {/* Tooltip on hover could be added here */}
        </g>
      ))}

      {/* X-axis labels */}
      {labels.map((label, i) => (
        <text
          key={i}
          x={(i / (labels.length - 1)) * 80 + 10}
          y="98"
          fill="rgba(255,255,255,0.5)"
          fontSize="4"
          textAnchor="middle"
        >
          {label}
        </text>
      ))}
    </svg>
  );
}

export default LineChart;
