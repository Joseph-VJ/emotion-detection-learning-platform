import React from 'react';
import { Sparkles, RotateCcw, Play, X } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * NPCModal - Wizard intervention modal
 * Shows when confusion/disengagement is detected
 */
export function NPCModal({ 
  isOpen,
  emotion,
  onRewind,
  onContinue,
  onClose,
  className 
}) {
  if (!isOpen) return null;

  const messages = {
    happy: "Great focus detected! Keep up the excellent work!",
    sad: "You appear disengaged. Let's rewind and refocus!",
    fear: "You seem confused... Would you like to review the last section?",
    angry: "Feeling frustrated? Let's take a step back and review.",
    disgust: "Not resonating? Let's try a different approach!",
    confused: "Having trouble? A quick rewind might help!",
    neutral: "Need assistance? I'm here to help you learn!",
    bored: "Let's make this more engaging! Rewind for key concepts.",
    frustrated: "Feeling stuck? Let's break this down together."
  };

  const message = messages[emotion] || messages.confused;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/90 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal - Holographic Style */}
      <div className={cn(
        'relative glass-panel bg-surface-2/80 border-2 border-warning/50 rounded-2xl p-8 max-w-md w-full shadow-[0_0_50px_rgba(245,158,11,0.2)] overflow-hidden',
        className
      )}>
        {/* Animated Background Mesh */}
        <div className="absolute inset-0 bg-gradient-to-br from-warning/5 to-transparent pointer-events-none" />
        <div className="absolute inset-0 flex justify-between opacity-10 pointer-events-none">
            <div className="w-px h-full bg-warning" />
            <div className="w-px h-full bg-warning" />
        </div>

        {/* Close button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-colors z-20"
        >
          <X className="w-5 h-5" />
        </button>

        {/* NPC Avatar */}
        <div className="flex flex-col items-center text-center relative z-10">
          <div className="w-24 h-24 rounded-full bg-warning/10 border border-warning/30 flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(245,158,11,0.3)] animate-float">
            <Sparkles className="w-12 h-12 text-warning animate-pulse-slow" />
          </div>
          
          {/* Title */}
          <h3 className="font-pixel text-3xl text-warning mb-2 drop-shadow-[0_0_5px_rgba(245,158,11,0.8)]">
            GUARDIAN AI
          </h3>
          
          {/* Message */}
          <p className="text-white/90 mb-8 font-medium leading-relaxed">
            "{message}"
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 w-full">
            <button
              onClick={onRewind}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-warning text-slate-900 rounded-xl font-bold hover:bg-warning/90 hover:scale-105 transition-all shadow-lg shadow-warning/20 group"
            >
              <RotateCcw className="w-5 h-5 group-hover:-rotate-90 transition-transform" />
              <span>REWIND LINK</span>
            </button>
            
            <button
              onClick={onContinue}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-surface-1/50 border border-white/10 text-white rounded-xl font-bold hover:bg-white/10 hover:border-white/30 transition-all"
            >
              <Play className="w-5 h-5" />
              <span>RESUME</span>
            </button>
          </div>
        </div>

        {/* Decorative corner brackets - Cyberpunk Style */}
        <div className="absolute top-2 left-2 w-6 h-6 border-t-2 border-l-2 border-warning/50 rounded-tl-lg" />
        <div className="absolute top-2 right-2 w-6 h-6 border-t-2 border-r-2 border-warning/50 rounded-tr-lg" />
        <div className="absolute bottom-2 left-2 w-6 h-6 border-b-2 border-l-2 border-warning/50 rounded-bl-lg" />
        <div className="absolute bottom-2 right-2 w-6 h-6 border-b-2 border-r-2 border-warning/50 rounded-br-lg" />
      </div>
    </div>
  );
}
