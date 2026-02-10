import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingCart, Heart, Share2, Eye } from 'lucide-react';
import { cn, getRarityColor } from '../../lib/utils';

/**
 * ItemPreview - Modal to preview shop item details
 */
export function ItemPreview({ item, onClose, onPurchase, onWishlist, onShare }) {
  const [selectedImage, setSelectedImage] = useState(0);
  const rarityColor = getRarityColor(item.rarity);

  if (!item) return null;

  const images = item.images || [item.image];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-2xl bg-surface-2 border border-white/10 rounded-2xl overflow-hidden"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 bg-surface-1 hover:bg-surface-2 rounded-full transition-all interactive"
          >
            <X className="w-5 h-5 text-text-muted" />
          </button>

          <div className="flex flex-col md:flex-row">
            {/* Image section */}
            <div className="w-full md:w-1/2 bg-gradient-to-br from-surface-1 to-surface-2 p-8">
              {/* Rarity badge */}
              <div className={cn(
                "inline-block px-3 py-1 rounded-full text-sm font-medium mb-4",
                rarityColor.bg, rarityColor.text
              )}>
                {item.rarity}
              </div>

              {/* Item image */}
              <motion.div
                key={selectedImage}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full aspect-square flex items-center justify-center"
              >
                {item.icon ? (
                  <span className="text-9xl">{item.icon}</span>
                ) : images[selectedImage] ? (
                  <img
                    src={images[selectedImage]}
                    alt={item.name}
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <div className="w-32 h-32 bg-primary/20 rounded-lg flex items-center justify-center">
                    <Eye className="w-16 h-16 text-primary/50" />
                  </div>
                )}
              </motion.div>

              {/* Image thumbnails */}
              {images.length > 1 && (
                <div className="flex justify-center gap-2 mt-4">
                  {images.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={cn(
                        "w-12 h-12 rounded-lg border-2 overflow-hidden transition-all",
                        selectedImage === index
                          ? "border-primary"
                          : "border-white/10 hover:border-white/30 interactive"
                      )}
                    >
                      {item.icon ? (
                        <span className="text-2xl flex items-center justify-center h-full">
                          {item.icon}
                        </span>
                      ) : (
                        <img
                          src={images[index]}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details section */}
            <div className="w-full md:w-1/2 p-6">
              {/* Title */}
              <h2 className="text-2xl font-bold text-white mb-1">{item.name}</h2>
              <p className="text-text-muted text-sm mb-4">{item.category}</p>

              {/* Description */}
              <p className="text-white/80 mb-6">{item.description}</p>

              {/* Stats */}
              {item.stats && (
                <div className="grid grid-cols-2 gap-3 mb-6">
                  {Object.entries(item.stats).map(([key, value]) => (
                    <div
                      key={key}
                      className="p-3 bg-surface-1/50 rounded-lg border border-white/10"
                    >
                      <div className="text-text-muted text-xs capitalize">{key}</div>
                      <div className="text-white font-semibold">{value}</div>
                    </div>
                  ))}
                </div>
              )}

              {/* Price */}
              <div className="flex items-center gap-3 mb-6">
                <div className={cn(
                  "px-4 py-2 rounded-lg font-bold text-lg",
                  item.currency === 'coins'
                    ? "bg-amber-500/20 text-amber-400"
                    : "bg-cobalt-subtle text-cobalt"
                )}>
                  {item.price.toLocaleString()} {item.currency}
                </div>
                {item.discount && (
                  <div className="px-2 py-1 bg-green-500/20 text-green-400 text-sm rounded">
                    -{item.discount}%
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="space-y-2">
                <button
                  onClick={() => onPurchase(item)}
                  disabled={item.owned}
                  className={cn(
                    "w-full py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2",
                    item.owned
                      ? "bg-green-500/20 text-green-400 cursor-not-allowed"
                      : "bg-gradient-to-r from-primary to-cobalt-light hover:scale-105 text-white interactive"
                  )}
                >
                  {item.owned ? (
                    <>Owned</>
                  ) : (
                    <>
                      <ShoppingCart className="w-5 h-5" />
                      Purchase
                    </>
                  )}
                </button>

                <div className="flex gap-2">
                  <button
                    onClick={() => onWishlist?.(item)}
                    className={cn(
                      "flex-1 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2",
                      item.wishlisted
                        ? "bg-red-500/20 text-red-400"
                        : "bg-surface-1 hover:bg-surface-2 text-white interactive"
                    )}
                  >
                    <Heart className={cn("w-4 h-4", item.wishlisted && "fill-current")} />
                    {item.wishlisted ? 'Wishlisted' : 'Wishlist'}
                  </button>

                  <button
                    onClick={() => onShare?.(item)}
                    className="flex-1 py-2 rounded-lg bg-surface-1 hover:bg-surface-2 text-white font-medium transition-all flex items-center justify-center gap-2 interactive"
                  >
                    <Share2 className="w-4 h-4" />
                    Share
                  </button>
                </div>
              </div>

              {/* Additional info */}
              {item.limited && (
                <div className="mt-4 p-3 bg-orange-500/10 border border-orange-500/30 rounded-lg">
                  <p className="text-orange-400 text-sm text-center">
                    ⚠️ Limited edition - only {item.stock} left!
                  </p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/**
 * PurchaseConfirm - Confirmation modal for purchase
 */
export function PurchaseConfirm({ item, onConfirm, onCancel }) {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md bg-surface-2 border border-white/10 rounded-2xl p-6"
      >
        <h3 className="text-xl font-bold text-white mb-4">Confirm Purchase</h3>

        <div className="flex items-center gap-4 p-4 bg-surface-1/50 rounded-lg mb-6">
          {item.icon ? (
            <span className="text-4xl">{item.icon}</span>
          ) : (
            <div className="w-16 h-16 bg-primary/20 rounded-lg flex items-center justify-center">
              <Eye className="w-8 h-8 text-primary/50" />
            </div>
          )}
          <div>
            <p className="text-white font-semibold">{item.name}</p>
            <p className={cn(
              "text-lg font-bold",
              item.currency === 'coins' ? "text-amber-400" : "text-cobalt"
            )}>
              {item.price.toLocaleString()} {item.currency}
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 bg-surface-1 hover:bg-surface-2 text-white rounded-xl font-medium transition-all interactive"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirm(item)}
            className="flex-1 py-3 bg-gradient-to-r from-primary to-cobalt-light hover:scale-105 text-white rounded-xl font-medium transition-all interactive"
          >
            Confirm
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default ItemPreview;
