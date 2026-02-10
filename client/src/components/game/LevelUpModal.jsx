import React, { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * LevelUpModal - Dramatic level-up celebration modal
 *
 * Features:
 * - Large rank badge (S/A/B/C/D) in center
 * - "LEVEL UP" text with glow effect
 * - New level number with count-up animation
 * - XP gained display
 * - Combined with confetti explosion
 * - Auto-dismiss after 3 seconds or click
 */
export function LevelUpModal({ show, onClose, newLevel, xpGained, rank }) {
  const [count, setCount] = useState(newLevel - 1);

  useEffect(() => {
    if (show) {
      // Count-up animation for level number
      const duration = 1000;
      const steps = 30;
      const increment = (newLevel - (newLevel - 1)) / steps;
      const stepDuration = duration / steps;

      let current = newLevel - 1;
      const timer = setInterval(() => {
        current += increment;
        if (current >= newLevel) {
          setCount(newLevel);
          clearInterval(timer);
        } else {
          setCount(Math.floor(current));
        }
      }, stepDuration);

      // Auto-dismiss after 3 seconds
      const autoClose = setTimeout(onClose, 3000);

      return () => {
        clearInterval(timer);
        clearTimeout(autoClose);
      };
    }
  }, [show, newLevel, onClose]);

  const rankColors = {
    S: 'from-yellow-400 to-amber-600',
    A: 'from-cobalt-light to-cobalt-dark',
    B: 'from-blue-400 to-blue-600',
    C: 'from-green-400 to-green-600',
    D: 'from-gray-400 to-gray-600'
  };

  const rankGlow = {
    S: 'shadow-yellow-500/50',
    A: 'shadow-cobalt/50',
    B: 'shadow-blue-500/50',
    C: 'shadow-green-500/50',
    D: 'shadow-gray-500/50'
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.5, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Glow effects */}
            <div className={`absolute inset-0 bg-gradient-to-r ${rankColors[rank] || rankColors.D} blur-3xl opacity-30 rounded-full`} />

            {/* Main card */}
            <div className="relative glass-card border-2 border-white/20 rounded-3xl p-8 text-center min-w-[320px]">
              {/* Trophy icon */}
              <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="flex justify-center mb-4"
              >
                <div className="relative">
                  <div className={`absolute inset-0 bg-gradient-to-r ${rankColors[rank] || rankColors.D} blur-xl opacity-50 rounded-full`} />
                  <Trophy className={`relative w-20 h-20 text-transparent bg-gradient-to-r ${rankColors[rank] || rankColors.D} bg-clip-text`} />
                </div>
              </motion.div>

              {/* LEVEL UP text */}
              <motion.h2
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: 'spring' }}
                className="text-4xl font-black text-transparent bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 bg-clip-text glow-text-primary mb-2"
              >
                LEVEL UP!
              </motion.h2>

              {/* Level number */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.4, type: 'spring' }}
                className={`text-7xl font-black text-transparent bg-gradient-to-r ${rankColors[rank] || rankColors.D} bg-clip-text mb-4`}
              >
                {count}
              </motion.div>

              {/* Rank badge */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className={`inline-block px-4 py-2 rounded-full bg-gradient-to-r ${rankColors[rank] || rankColors.D} text-white font-bold text-2xl mb-4 ${rankGlow[rank] || rankGlow.D} shadow-lg`}
              >
                RANK {rank}
              </motion.div>

              {/* XP gained */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-white/80 font-pixel"
              >
                +{xpGained} XP
              </motion.p>

              {/* Click to continue hint */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="text-white/50 text-sm mt-4 animate-pulse-slow"
              >
                Click anywhere to continue
              </motion.p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Helper function to get rank based on level
 * S: Level 10+, A: 7-9, B: 4-6, C: 2-3, D: 1
 */
export function getRankForLevel(level) {
  if (level >= 10) return 'S';
  if (level >= 7) return 'A';
  if (level >= 4) return 'B';
  if (level >= 2) return 'C';
  return 'D';
}
