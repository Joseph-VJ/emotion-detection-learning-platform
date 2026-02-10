import React from 'react';
import { cn } from '../../lib/utils';

/**
 * QuestMap - SVG visual metaphor connecting missions
 * Shows dotted connector lines between mission nodes
 */
export function QuestMap({ missions, className }) {
  // Calculate positions for nodes (simple grid layout)
  const cols = 3;
  const nodePositions = missions.map((_, index) => ({
    x: (index % cols) * 200 + 100,
    y: Math.floor(index / cols) * 150 + 75
  }));

  return (
    <div className={cn('absolute inset-0 pointer-events-none overflow-hidden', className)}>
      <svg 
        className="w-full h-full" 
        viewBox="0 0 800 600" 
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Connector Lines */}
        {nodePositions.map((pos, index) => {
          if (index === 0) return null;
          const prevPos = nodePositions[index - 1];
          const mission = missions[index];
          const prevMission = missions[index - 1];
          
          // Line color based on unlock status
          const isConnected = prevMission.status !== 'locked';
          const strokeColor = isConnected ? '#4f46e5' : '#242a3a';
          const strokeDasharray = isConnected ? '5,5' : '2,8';
          
          return (
            <line
              key={`line-${index}`}
              x1={prevPos.x}
              y1={prevPos.y}
              x2={pos.x}
              y2={pos.y}
              stroke={strokeColor}
              strokeWidth="2"
              strokeDasharray={strokeDasharray}
              opacity={isConnected ? 0.6 : 0.3}
            />
          );
        })}

        {/* Mission Nodes */}
        {missions.map((mission, index) => {
          const pos = nodePositions[index];
          const nodeClass = 
            mission.status === 'locked' ? 'quest-node-locked' :
            mission.status === 'completed' ? 'quest-node-completed' :
            'quest-node-available';
          
          return (
            <g key={`node-${mission.id}`}>
              <circle
                cx={pos.x}
                cy={pos.y}
                r="8"
                className={nodeClass}
                fill="currentColor"
              />
              {/* Node Label */}
              <text
                x={pos.x}
                y={pos.y + 25}
                textAnchor="middle"
                className="font-pixel text-xs fill-text-muted"
              >
                {String(mission.id).padStart(2, '0')}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
