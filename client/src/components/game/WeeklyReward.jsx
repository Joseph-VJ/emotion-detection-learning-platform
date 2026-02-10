import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, Lock, CheckCircle, Calendar } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * WeeklyReward - Daily login streak rewards
 */
export function WeeklyReward({ streak, onClaim, claimedDays = [] }) {
  const [isAnimating, setIsAnimating] = useState(false);

  const days = [
    { day: 1, reward: { type: 'coins', amount: 50, bonus: null } },
    { day: 2, reward: { type: 'coins', amount: 100, bonus: null } },
    { day: 3, reward: { type: 'coins', amount: 150, bonus: null } },
    { day: 4, reward: { type: 'gems', amount: 5, bonus: null } },
    { day: 5, reward: { type: 'coins', amount: 200, bonus: null } },
    { day: 6, reward: { type: 'coins', amount: 250, bonus: '2x XP Boost' } },
    { day: 7, reward: { type: 'gems', amount: 25, bonus: 'Mystery Box' } },
  ];

  const currentDay = Math.min(streak % 7 || 7, 7);

  const handleClaim = (day) => {
    if (day === currentDay && !claimedDays.includes(day)) {
      setIsAnimating(true);
      onClaim(day);
      setTimeout(() => setIsAnimating(false), 1000);
    }
  };

  return (
    <div className="glass-panel rounded-xl p-6 border border-white/10">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-cobalt-light rounded-lg flex items-center justify-center">
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-white font-semibold">Weekly Rewards</h3>
            <p className="text-text-muted text-sm">Login daily to claim rewards</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-primary">{streak}</div>
          <div className="text-text-muted text-xs">Day Streak</div>
        </div>
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-2">
        {days.map((dayData, index) => {
          const isClaimed = claimedDays.includes(dayData.day);
          const isCurrent = dayData.day === currentDay;
          const isLocked = dayData.day > currentDay;
          const canClaim = isCurrent && !isClaimed;

          return (
            <motion.div
              key={dayData.day}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => canClaim && handleClaim(dayData.day)}
              className={cn(
                "relative rounded-lg p-3 text-center transition-all cursor-pointer",
                isClaimed ? "bg-green-500/20 border border-green-500/30" :
                canClaim ? "bg-primary/20 border-2 border-primary animate-pulse" :
                isLocked ? "bg-surface-1/30 border border-white/5" :
                "bg-surface-1/50 border border-white/10"
              )}
            >
              {/* Day Number */}
              <div className={cn(
                "text-xs font-medium mb-2",
                isClaimed || canClaim ? "text-white" : "text-text-muted"
              )}>
                Day {dayData.day}
              </div>

              {/* Reward Icon */}
              <div className="flex flex-col items-center">
                {dayData.reward.type === 'coins' ? (
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center",
                    isClaimed || canClaim ? "bg-amber-500" : "bg-amber-500/30"
                  )}>
                    <span className="text-white text-sm font-bold">$</span>
                  </div>
                ) : (
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center",
                    isClaimed || canClaim ? "bg-cobalt" : "bg-cobalt-subtle"
                  )}>
                    <span className="text-white text-sm">💎</span>
                  </div>
                )}

                {/* Amount */}
                <div className={cn(
                  "text-xs font-bold mt-1",
                  isClaimed || canClaim ? "text-white" : "text-text-muted"
                )}>
                  {dayData.reward.amount}
                </div>
              </div>

              {/* Status Icons */}
              {isClaimed && (
                <div className="absolute top-1 right-1">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                </div>
              )}
              {isLocked && (
                <div className="absolute top-1 right-1">
                  <Lock className="w-4 h-4 text-text-muted" />
                </div>
              )}
              {canClaim && (
                <motion.div
                  className="absolute -top-1 -right-1 bg-primary text-white text-xs px-1.5 py-0.5 rounded-full font-bold"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  !
                </motion.div>
              )}

              {/* Bonus */}
              {dayData.reward.bonus && (
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-gradient-to-r from-cobalt to-cobalt-light text-white text-xs px-1.5 py-0.5 rounded-full whitespace-nowrap">
                  {dayData.reward.bonus}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Claim Animation */}
      <AnimatePresence>
        {isAnimating && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 2, opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            <div className="text-6xl">🎉</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default WeeklyReward;
