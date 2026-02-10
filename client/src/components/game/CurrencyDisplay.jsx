import React from 'react';
import { Coins, Gem as GemIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * CurrencyDisplay - Shows user's coins and gems
 */
export function CurrencyDisplay({ coins, gems, size = 'md', showLabel = false }) {
  const sizes = {
    sm: { text: 'text-sm', icon: 'w-4 h-4', gap: 'gap-1' },
    md: { text: 'text-base', icon: 'w-5 h-5', gap: 'gap-2' },
    lg: { text: 'text-lg', icon: 'w-6 h-6', gap: 'gap-2' },
  };

  const sizeClasses = sizes[size];

  return (
    <div className={cn("flex items-center gap-4", sizeClasses.gap)}>
      {/* Coins */}
      <div className="flex items-center gap-2 bg-amber-500/10 px-3 py-1.5 rounded-lg border border-amber-500/20">
        <Coins className={cn("text-amber-400", sizeClasses.icon)} />
        <span className={cn("text-amber-400 font-semibold", sizeClasses.text)}>
          {coins?.toLocaleString() || 0}
        </span>
        {showLabel && <span className="text-text-muted text-xs">Coins</span>}
      </div>

      {/* Gems */}
      <div className="flex items-center gap-2 bg-cobalt-subtle px-3 py-1.5 rounded-lg border border-cobalt/20">
        <GemIcon className={cn("text-cobalt", sizeClasses.icon)} />
        <span className={cn("text-cobalt font-semibold", sizeClasses.text)}>
          {gems?.toLocaleString() || 0}
        </span>
        {showLabel && <span className="text-text-muted text-xs">Gems</span>}
      </div>
    </div>
  );
}

export default CurrencyDisplay;
