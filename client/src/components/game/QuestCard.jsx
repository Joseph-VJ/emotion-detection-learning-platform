import React, { useRef, useState } from 'react';
import { Lock, CheckCircle, Play, Clock } from 'lucide-react';
import { cn, getRank } from '../../lib/utils';
import { motion, useMotionValue, useTransform } from 'framer-motion';

/**
 * QuestCard - Mission/Module card with rank badges
 * Used in the Student Dashboard
 * Now with 3D tilt effect on hover
 */
export function QuestCard({
  mission,
  onClick,
  className
}) {
  const { id, title, description, status, duration, xpReward, progress = 0 } = mission;

  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef(null);

  // 3D tilt effect values
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useTransform(mouseY, [-0.5, 0.5], [5, -5]);
  const rotateY = useTransform(mouseX, [-0.5, 0.5], [-5, 5]);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  const rank = getRank(Math.floor(xpReward / 100));

  const statusConfig = {
    locked: {
      icon: Lock,
      className: 'opacity-60 grayscale',
      badge: { text: 'LOCKED', className: 'bg-surface-2 text-text-muted' }
    },
    available: {
      icon: Play,
      className: 'hover:border-primary/50 hover:shadow-lg hover:shadow-primary/20',
      badge: { text: 'START', className: 'bg-primary text-white' }
    },
    'in-progress': {
      icon: Play,
      className: 'border-primary/50 shadow-lg shadow-primary/20',
      badge: { text: 'RESUME', className: 'bg-warning text-slate-900' }
    },
    completed: {
      icon: CheckCircle,
      className: 'border-success/50',
      badge: { text: 'COMPLETED', className: 'bg-success text-slate-900' }
    }
  };

  // Fallback to 'available' if status is undefined or not in config
  const config = statusConfig[status] || statusConfig.available;
  const StatusIcon = config.icon;

  const cardContent = (
    <>
      {/* Dynamic Background Gradient on Hover */}
      <div className={cn(
        "absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300 pointer-events-none",
        status === 'completed' ? 'bg-gradient-to-br from-success to-transparent' :
        status === 'in-progress' ? 'bg-gradient-to-br from-warning to-transparent' :
        'bg-gradient-to-br from-primary to-transparent'
      )} />

      {/* Header with Mission ID and Rank */}
      <div className="flex items-start justify-between mb-3 relative z-10">
        <div className="flex items-center gap-2">
          <span className="font-pixel text-lg text-primary group-hover:glow-text-primary transition-all">
            MISSION {String(id).padStart(2, '0')}
          </span>
          <span className={cn('font-pixel text-sm', rank.color)}>
            {rank.rank}-RANK
          </span>
        </div>
        <div className={cn('px-2 py-1 rounded text-xs font-medium shadow-sm', config.badge.className)}>
          {config.badge.text}
        </div>
      </div>

      {/* Title and Description */}
      <h3 className="text-lg font-bold text-text-primary mb-2 relative z-10 group-hover:text-primary transition-colors">
        {title}
      </h3>
      <p className="text-sm text-text-muted mb-4 line-clamp-2 relative z-10">
        {description}
      </p>

      {/* Progress Bar (for in-progress) */}
      {status === 'in-progress' && (
        <div className="mb-4 relative z-10">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-text-muted">Progress</span>
            <span className="font-pixel text-primary">{progress}%</span>
          </div>
          <div className="h-2 w-full bg-surface-1 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-warning to-yellow-300 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Footer: Duration and XP */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-200 relative z-10">
        <div className="flex items-center gap-1.5 text-sm text-text-muted">
          <Clock className="w-4 h-4" />
          <span>{duration}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-cobalt-light">+{xpReward} XP</span>
        </div>
      </div>

      {/* Icon indicator */}
      <div className="absolute top-1/2 right-4 -translate-y-1/2 opacity-5 scale-150 rotate-12 transition-transform duration-500 group-hover:rotate-0 group-hover:scale-125 group-hover:opacity-10 pointer-events-none">
        <StatusIcon className="w-24 h-24" />
      </div>
    </>
  );

  // For locked cards, use regular div without 3D effect
  if (status === 'locked') {
    return (
      <div
        className={cn(
          'glass-card p-5 relative overflow-hidden group',
          'cursor-not-allowed',
          config.className,
          className
        )}
      >
        {cardContent}
      </div>
    );
  }

  // For interactive cards, use motion div with 3D tilt
  return (
    <motion.div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={() => setIsHovered(true)}
      style={{
        rotateX: isHovered ? rotateX : 0,
        rotateY: isHovered ? rotateY : 0,
        transformStyle: 'preserve-3d'
      }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        'glass-card p-5 relative overflow-hidden group interactive tilt-card',
        config.className,
        className
      )}
    >
      {cardContent}
    </motion.div>
  );
}
