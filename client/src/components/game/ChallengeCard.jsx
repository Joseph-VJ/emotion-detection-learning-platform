import React from 'react';
import { motion } from 'framer-motion';
import { Target, Clock, Award, CheckCircle2, Lock } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * ChallengeCard - Displays a daily/weekly challenge
 */
export function ChallengeCard({ challenge, onClick, size = 'md' }) {
  const isCompleted = challenge.completed;
  const isLocked = challenge.locked;
  const progress = challenge.current / challenge.target * 100;

  const sizes = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-5',
  };

  const rewardIcons = {
    coins: <Award className="w-4 h-4 text-amber-400" />,
    gems: <Award className="w-4 h-4 text-cobalt" />,
    xp: <Award className="w-4 h-4 text-primary" />,
  };

  return (
    <motion.div
      whileHover={!isLocked ? { scale: 1.02 } : {}}
      whileTap={!isLocked ? { scale: 0.98 } : {}}
      onClick={!isLocked ? onClick : undefined}
      className={cn(
        "glass-panel rounded-xl border transition-all",
        sizes[size],
        isCompleted ? "border-green-500/30 bg-green-500/5" :
        isLocked ? "border-white/5 opacity-60" :
        "border-white/10 hover:border-primary/50 interactive cursor-pointer"
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          {/* Icon */}
          <div className={cn(
            "w-12 h-12 rounded-lg flex items-center justify-center",
            isCompleted ? "bg-green-500/20" :
            isLocked ? "bg-surface-1" :
            "bg-primary/20"
          )}>
            {isCompleted ? (
              <CheckCircle2 className="w-6 h-6 text-green-400" />
            ) : isLocked ? (
              <Lock className="w-6 h-6 text-text-muted" />
            ) : (
              <Target className="w-6 h-6 text-primary" />
            )}
          </div>

          {/* Title & Type */}
          <div>
            <h3 className={cn(
              "font-semibold",
              isLocked ? "text-text-muted" : "text-white"
            )}>
              {challenge.title}
            </h3>
            <span className={cn(
              "text-xs px-2 py-0.5 rounded-full",
              challenge.type === 'daily' ? "bg-blue-500/20 text-blue-400" : "bg-cobalt-subtle text-cobalt"
            )}>
              {challenge.type === 'daily' ? 'Daily' : 'Weekly'}
            </span>
          </div>
        </div>

        {/* Reward */}
        <div className="flex items-center gap-1 text-sm">
          {rewardIcons[challenge.rewardType]}
          <span className="text-white font-medium">{challenge.reward}</span>
        </div>
      </div>

      {/* Description */}
      <p className="text-text-muted text-sm mb-3">
        {challenge.description}
      </p>

      {/* Progress */}
      {!isLocked && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-muted">Progress</span>
            <span className={cn(
              "font-medium",
              isCompleted ? "text-green-400" : "text-white"
            )}>
              {challenge.current}/{challenge.target}
            </span>
          </div>
          <div className="h-2 bg-surface-1 rounded-full overflow-hidden">
            <motion.div
              className={cn(
                "h-full rounded-full",
                isCompleted ? "bg-green-400" : "bg-gradient-to-r from-primary to-cobalt-light"
              )}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(progress, 100)}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
        </div>
      )}

      {/* Time Remaining */}
      {challenge.expiresAt && !isCompleted && !isLocked && (
        <div className="flex items-center gap-1 text-text-muted text-xs mt-3">
          <Clock className="w-3 h-3" />
          <span>Expires in {challenge.expiresAt}</span>
        </div>
      )}
    </motion.div>
  );
}

export default ChallengeCard;
