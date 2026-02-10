import React from 'react';
import { motion } from 'framer-motion';

/**
 * StreakFire - Animated fire emoji that pulses for streak display
 *
 * Features:
 * - Animated fire emoji that pulses
 * - Grows larger with longer streaks
 * - "Keep it going!" message on streak page
 * - Confetti burst when extending streak (handled by parent)
 */
export function StreakFire({ streak, size = 'md', showMessage = false }) {
  // Size variants
  const sizes = {
    sm: { base: 'w-6 h-6', pulse: 'w-8 h-8' },
    md: { base: 'w-8 h-8', pulse: 'w-12 h-12' },
    lg: { base: 'w-12 h-12', pulse: 'w-16 h-16' },
    xl: { base: 'w-16 h-16', pulse: 'w-24 h-24' }
  };

  // Get intensity based on streak length
  const getIntensity = (streakValue) => {
    if (streakValue >= 30) return { duration: 0.5, scale: 1.3 }; // Insane streak
    if (streakValue >= 14) return { duration: 0.6, scale: 1.25 }; // Two week
    if (streakValue >= 7) return { duration: 0.7, scale: 1.2 }; // One week
    if (streakValue >= 3) return { duration: 0.8, scale: 1.15 }; // Three days
    return { duration: 1, scale: 1.1 }; // Just started
  };

  const intensity = getIntensity(streak);
  const selectedSize = sizes[size] || sizes.md;

  // Multiple fires for longer streaks
  const fireCount = streak >= 30 ? 3 : streak >= 14 ? 2 : 1;

  return (
    <div className="inline-flex items-center justify-center relative">
      {/* Glow effect */}
      <motion.div
        animate={{
          scale: [1, intensity.scale, 1],
          opacity: [0.3, 0.6, 0.3]
        }}
        transition={{
          duration: intensity.duration,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
        className="absolute inset-0 bg-orange-500/30 blur-xl rounded-full"
      />

      {/* Fire emoji(s) */}
      <div className="relative flex items-center">
        {Array.from({ length: fireCount }).map((_, i) => (
          <motion.span
            key={i}
            className={selectedSize.base}
            animate={{
              scale: [1, 1.2, 1],
              rotate: [-5, 5, -5]
            }}
            transition={{
              duration: intensity.duration,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.1
            }}
            style={{
              marginLeft: i > 0 ? '-0.5rem' : 0,
              zIndex: fireCount - i
            }}
          >
            🔥
          </motion.span>
        ))}

        {/* Streak number */}
        <motion.span
          className="ml-1 font-bold text-white font-pixel"
          animate={{
            scale: [1, 1.1, 1]
          }}
          transition={{
            duration: intensity.duration,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
        >
          {streak}
        </motion.span>
      </div>

      {/* Message for streak page */}
      {showMessage && streak > 0 && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-orange-400 text-sm font-bold whitespace-nowrap"
        >
          Keep it going!
        </motion.p>
      )}

      {/* Milestone messages */}
      {showMessage && streak === 0 && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-white/50 text-sm whitespace-nowrap"
        >
          Start your streak today!
        </motion.p>
      )}
    </div>
  );
}

/**
 * Streak freeze indicator
 */
export function StreakFreeze({ active }) {
  return (
    <motion.div
      animate={active ? {
        scale: [1, 1.05, 1],
        opacity: [0.8, 1, 0.8]
      } : {}}
      transition={{ duration: 2, repeat: Infinity }}
      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold ${
        active
          ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50'
          : 'bg-gray-500/20 text-gray-400 border border-gray-500/50'
      }`}
    >
      <span>❄️</span>
      <span>Streak Freeze</span>
    </motion.div>
  );
}
