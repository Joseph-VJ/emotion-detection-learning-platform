import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, Search, Grid, List } from 'lucide-react';
import { ShopItem } from '../game/ShopItem';
import { cn } from '../../lib/utils';

/**
 * ItemGrid - Grid display for shop items with filtering
 */
export function ItemGrid({
  items = [],
  onPurchase,
  onPreview,
  layout = 'grid',
  categories = [],
  rarities = []
}) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedRarity, setSelectedRarity] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState(layout);

  const filteredItems = items.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesRarity = selectedRarity === 'all' || item.rarity === selectedRarity;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesRarity && matchesSearch;
  });

  const viewModes = [
    { id: 'grid', icon: Grid, label: 'Grid' },
    { id: 'list', icon: List, label: 'List' },
  ];

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search items..."
            className="w-full pl-10 pr-4 py-2 bg-surface-1 border border-white/10 rounded-lg text-white placeholder-text-muted focus:outline-none focus:border-primary"
          />
        </div>

        {/* Category filter */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-4 py-2 bg-surface-1 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        {/* Rarity filter */}
        <select
          value={selectedRarity}
          onChange={(e) => setSelectedRarity(e.target.value)}
          className="px-4 py-2 bg-surface-1 border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary capitalize"
        >
          <option value="all">All Rarities</option>
          {rarities.map((rarity) => (
            <option key={rarity} value={rarity}>{rarity}</option>
          ))}
        </select>

        {/* View mode toggle */}
        <div className="flex items-center gap-1 bg-surface-1 rounded-lg p-1">
          {viewModes.map((mode) => {
            const Icon = mode.icon;
            return (
              <button
                key={mode.id}
                onClick={() => setViewMode(mode.id)}
                className={cn(
                  "p-2 rounded transition-all",
                  viewMode === mode.id
                    ? "bg-primary text-white"
                    : "text-text-muted hover:text-white hover:bg-white/10 interactive"
                )}
                title={mode.label}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between">
        <p className="text-text-muted text-sm">
          {filteredItems.length} item{filteredItems.length !== 1 ? 's' : ''} found
        </p>

        {/* Clear filters */}
        {(selectedCategory !== 'all' || selectedRarity !== 'all' || searchQuery) && (
          <button
            onClick={() => {
              setSelectedCategory('all');
              setSelectedRarity('all');
              setSearchQuery('');
            }}
            className="text-sm text-primary hover:text-primary-hover interactive"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Items */}
      <AnimatePresence mode="wait">
        {filteredItems.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center py-12"
          >
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-white text-lg font-semibold mb-2">No items found</h3>
            <p className="text-text-muted">Try adjusting your filters</p>
          </motion.div>
        ) : (
          <motion.div
            key="items"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={cn(
              viewMode === 'grid'
                ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
                : "space-y-3"
            )}
          >
            {filteredItems.map((item) => (
              <ShopItem
                key={item.id}
                item={item}
                onPurchase={onPurchase}
                onPreview={onPreview}
                size={viewMode === 'grid' ? 'md' : 'sm'}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ItemGrid;
