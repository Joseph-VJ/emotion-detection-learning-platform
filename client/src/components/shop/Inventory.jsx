import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Trash2, Eye, Gift } from 'lucide-react';
import { cn, getRarityColor } from '../../lib/utils';

/**
 * Inventory - Display user's owned shop items
 */
export function Inventory({ items = [], onUse, onEquip, onRemove, onPreview }) {
  const [filter, setFilter] = useState('all'); // all, equipped, unequipped
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [...new Set(items.map(item => item.category))];

  const filteredItems = items.filter((item) => {
    const matchesFilter =
      filter === 'all' ||
      (filter === 'equipped' && item.equipped) ||
      (filter === 'unequipped' && !item.equipped);

    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;

    return matchesFilter && matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">My Inventory</h2>
          <p className="text-text-muted text-sm">
            {items.length} item{items.length !== 1 ? 's' : ''} owned
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search inventory..."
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

        {/* Status filter */}
        <div className="flex items-center gap-1 bg-surface-1 rounded-lg p-1">
          {['all', 'equipped', 'unequipped'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-3 py-1.5 rounded-md text-sm font-medium capitalize transition-all",
                filter === f
                  ? "bg-primary text-white"
                  : "text-text-muted hover:text-white hover:bg-white/10 interactive"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Empty state */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-12">
          <Gift className="w-16 h-16 text-text-muted mx-auto mb-4" />
          <h3 className="text-white text-lg font-semibold mb-2">No items found</h3>
          <p className="text-text-muted">
            {items.length === 0
              ? "Visit the shop to get some items!"
              : "Try adjusting your filters"}
          </p>
        </div>
      ) : (
        /* Inventory grid */
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filteredItems.map((item) => (
            <InventorySlot
              key={item.id}
              item={item}
              onUse={onUse}
              onEquip={onEquip}
              onRemove={onRemove}
              onPreview={onPreview}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * InventorySlot - Single inventory item slot
 */
function InventorySlot({ item, onUse, onEquip, onRemove, onPreview }) {
  const [hovered, setHovered] = useState(false);
  const rarityColor = getRarityColor(item.rarity);

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="relative group"
    >
      {/* Slot */}
      <div
        className={cn(
          "aspect-square rounded-lg border-2 flex items-center justify-center relative overflow-hidden",
          rarityColor.border,
          item.equipped && "ring-2 ring-primary"
        )}
      >
        {/* Item */}
        {item.icon ? (
          <span className="text-5xl">{item.icon}</span>
        ) : item.image ? (
          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-12 h-12 bg-primary/20 rounded flex items-center justify-center">
            <Gift className="w-6 h-6 text-primary/50" />
          </div>
        )}

        {/* Equipped indicator */}
        {item.equipped && (
          <div className="absolute top-1 right-1 w-4 h-4 bg-primary rounded-full flex items-center justify-center">
            <div className="w-2 h-2 bg-white rounded-full" />
          </div>
        )}

        {/* Rarity indicator */}
        <div className={cn(
          "absolute bottom-0 left-0 right-0 h-1.5",
          rarityColor.bg
        )} />
      </div>

      {/* Hover actions */}
      {hovered && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 bg-black/80 rounded-lg flex items-center justify-center gap-1"
        >
          <button
            onClick={() => onPreview?.(item)}
            className="p-2 bg-surface-1 hover:bg-surface-2 rounded interactive"
            title="Preview"
          >
            <Eye className="w-4 h-4 text-white" />
          </button>

          {item.equipable && (
            <button
              onClick={() => onEquip?.(item)}
              className={cn(
                "p-2 rounded",
                item.equipped
                  ? "bg-red-500/20 hover:bg-red-500/30 text-red-400"
                  : "bg-primary/20 hover:bg-primary/30 text-primary interactive"
              )}
              title={item.equipped ? "Unequip" : "Equip"}
            >
              {item.equipped ? '✕' : '✓'}
            </button>
          )}

          {item.consumable && (
            <button
              onClick={() => onUse?.(item)}
              className="p-2 bg-primary/20 hover:bg-primary/30 text-primary rounded interactive"
              title="Use"
            >
              <Gift className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={() => onRemove?.(item.id)}
            className="p-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded interactive"
            title="Remove"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </motion.div>
      )}

      {/* Tooltip */}
      <div className="absolute -top-12 left-1/2 -translate-x-1/2 px-3 py-2 bg-surface-2 border border-white/10 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        <p className="text-white text-sm font-medium">{item.name}</p>
        <p className="text-text-muted text-xs capitalize">{item.rarity}</p>
      </div>
    </motion.div>
  );
}

export default Inventory;
