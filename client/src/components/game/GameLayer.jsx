import React from 'react';
import { cn } from '../../lib/utils';

/**
 * GameLayer - Cobalt & Ivory Design
 * Light mode with subtle background elements
 */
export function GameLayer({ children, className }) {
  return (
    <div className={cn('relative min-h-screen bg-[#FDFBF7]', className)}>
      {/* Background Orbs */}
      <div className="fixed top-[-10%] right-[-5%] w-[600px] h-[600px] bg-cobalt-light/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="fixed bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-emerald-soft/10 rounded-full blur-[80px] pointer-events-none" />

      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}

export default GameLayer;
