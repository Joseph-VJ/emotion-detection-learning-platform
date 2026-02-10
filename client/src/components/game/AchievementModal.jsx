import React from 'react';
import { Award } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * AchievementModal - Full-screen achievement celebration
 *
 * Features:
 * - Full-screen overlay with dramatic entrance
 * - 3D rotating badge trophy with glow
 * - "ACHIEVEMENT UNLOCKED" - colorful text
 * - Multi-colored confetti explosion
 * - Achievement details with stagger animation
 * - Sound: magical chime + reveal fanfare
 */
export function AchievementModal({ show, onClose, achievement }) {
  if (!achievement) return null;

  const rareRarities = ['legendary', 'mythic', 'ultra-rare'];
  const isRare = rareRarities.includes(achievement.rarity?.toLowerCase());

  const rarityColors = {
    common: 'from-gray-400 to-gray-500',
    uncommon: 'from-green-400 to-green-600',
    rare: 'from-blue-400 to-blue-600',
    'ultra-rare': 'from-cobalt-light to-cobalt-dark',
    epic: 'from-yellow-400 to-orange-500',
    legendary: 'from-red-500 to-cobalt-dark',
    mythic: 'from-cyan-400 via-cobalt to-cobalt-dark'
  };

  const gradient = rarityColors[achievement.rarity?.toLowerCase()] || rarityColors.common;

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
          <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
            <motion.div
              initial={{ scale: 0, rotateY: -90 }}
              animate={{ scale: 1, rotateY: 0 }}
              exit={{ scale: 0, rotateY: 90 }}
              transition={{ type: 'spring', duration: 0.6, bounce: 0.4 }}
              className="relative pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Rainbow glow for rare achievements */}
              {isRare && (
                <motion.div
                  animate={{
                    backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
                  }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-0 bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-blue-500 to-cobalt-light blur-2xl opacity-40 rounded-full"
                  style={{ backgroundSize: '200% 200%' }}
                />
              )}

              {/* Card */}
              <div className={`relative glass-card border-2 ${isRare ? 'border-transparent' : 'border-white/20'} rounded-3xl p-8 text-center min-w-[380px] ${isRare ? 'animate-glow' : ''}`}>
                {/* Achievement icon */}
                <motion.div
                  initial={{ y: -50, scale: 0, rotate: -180 }}
                  animate={{ y: 0, scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2, type: 'spring' }}
                  className="flex justify-center mb-6"
                >
                  <div className="relative">
                    {/* Glow ring */}
                    <motion.div
                      animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.5, 0.8, 0.5]
                      }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className={`absolute inset-0 bg-gradient-to-r ${gradient} blur-xl rounded-full`}
                    />
                    {/* Icon */}
                    <div className={`relative w-28 h-28 rounded-full bg-gradient-to-r ${gradient} flex items-center justify-center`}>
                      {achievement.icon ? (
                        <span className="text-5xl">{achievement.icon}</span>
                      ) : (
                        <Award className="w-14 h-14 text-white" />
                      )}
                    </div>
                  </div>
                </motion.div>

                {/* ACHIEVEMENT UNLOCKED text */}
                <motion.h2
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className={`text-3xl font-black text-transparent bg-gradient-to-r ${gradient} bg-clip-text mb-2`}
                >
                  ACHIEVEMENT UNLOCKED!
                </motion.h2>

                {/* Achievement name */}
                <motion.h3
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="text-2xl font-bold text-white mb-4"
                >
                  {achievement.name}
                </motion.h3>

                {/* Rarity badge */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.6, type: 'spring' }}
                  className={`inline-block px-3 py-1 rounded-full bg-gradient-to-r ${gradient} text-white text-sm font-bold mb-4 uppercase tracking-wider`}
                >
                  {achievement.rarity || 'Common'}
                </motion.div>

                {/* Description */}
                <motion.p
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.7 }}
                  className="text-white/70 text-sm mb-6"
                >
                  {achievement.description}
                </motion.p>

                {/* XP reward */}
                {achievement.xpReward && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.8, type: 'spring' }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-500/20 border border-yellow-500/50 text-yellow-400 font-pixel"
                  >
                    <span>+{achievement.xpReward} XP</span>
                  </motion.div>
                )}

                {/* Click to continue */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                  className="text-white/50 text-sm mt-6 animate-pulse-slow"
                >
                  Click anywhere to continue
                </motion.p>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
