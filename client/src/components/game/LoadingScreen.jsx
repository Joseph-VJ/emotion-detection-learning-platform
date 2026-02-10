import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * LoadingScreen - Game-themed loading screen with "SYSTEM BOOT" aesthetic
 *
 * Features:
 * - "SYSTEM BOOT" text with typing effect
 * - Rotating boot messages
 * - Progress bar with game styling
 * - Game layer grid scanning effect
 */
export function LoadingScreen({ progress = 0, onComplete }) {
  const [typedText, setTypedText] = useState('');
  const [messageIndex, setMessageIndex] = useState(0);
  const [showScan, setShowScan] = useState(true);

  const bootMessages = [
    'LOADING NEURAL LINKS...',
    'CALIBRATING SENSORS...',
    'INITIALIZING GAMIFICATION PROTOCOLS...',
    'SYNCING ACHIEVEMENT DATA...',
    'POWERING UP QUEST SYSTEMS...',
    'ESTABLISHING SECURE CONNECTION...',
    'LOADING MISSION BRIEFINGS...',
    'PREPARING INTERFACE...'
  ];

  // Typing effect for SYSTEM BOOT
  useEffect(() => {
    const fullText = 'SYSTEM BOOT';
    let i = 0;

    const typeInterval = setInterval(() => {
      if (i <= fullText.length) {
        setTypedText(fullText.slice(0, i));
        i++;
      } else {
        clearInterval(typeInterval);
      }
    }, 100);

    return () => clearInterval(typeInterval);
  }, []);

  // Rotate boot messages
  useEffect(() => {
    const messageInterval = setInterval(() => {
      setMessageIndex(prev => (prev + 1) % bootMessages.length);
    }, 2000);

    return () => clearInterval(messageInterval);
  }, []);

  // Call completion callback
  useEffect(() => {
    if (progress >= 100 && onComplete) {
      setTimeout(onComplete, 500);
    }
  }, [progress, onComplete]);

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center overflow-hidden">
      {/* Grid scanning effect */}
      <div className="absolute inset-0 opacity-20">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(rgba(34, 197, 94, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(34, 197, 94, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px'
          }}
        />
        <motion.div
          animate={{ y: ['-100%', '100%'] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-green-500 to-transparent"
        />
      </div>

      {/* Main content */}
      <div className="relative z-10 w-full max-w-md px-8">
        {/* SYSTEM BOOT text with typing effect */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-black text-green-500 font-mono tracking-wider glow-text-primary">
            {typedText}
            <motion.span
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 0.8, repeat: Infinity }}
              className="inline-block w-3 h-8 bg-green-500 ml-1 align-middle"
            />
          </h1>
        </motion.div>

        {/* Boot messages */}
        <motion.div
          key={messageIndex}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          transition={{ duration: 0.3 }}
          className="mb-8"
        >
          <p className="text-green-400/80 font-mono text-sm">
            {'> ' + bootMessages[messageIndex]}
          </p>
        </motion.div>

        {/* Progress bar container */}
        <div className="relative mb-4">
          {/* Progress bar background */}
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden border border-gray-700">
            {/* Progress bar fill */}
            <motion.div
              className="h-full bg-gradient-to-r from-green-500 to-emerald-400"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>

          {/* Glow effect on progress bar */}
          <motion.div
            className="absolute top-0 bottom-0 w-8 bg-gradient-to-r from-transparent via-white/30 to-transparent rounded-full"
            style={{ left: `${progress}%`, transform: 'translateX(-50%)' }}
          />
        </div>

        {/* Progress percentage */}
        <div className="flex justify-between items-center text-sm font-mono">
          <span className="text-green-500/60">
            {Math.round(progress)}% COMPLETE
          </span>
          <AnimatePresence>
            {progress < 100 && (
              <motion.span
                key={progress}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-green-500/60"
              >
                [LOADING]
              </motion.span>
            )}
          </AnimatePresence>
          {progress >= 100 && (
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-green-400 font-bold"
            >
              [READY]
            </motion.span>
          )}
        </div>

        {/* Decorative elements */}
        <div className="mt-12 grid grid-cols-4 gap-2 opacity-30">
          {Array.from({ length: 16 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="aspect-square border border-green-500/30 rounded"
            />
          ))}
        </div>

        {/* Version info */}
        <div className="mt-8 text-center">
          <p className="text-green-500/40 text-xs font-mono">
            EDUQUEST v1.0 // GAMIFICATION SYSTEMS ONLINE
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Compact loading spinner for inline use
 */
export function LoadingSpinner({ size = 'md' }) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  return (
    <div className={`relative ${sizes[size] || sizes.md}`}>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-0 border-2 border-primary-color/30 rounded-full"
      />
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-0 border-t-2 border-primary-color rounded-full"
      />
    </div>
  );
}
