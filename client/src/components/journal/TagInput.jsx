import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tag, X } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * TagInput - Input component for managing tags
 */
export function TagInput({
  tags = [],
  onTagsChange,
  suggestions = [],
  placeholder = "Add a tag...",
  maxTags = 10
}) {
  const [input, setInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const filteredSuggestions = suggestions.filter(
    (s) => s.toLowerCase().includes(input.toLowerCase()) && !tags.includes(s)
  );

  const addTag = (tag) => {
    if (tags.length >= maxTags) return;
    if (!tag.trim() || tags.includes(tag)) return;

    onTagsChange([...tags, tag.trim()]);
    setInput('');
    setShowSuggestions(false);
    setSelectedIndex(-1);
  };

  const removeTag = (tagToRemove) => {
    onTagsChange(tags.filter(t => t !== tagToRemove));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && filteredSuggestions[selectedIndex]) {
        addTag(filteredSuggestions[selectedIndex]);
      } else if (input.trim()) {
        addTag(input);
      }
    } else if (e.key === 'Backspace' && !input && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) =>
        i < filteredSuggestions.length - 1 ? i + 1 : i
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => (i > 0 ? i - 1 : -1));
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      setSelectedIndex(-1);
    }
  };

  // Scroll selected item into view
  useEffect(() => {
    if (selectedIndex >= 0 && listRef.current) {
      const items = listRef.current.children;
      if (items[selectedIndex]) {
        items[selectedIndex].scrollIntoView({
          block: 'nearest',
        });
      }
    }
  }, [selectedIndex]);

  return (
    <div className="relative">
      {/* Tags container */}
      <div className="flex flex-wrap items-center gap-2 p-2 bg-surface-1/50 border border-white/10 rounded-lg focus-within:border-primary transition-colors">
        <Tag className="w-4 h-4 text-text-muted" />

        {/* Existing tags */}
        {tags.map((tag) => (
          <motion.span
            key={tag}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex items-center gap-1 px-2 py-1 bg-primary/20 text-primary text-sm rounded-full"
          >
            {tag}
            <button
              onClick={() => removeTag(tag)}
              className="hover:text-red-400 transition-colors interactive"
            >
              <X className="w-3 h-3" />
            </button>
          </motion.span>
        ))}

        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          onKeyDown={handleKeyDown}
          placeholder={tags.length === 0 ? placeholder : ''}
          disabled={tags.length >= maxTags}
          className="flex-1 min-w-[120px] bg-transparent text-white placeholder-text-muted focus:outline-none text-sm"
        />

        {/* Tag count */}
        {maxTags > 0 && (
          <span className="text-text-muted text-xs">
            {tags.length}/{maxTags}
          </span>
        )}
      </div>

      {/* Suggestions dropdown */}
      <AnimatePresence>
        {showSuggestions && filteredSuggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-10 w-full mt-1 bg-surface-2 border border-white/10 rounded-lg overflow-hidden shadow-lg"
          >
            <ul ref={listRef} className="py-1">
              {filteredSuggestions.map((suggestion, index) => (
                <li
                  key={suggestion}
                  onClick={() => addTag(suggestion)}
                  className={cn(
                    "px-3 py-2 cursor-pointer transition-colors",
                    index === selectedIndex
                      ? "bg-primary/20 text-white"
                      : "text-text-muted hover:text-white hover:bg-white/5 interactive"
                  )}
                >
                  {suggestion}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * TagCloud - Display tags as a cloud
 */
export function TagCloud({ tags, onTagClick, activeTag }) {
  if (!tags?.length) return null;

  const maxCount = Math.max(...tags.map(t => t.count));

  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => {
        const size = tag.count / maxCount;
        const isActive = activeTag === tag.name;

        return (
          <button
            key={tag.name}
            onClick={() => onTagClick?.(tag.name)}
            className={cn(
              "px-3 py-1.5 rounded-full transition-all",
              isActive
                ? "bg-primary text-white"
                : "bg-surface-1 text-text-muted hover:text-white hover:bg-white/10 interactive"
            )}
            style={{
              fontSize: `${0.75 + size * 0.25}rem`,
            }}
          >
            {tag.name}
            <span className="ml-1 opacity-60">({tag.count})</span>
          </button>
        );
      })}
    </div>
  );
}

export default TagInput;
