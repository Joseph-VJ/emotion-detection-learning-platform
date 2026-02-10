import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

/**
 * PieChart - Simple SVG pie/donut chart
 */
export function PieChart({
  data = [], // [{ label, value, color }]
  size = 200,
  donut = false,
  innerRadius = 0.6,
  showLabels = true,
  showLegend = true
}) {
  const total = useMemo(() => data.reduce((sum, item) => sum + item.value, 0), [data]);

  const defaultColors = [
    '#8b5cf6', '#3b82f6', '#22c55e', '#f97316',
    '#ef4444', '#ec4899', '#06b6d4', '#eab308'
  ];

  const slices = useMemo(() => {
    let currentAngle = -90;

    return data.map((item, index) => {
      const percentage = item.value / total;
      const angle = percentage * 360;
      const startAngle = currentAngle;
      const endAngle = currentAngle + angle;

      currentAngle = endAngle;

      // Convert to radians
      const startRad = (startAngle * Math.PI) / 180;
      const endRad = (endAngle * Math.PI) / 180;

      // Calculate coordinates
      const r = 50;
      const x1 = 50 + r * Math.cos(startRad);
      const y1 = 50 + r * Math.sin(startRad);
      const x2 = 50 + r * Math.cos(endRad);
      const y2 = 50 + r * Math.sin(endRad);

      // Large arc flag
      const largeArc = angle > 180 ? 1 : 0;

      // Path data
      const outerPath = `M 50 50 L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;

      let donutPath = '';
      if (donut) {
        const innerR = r * innerRadius;
        const x3 = 50 + innerR * Math.cos(endRad);
        const y3 = 50 + innerR * Math.sin(endRad);
        const x4 = 50 + innerR * Math.cos(startRad);
        const y4 = 50 + innerR * Math.sin(startRad);

        donutPath = `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerR} ${innerR} 0 ${largeArc} 0 ${x4} ${y4} Z`;
      }

      // Label position
      const midAngle = (startAngle + angle / 2) * Math.PI / 180;
      const labelR = donut ? 50 : 35;
      const labelX = 50 + labelR * Math.cos(midAngle);
      const labelY = 50 + labelR * Math.sin(midAngle);

      return {
        ...item,
        color: item.color || defaultColors[index % defaultColors.length],
        path: donut ? donutPath : outerPath,
        percentage,
        labelX,
        labelY
      };
    });
  }, [data, total, donut, innerRadius]);

  if (!data.length || total === 0) {
    return (
      <div className="flex items-center justify-center text-text-muted" style={{ width: size, height: size }}>
        No data
      </div>
    );
  }

  return (
    <div className="flex items-center gap-6">
      {/* Chart */}
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        className="overflow-visible"
      >
        {slices.map((slice, index) => (
          <g key={index}>
            <motion.path
              d={slice.path}
              fill={slice.color}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: index * 0.1, duration: 0.3 }}
              className="interactive hover:opacity-80 transition-opacity"
              style={{ transformOrigin: 'center' }}
            />

            {/* Labels */}
            {showLabels && slice.percentage > 0.05 && (
              <text
                x={slice.labelX}
                y={slice.labelY}
                fill="white"
                fontSize="6"
                textAnchor="middle"
                dominantBaseline="middle"
                className="pointer-events-none"
              >
                {Math.round(slice.percentage * 100)}%
              </text>
            )}
          </g>
        ))}

        {/* Center text for donut */}
        {donut && (
          <text
            x="50"
            y="50"
            fill="white"
            fontSize="10"
            textAnchor="middle"
            dominantBaseline="middle"
            className="pointer-events-none"
          >
            {total}
          </text>
        )}
      </svg>

      {/* Legend */}
      {showLegend && (
        <div className="space-y-2">
          {slices.map((slice, index) => (
            <div key={index} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded"
                style={{ backgroundColor: slice.color }}
              />
              <span className="text-white text-sm">{slice.label}</span>
              <span className="text-text-muted text-sm">
                ({slice.value})
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default PieChart;
