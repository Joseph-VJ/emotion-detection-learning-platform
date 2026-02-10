import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag, Coins, Gem, Sparkles,
  Shirt, Type, Palette, Wand2, Smile, Package, CheckCircle,
  ShoppingCart, X, TrendingUp, Crown, Swords, Heart, Star,
  Zap, Flame, Ghost, Bird, Cat, Feather
} from 'lucide-react';
import { shopAPI } from '../api';
import { cn } from '../lib/utils';
import { extractArray } from '../utils/apiResponse';

/**
 * Rewards Shop Page - Virtual shop with gamified items
 * Features:
 * - Multiple item categories (Avatars, Titles, Themes, Effects, Emotes)
 * - Dual currency system (Coins, Gems)
 * - Purchase with confirmation
 * - Inventory management
 * - Equip/Unequip functionality
 * - Rarity-based pricing and styling
 * - Animated purchase effects
 */
export function RewardsShop({ user, onNavigate, onLogout }) {
  const [shopItems, setShopItems] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedItem, setSelectedItem] = useState(null);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [purchasing, setPurchasing] = useState(false);
  const [equipping, setEquipping] = useState(null);

  const normalizeShopItem = (item) => ({
    ...item,
    coinPrice: Number(item.coinPrice ?? item.costCoins ?? 0),
    gemPrice: Number(item.gemPrice ?? item.costGems ?? 0),
  });

  const normalizeInventoryItem = (entry) => ({
    ...entry,
    itemId: entry.itemId || entry.item?.id,
    equipped: Boolean(entry.equipped),
    item: entry.item ? normalizeShopItem(entry.item) : null,
  });

  // Category configurations
  const categories = {
    all: { name: 'All Items', icon: ShoppingBag, color: '#6366f1' },
    avatar: { name: 'Avatars', icon: Shirt, color: '#22c55e' },
    title: { name: 'Titles', icon: Type, color: '#3b82f6' },
    theme: { name: 'Themes', icon: Palette, color: '#a855f7' },
    effect: { name: 'Effects', icon: Wand2, color: '#f59e0b' },
    emote: { name: 'Emotes', icon: Smile, color: '#ec4899' },
  };

  // Rarity configurations
  const rarities = {
    common: { name: 'Common', color: '#9ca3af', bg: 'bg-gray-500/20', border: 'border-gray-500', multiplier: 1 },
    rare: { name: 'Rare', color: '#3b82f6', bg: 'bg-blue-500/20', border: 'border-blue-500', multiplier: 2 },
    epic: { name: 'Epic', color: '#a855f7', bg: 'bg-cobalt-subtle', border: 'border-cobalt', multiplier: 5 },
    legendary: { name: 'Legendary', color: '#f59e0b', bg: 'bg-yellow-500/20', border: 'border-yellow-500', multiplier: 10 },
  };

  // Fetch shop items and inventory on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [itemsRes, inventoryRes] = await Promise.all([
          shopAPI.getItems(),
          shopAPI.getInventory(),
        ]);

        const itemsData = extractArray(itemsRes).map(normalizeShopItem);
        const inventoryData = extractArray(inventoryRes).map(normalizeInventoryItem);

        setShopItems(itemsData);
        setInventory(inventoryData);
      } catch (error) {
        console.error('Failed to fetch shop data:', error);
        setShopItems([]);
        setInventory([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter items by category
  const filteredItems = shopItems.filter(item => {
    if (selectedCategory === 'all') return true;
    return item.category === selectedCategory;
  });

  // Check if user owns item
  const ownsItem = (itemId) => {
    return inventory.some(inv => inv.itemId === itemId || inv.item?.id === itemId);
  };

  // Check if item is equipped
  const isEquipped = (item) => {
    const ownedEntry = inventory.find(inv => inv.itemId === item.id || inv.item?.id === item.id);
    return Boolean(ownedEntry?.equipped);
  };

  // Get user currency
  const userCoins = user?.coins || 0;
  const userGems = user?.gems || 0;

  // Calculate total value of inventory
  const totalInventoryValue = inventory.reduce((total, inv) => {
    const item = shopItems.find(s => s.id === inv.itemId) || inv.item;
    if (!item) return total;
    return total + Number(item.coinPrice || 0);
  }, 0);

  // Handle purchase
  const handlePurchase = async (item) => {
    if (ownsItem(item.id)) {
      // Already owns, try to equip
      await handleEquip(item);
      return;
    }

    setSelectedItem(item);
    setShowPurchaseModal(true);
  };

  // Confirm purchase
  const confirmPurchase = async () => {
    if (!selectedItem) return;

    try {
      setPurchasing(true);
      await shopAPI.purchase(selectedItem.id);
      const inventoryRes = await shopAPI.getInventory();
      setInventory(extractArray(inventoryRes).map(normalizeInventoryItem));

      setShowPurchaseModal(false);
      setSelectedItem(null);
    } catch (error) {
      console.error('Failed to purchase item:', error);
      alert('Failed to purchase item. Please try again.');
    } finally {
      setPurchasing(false);
    }
  };

  // Handle equip/unequip
  const handleEquip = async (item) => {
    try {
      const inventoryItem = inventory.find((inv) => inv.itemId === item.id || inv.item?.id === item.id);
      if (!inventoryItem) {
        return;
      }

      setEquipping(item.id);

      if (inventoryItem.equipped) {
        // Unequip
        await shopAPI.unequip(inventoryItem.id);
      } else {
        // Equip
        await shopAPI.equip(inventoryItem.id);
      }

      setInventory((prev) => prev.map((inv) => {
        if (inv.id === inventoryItem.id) {
          return { ...inv, equipped: !inventoryItem.equipped };
        }
        if ((inv.item?.category || shopItems.find(s => s.id === inv.itemId)?.category) === item.category) {
          return { ...inv, equipped: false };
        }
        return inv;
      }));
    } catch (error) {
      console.error('Failed to equip item:', error);
    } finally {
      setEquipping(null);
    }
  };

  // Get item icon based on category and rarity
  const getItemIcon = (item) => {
    const rarityConfig = rarities[item.rarity];

    switch (item.category) {
      case 'avatar':
        return <div className="text-4xl">{item.icon}</div>;
      case 'title':
        return <Type className="w-8 h-8" style={{ color: rarityConfig.color }} />;
      case 'theme':
        return <Palette className="w-8 h-8" style={{ color: rarityConfig.color }} />;
      case 'effect':
        return <Wand2 className="w-8 h-8" style={{ color: rarityConfig.color }} />;
      case 'emote':
        return <div className="text-4xl">{item.icon}</div>;
      default:
        return <Package className="w-8 h-8" style={{ color: rarityConfig.color }} />;
    }
  };

  // Format currency
  const formatCurrency = (amount) => {
    return amount.toLocaleString();
  };

  // Get category icon
  const getCategoryIcon = (category) => {
    const Icon = categories[category]?.icon || ShoppingBag;
    return <Icon className="w-4 h-4" />;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
          <p className="text-text-muted">Loading Shop...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-slate-100 bg-surface-1/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
                <ShoppingBag className="w-8 h-8 text-primary" />
                Rewards Shop
              </h1>
              <p className="text-text-muted text-sm mt-1">Purchase items to customize your profile</p>
            </div>
            <button
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-2 bg-surface-1 hover:bg-surface-2 text-text-primary rounded-lg transition-all border border-slate-200 interactive"
            >
              Back to Dashboard
            </button>
          </div>

          {/* Currency Display */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex gap-4">
              <div className="glass-panel rounded-xl px-4 py-2 flex items-center gap-2">
                <Coins className="w-5 h-5 text-yellow-400" />
                <span className="text-text-primary font-bold">{formatCurrency(userCoins)}</span>
                <span className="text-text-muted text-sm">Coins</span>
              </div>
              <div className="glass-panel rounded-xl px-4 py-2 flex items-center gap-2">
                <Gem className="w-5 h-5 text-cobalt" />
                <span className="text-text-primary font-bold">{formatCurrency(userGems)}</span>
                <span className="text-text-muted text-sm">Gems</span>
              </div>
            </div>
            <div className="glass-panel rounded-xl px-4 py-2">
              <span className="text-text-muted text-sm">Inventory Value: </span>
              <span className="text-text-primary font-bold">{formatCurrency(totalInventoryValue)}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          {Object.entries(categories).map(([key, cat]) => {
            const Icon = cat.icon;
            return (
              <button
                key={key}
                onClick={() => setSelectedCategory(key)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                  selectedCategory === key
                    ? "text-text-primary border-2"
                    : "text-text-muted hover:text-text-primary hover:bg-slate-100 border border-transparent"
                )}
                style={selectedCategory === key ? {
                  borderColor: cat.color,
                  backgroundColor: cat.color + '20'
                } : {}}
              >
                <Icon className="w-4 h-4" />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>

        {/* Items Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedCategory}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
          >
            {filteredItems.map((item, index) => {
              const owned = ownsItem(item.id);
              const equipped = isEquipped(item);
              const canAfford = userCoins >= (item.coinPrice || 0) && userGems >= (item.gemPrice || 0);
              const rarityConfig = rarities[item.rarity];

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.05 }}
                  className={cn(
                    "glass-panel rounded-xl border-2 p-4 transition-all cursor-pointer relative",
                    rarityConfig.border,
                    rarityConfig.bg,
                    "hover:scale-105 hover:shadow-lg",
                    equipped && "ring-2 ring-offset-2 ring-offset-surface-1 ring-warning"
                  )}
                  onClick={() => handlePurchase(item)}
                >
                  {/* Equipped Badge */}
                  {equipped && (
                    <div className="absolute top-2 right-2 z-10">
                      <div className="bg-warning text-black px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        EQUIPPED
                      </div>
                    </div>
                  )}

                  {/* Owned Badge */}
                  {owned && !equipped && (
                    <div className="absolute top-2 right-2 z-10">
                      <div className="bg-green-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                        OWNED
                      </div>
                    </div>
                  )}

                  {/* Rarity Badge */}
                  <div className="absolute top-2 left-2 z-10">
                    <span className={cn(
                      "px-2 py-1 rounded text-xs font-bold",
                      rarityConfig.bg
                    )} style={{ color: rarityConfig.color }}>
                      {rarityConfig.name}
                    </span>
                  </div>

                  {/* Item Icon */}
                  <div className="flex justify-center my-6">
                    {getItemIcon(item)}
                  </div>

                  {/* Item Name */}
                  <h3 className="text-text-primary font-semibold text-center mb-2">{item.name}</h3>

                  {/* Description */}
                  <p className="text-text-muted text-xs text-center mb-3 line-clamp-2">
                    {item.description}
                  </p>

                  {/* Price */}
                  <div className="flex items-center justify-center gap-3 mb-3">
                    {item.coinPrice > 0 && (
                      <span className="flex items-center gap-1 text-yellow-400 font-medium">
                        <Coins className="w-4 h-4" />
                        {formatCurrency(item.coinPrice)}
                      </span>
                    )}
                    {item.gemPrice > 0 && (
                      <span className="flex items-center gap-1 text-cobalt font-medium">
                        <Gem className="w-4 h-4" />
                        {formatCurrency(item.gemPrice)}
                      </span>
                    )}
                  </div>

                  {/* Action Button */}
                  <button
                    className={cn(
                      "w-full py-2 rounded-lg text-sm font-medium transition-all",
                      equipped
                        ? "bg-warning text-black hover:bg-yellow-400"
                        : owned
                          ? "bg-surface-1 text-text-primary hover:bg-surface-2 border border-slate-200"
                          : canAfford
                            ? "bg-gradient-to-r from-primary to-cobalt-light text-white hover:scale-105"
                            : "bg-surface-1/50 text-text-muted cursor-not-allowed"
                    )}
                    disabled={equipping === item.id || (!owned && !canAfford)}
                  >
                    {equipping === item.id
                      ? 'Loading...'
                      : equipped
                        ? 'Unequip'
                        : owned
                          ? 'Equip'
                          : canAfford
                            ? 'Purchase'
                            : 'Cannot Afford'}
                  </button>
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* Empty State */}
        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <ShoppingBag className="w-16 h-16 text-text-muted mx-auto mb-4" />
            <p className="text-text-muted">No items found in this category</p>
          </div>
        )}
      </main>

      {/* Purchase Confirmation Modal */}
      <AnimatePresence>
        {showPurchaseModal && selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
            onClick={() => setShowPurchaseModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="glass-panel rounded-2xl border border-slate-200 p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-text-primary">Confirm Purchase</h2>
                <button
                  onClick={() => setShowPurchaseModal(false)}
                  className="text-text-muted hover:text-text-primary"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Item Preview */}
              <div className="text-center mb-6">
                <div className="flex justify-center mb-4">
                  {getItemIcon(selectedItem)}
                </div>
                <h3 className="text-text-primary font-semibold text-lg mb-1">{selectedItem.name}</h3>
                <p className="text-text-muted text-sm">{selectedItem.description}</p>
              </div>

              {/* Price */}
              <div className="glass-panel rounded-xl p-4 mb-6">
                <div className="flex items-center justify-around">
                  {selectedItem.coinPrice > 0 && (
                    <div className="text-center">
                      <p className="text-text-muted text-xs mb-1">Cost</p>
                      <p className="text-yellow-400 font-bold text-lg flex items-center justify-center gap-1">
                        <Coins className="w-5 h-5" />
                        {formatCurrency(selectedItem.coinPrice)}
                      </p>
                    </div>
                  )}
                  {selectedItem.gemPrice > 0 && (
                    <div className="text-center">
                      <p className="text-text-muted text-xs mb-1">Cost</p>
                      <p className="text-cobalt font-bold text-lg flex items-center justify-center gap-1">
                        <Gem className="w-5 h-5" />
                        {formatCurrency(selectedItem.gemPrice)}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Balance Warning */}
              {(selectedItem.coinPrice > userCoins || selectedItem.gemPrice > userGems) && (
                <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded-lg">
                  <p className="text-red-400 text-sm text-center">
                    Insufficient funds to complete this purchase
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowPurchaseModal(false)}
                  className="flex-1 py-3 bg-surface-1 hover:bg-surface-2 text-text-primary rounded-xl font-medium transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmPurchase}
                  disabled={purchasing || selectedItem.coinPrice > userCoins || selectedItem.gemPrice > userGems}
                  className={cn(
                    "flex-1 py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2",
                    "bg-gradient-to-r from-primary to-cobalt-light text-white hover:scale-105",
                    (purchasing || selectedItem.coinPrice > userCoins || selectedItem.gemPrice > userGems) && "opacity-50 cursor-not-allowed"
                  )}
                >
                  {purchasing ? (
                    <>Purchasing...</>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4" />
                      Confirm
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Purchase Success Animation */}
      <AnimatePresence>
        {purchasing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 pointer-events-none"
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 180 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <Sparkles className="w-24 h-24 text-warning mx-auto mb-4" />
              <p className="text-text-primary text-2xl font-bold">Purchase Successful!</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default RewardsShop;
