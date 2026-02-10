import React from 'react';
import { motion } from 'framer-motion';
import { Coins, Gem as GemIcon, ShoppingCart, Eye } from 'lucide-react';
import { cn, getRarityColor } from '../../lib/utils';

/**
 * ShopItem - Displays a purchasable shop item
 */
export function ShopItem({ item, onPurchase, onPreview, size = 'md' }) {
  const canAfford = item.currency === 'coins'
    ? item.userCoins >= item.price
    : item.userGems >= item.price;

  const rarityColor = getRarityColor(item.rarity);

  const sizes = {
    sm: 'w-16 h-16',
    md: 'w-20 h-20',
    lg: 'w-24 h-24',
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -4 }}
      className={cn(
        "glass-panel rounded-xl border p-4 transition-all",
        item.owned ? "border-green-500/30 bg-green-500/5" : "border-white/10"
      )}
    >
      {/* Item Preview */}
      <div className="flex flex-col items-center mb-4">
        <div className={cn(
          "rounded-lg flex items-center justify-center mb-3 relative",
          sizes[size],
          rarityColor.bg
        )}>
          {item.icon && (
            <span className="text-4xl">{item.icon}</span>
          )}

          {/* Rarity indicator */}
          <div className={cn(
            "absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-surface-1",
            rarityColor.dot
          )} />

          {/* Owned badge */}
          {item.owned && (
            <div className="absolute -top-1 -left-1 bg-green-500 text-white text-xs px-1.5 py-0.5 rounded-full font-medium">
              ✓
            </div>
          )}
        </div>

        {/* Item Name */}
        <h3 className="text-white font-semibold text-center">{item.name}</h3>
        <p className="text-text-muted text-xs text-center mt-1">{item.category}</p>
      </div>

      {/* Price */}
      <div className="flex items-center justify-center gap-2 mb-3">
        {item.currency === 'coins' ? (
          <Coins className="w-4 h-4 text-amber-400" />
        ) : (
          <GemIcon className="w-4 h-4 text-cobalt" />
        )}
        <span className={cn(
          "font-bold",
          canAfford ? "text-white" : "text-red-400"
        )}>
          {item.price.toLocaleString()}
        </span>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={onPreview}
          className={cn(
            "flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-lg transition-all",
            "bg-surface-1 hover:bg-surface-2 text-white border border-white/10 interactive"
          )}
        >
          <Eye className="w-4 h-4" />
        </button>

        {item.owned ? (
          <button
            disabled
            className="flex-1 px-3 py-2 rounded-lg bg-green-500/20 text-green-400 font-medium cursor-not-allowed"
          >
            Owned
          </button>
        ) : (
          <button
            onClick={() => canAfford && onPurchase(item)}
            disabled={!canAfford}
            className={cn(
              "flex-1 flex items-center justify-center gap-1 px-3 py-2 rounded-lg font-medium transition-all",
              canAfford
                ? "bg-gradient-to-r from-primary to-cobalt-light hover:scale-105 text-white interactive"
                : "bg-surface-1 text-text-muted cursor-not-allowed"
            )}
          >
            <ShoppingCart className="w-4 h-4" />
            Buy
          </button>
        )}
      </div>

      {/* Rarity Label */}
      <div className={cn(
        "text-center text-xs mt-3 font-medium capitalize",
        rarityColor.text
      )}>
        {item.rarity}
      </div>
    </motion.div>
  );
}

export default ShopItem;
