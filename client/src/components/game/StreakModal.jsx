import React, { useState, useEffect } from 'react';
import { AlertTriangle, Clock, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * StreakModal - Warning modal when streak is at risk
 *
 * Features:
 * - "Your streak is in danger!" warning
 * - Streak freeze offer (like Duolingo)
 * - Countdown to streak loss
 * - Dramatic styling with fire/warning colors
 */
export function StreakModal({ show, onClose, streak, onActivateFreeze, freezeAvailable }) {
  const [timeLeft, setTimeLeft] = useState(86400); // 24 hours in seconds

  // Countdown timer
  useEffect(() => {
    if (!show) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [show]);

  // Format time as HH:MM:SS
  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Time urgency styling
  const getTimeUrgency = () => {
    if (timeLeft < 7200) return { color: 'text-red-500', bg: 'bg-red-500/20', border: 'border-red-500/50' }; // < 2 hours
    if (timeLeft < 14400) return { color: 'text-orange-500', bg: 'bg-orange-500/20', border: 'border-orange-500/50' }; // < 4 hours
    return { color: 'text-yellow-500', bg: 'bg-yellow-500/20', border: 'border-yellow-500/50' };
  };

  const urgency = getTimeUrgency();

  return (
    <AnimatePresence>
      {show && (
        <>
          {/* Background overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md"
            onClick={onClose}
          />

          {/* Main modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none p-4">
            <motion.div
              initial={{ scale: 0.8, y: 50, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.8, y: 50, opacity: 0 }}
              transition={{ type: 'spring', duration: 0.5 }}
              className="relative pointer-events-auto w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Pulsing glow */}
              <motion.div
                animate={{
                  scale: [1, 1.1, 1],
                  opacity: [0.3, 0.5, 0.3]
                }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 bg-gradient-to-r from-red-500 to-orange-500 blur-2xl rounded-3xl"
              />

              {/* Card */}
              <div className="relative glass-card border-2 border-red-500/30 rounded-3xl p-6">
                {/* Warning icon */}
                <motion.div
                  animate={{
                    rotate: [0, -10, 10, -10, 0],
                    scale: [1, 1.1, 1]
                  }}
                  transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 1 }}
                  className="flex justify-center mb-4"
                >
                  <div className="relative">
                    <div className="absolute inset-0 bg-red-500/30 blur-xl rounded-full" />
                    <AlertTriangle className="relative w-16 h-16 text-red-500" />
                  </div>
                </motion.div>

                {/* Warning text */}
                <h2 className="text-2xl font-black text-center text-red-500 mb-2">
                  YOUR STREAK IS IN DANGER!
                </h2>

                {/* Streak display */}
                <div className="flex justify-center mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-4xl">🔥</span>
                    <span className="text-4xl font-black text-white">{streak}</span>
                    <span className="text-4xl">🔥</span>
                  </div>
                </div>

                {/* Countdown */}
                <div className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl ${urgency.bg} border ${urgency.border} mb-4`}>
                  <Clock className={`w-5 h-5 ${urgency.color}`} />
                  <span className={`text-2xl font-mono font-bold ${urgency.color}`}>
                    {formatTime(timeLeft)}
                  </span>
                </div>

                {/* Message */}
                <p className="text-white/70 text-center text-sm mb-6">
                  Complete a lesson before time runs out to keep your streak alive!
                </p>

                {/* Streak freeze option */}
                {freezeAvailable ? (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      onActivateFreeze();
                      onClose();
                    }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold text-lg mb-3 hover:from-cyan-600 hover:to-blue-600 transition-colors"
                  >
                    <Shield className="w-5 h-5" />
                    Activate Streak Freeze
                  </motion.button>
                ) : (
                  <div className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gray-500/20 text-gray-400 font-bold mb-3 cursor-not-allowed">
                    <Shield className="w-5 h-5" />
                    No Streak Freeze Available
                  </div>
                )}

                {/* Continue button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onClose}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 text-white font-bold hover:bg-white/20 transition-colors"
                >
                  I'll Keep My Streak
                </motion.button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

/**
 * Small streak warning indicator (for HUD)
 */
export function StreakWarningIndicator({ streak, lastActiveDate }) {
  const [isInDanger, setIsInDanger] = React.useState(false);

  React.useEffect(() => {
    // Check if streak is in danger (no activity in 20+ hours)
    const lastActive = new Date(lastActiveDate);
    const now = new Date();
    const hoursSince = (now - lastActive) / (1000 * 60 * 60);
    setIsInDanger(hoursSince >= 20);
  }, [lastActiveDate]);

  if (!isInDanger) return null;

  return (
    <motion.div
      animate={{
        scale: [1, 1.1, 1],
        opacity: [0.8, 1, 0.8]
      }}
      transition={{ duration: 1, repeat: Infinity }}
      className="relative"
    >
      <div className="absolute inset-0 bg-red-500/30 blur-sm rounded-full" />
      <AlertTriangle className="relative w-5 h-5 text-red-500" />
    </motion.div>
  );
}
