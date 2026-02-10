import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, X, Home, RotateCcw, Share2, Star, Zap } from 'lucide-react';
import { ProgressRing } from '../analytics/ProgressRing';
import { cn } from '../../lib/utils';

/**
 * GameResult - Modal showing game completion results
 */
export function GameResult({
  isOpen,
  onClose,
  onRestart,
  onHome,
  result
}) {
  if (!isOpen || !result) return null;

  const { score, maxScore, xpEarned, coinsEarned, isNewHighScore, stats, game } = result;
  const percentage = (score / maxScore) * 100;

  const getRating = () => {
    if (percentage >= 90) return { stars: 3, emoji: '🏆', title: 'Legendary!' };
    if (percentage >= 70) return { stars: 2, emoji: '⭐', title: 'Great Job!' };
    if (percentage >= 50) return { stars: 1, emoji: '👍', title: 'Good Effort!' };
    return { stars: 0, emoji: '💪', title: 'Keep Practicing!' };
  };

  const rating = getRating();

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 50 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0, y: 50 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md bg-gradient-to-b from-surface-2 to-surface-1 border border-white/10 rounded-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="relative p-6 bg-gradient-to-r from-primary to-cobalt-light">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-1 hover:bg-white/20 rounded-full transition-all interactive"
            >
              <X className="w-5 h-5 text-white" />
            </button>

            {/* Title */}
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="text-6xl mb-2"
              >
                {rating.emoji}
              </motion.div>
              <h2 className="text-2xl font-bold text-white">{rating.title}</h2>
              <p className="text-white/80">{game}</p>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* High score badge */}
            {isNewHighScore && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-center gap-2 p-3 bg-amber-500/20 border border-amber-500/30 rounded-lg"
              >
                <Trophy className="w-5 h-5 text-amber-400" />
                <span className="text-amber-400 font-semibold">New High Score!</span>
              </motion.div>
            )}

            {/* Score circle */}
            <div className="flex justify-center">
              <ProgressRing
                value={score}
                max={maxScore}
                size={160}
                strokeWidth={12}
                color={percentage >= 70 ? 'green' : percentage >= 50 ? 'orange' : 'red'}
                label="Score"
              />
            </div>

            {/* Stars */}
            <div className="flex justify-center gap-2">
              {[1, 2, 3].map((star) => (
                <motion.div
                  key={star}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.3 + star * 0.1, type: 'spring' }}
                >
                  <Star
                    className={cn(
                      "w-10 h-10",
                      star <= rating.stars ? "text-amber-400 fill-amber-400" : "text-text-muted"
                    )}
                  />
                </motion.div>
              ))}
            </div>

            {/* Rewards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 bg-cobalt-subtle border border-cobalt/20 rounded-lg text-center">
                <Zap className="w-6 h-6 text-cobalt mx-auto mb-1" />
                <div className="text-2xl font-bold text-white">{xpEarned}</div>
                <div className="text-text-muted text-sm">XP Earned</div>
              </div>
              <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg text-center">
                <span className="text-2xl mb-1 block">💰</span>
                <div className="text-2xl font-bold text-white">{coinsEarned}</div>
                <div className="text-text-muted text-sm">Coins Earned</div>
              </div>
            </div>

            {/* Stats */}
            {stats && (
              <div className="p-4 bg-surface-1/50 rounded-lg space-y-2">
                <h4 className="text-white font-semibold mb-3">Statistics</h4>
                {Object.entries(stats).map(([key, value]) => (
                  <div key={key} className="flex justify-between text-sm">
                    <span className="text-text-muted capitalize">{key}</span>
                    <span className="text-white font-medium">{value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex border-t border-white/10">
            <button
              onClick={onHome}
              className="flex-1 py-4 text-text-muted hover:text-white hover:bg-white/5 transition-all flex items-center justify-center gap-2 interactive"
            >
              <Home className="w-5 h-5" />
              Exit
            </button>
            <button
              onClick={onRestart}
              className="flex-1 py-4 bg-gradient-to-r from-primary to-cobalt-light text-white font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-all interactive"
            >
              <RotateCcw className="w-5 h-5" />
              Play Again
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/**
 * ScorePopup - Animated popup for score changes
 */
export function ScorePopup({ value, position }) {
  return (
    <motion.div
      initial={{ opacity: 1, y: 0, scale: 1 }}
      animate={{ opacity: 0, y: -50, scale: 1.5 }}
      transition={{ duration: 1 }}
      className="absolute pointer-events-none"
      style={{ left: position?.x, top: position?.y }}
    >
      <div className={cn(
        "text-2xl font-bold",
        value > 0 ? "text-green-400" : "text-red-400"
      )}>
        {value > 0 ? '+' : ''}{value}
      </div>
    </motion.div>
  );
}

/**
 * XPBar - Animated XP gain bar
 */
export function XPBar({ current, max, xpGain, onComplete }) {
  const [displayGain, setDisplayGain] = React.useState(xpGain);
  const prevGain = React.useRef(xpGain);

  React.useEffect(() => {
    if (xpGain > prevGain.current) {
      setDisplayGain(xpGain);
      const timer = setTimeout(onComplete, 500);
      return () => clearTimeout(timer);
    }
    prevGain.current = xpGain;
  }, [xpGain, onComplete]);

  return (
    <div className="relative h-4 bg-surface-1 rounded-full overflow-hidden">
      <motion.div
        className="h-full bg-gradient-to-r from-primary to-cobalt-light"
        initial={{ width: `${(current / max) * 100}%` }}
        animate={{ width: `${((current + displayGain) / max) * 100}%` }}
        transition={{ duration: 0.5 }}
      />
      {displayGain > 0 && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white"
        >
          +{displayGain} XP
        </motion.div>
      )}
    </div>
  );
}

export default GameResult;
