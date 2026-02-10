import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, X, Tag, Image as ImageIcon, Smile, Link2 } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * NoteEditor - Rich text note editor with tags and timestamp
 */
export function NoteEditor({
  note,
  onSave,
  onCancel,
  videoDuration = 0
}) {
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [tags, setTags] = useState(note?.tags || []);
  const [timestamp, setTimestamp] = useState(note?.timestamp || 0);
  const [mood, setMood] = useState(note?.mood || null);
  const [showTimestampPicker, setShowTimestampPicker] = useState(false);

  const textareaRef = useRef(null);

  const moods = [
    { emoji: '😊', label: 'Happy', value: 'happy' },
    { emoji: '🤔', label: 'Thoughtful', value: 'thoughtful' },
    { emoji: '😕', label: 'Confused', value: 'confused' },
    { emoji: '😤', label: 'Frustrated', value: 'frustrated' },
    { emoji: '🎯', label: 'Focused', value: 'focused' },
    { emoji: '💡', label: 'Inspired', value: 'inspired' },
  ];

  const handleSave = () => {
    if (!title.trim() && !content.trim()) return;

    onSave({
      id: note?.id,
      title: title.trim() || 'Untitled Note',
      content: content.trim(),
      tags,
      timestamp,
      mood,
      updatedAt: new Date().toISOString(),
    });
  };

  const addTag = (tag) => {
    if (!tags.includes(tag)) {
      setTags([...tags, tag]);
    }
  };

  const removeTag = (tagToRemove) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const setTimestampAt = (seconds) => {
    setTimestamp(seconds);
    setShowTimestampPicker(false);
  };

  const formatTimestamp = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel rounded-xl border border-white/10 overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-surface-1/30">
        <h3 className="text-white font-semibold">
          {note ? 'Edit Note' : 'New Note'}
        </h3>
        <button
          onClick={onCancel}
          className="p-1 hover:bg-white/10 rounded-lg transition-all interactive"
        >
          <X className="w-5 h-5 text-text-muted" />
        </button>
      </div>

      <div className="p-4 space-y-4">
        {/* Title */}
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note title..."
          className="w-full px-3 py-2 bg-transparent text-white font-medium text-lg placeholder-text-muted focus:outline-none"
        />

        {/* Timestamp selector */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowTimestampPicker(!showTimestampPicker)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5",
              timestamp > 0
                ? "bg-primary/20 text-primary"
                : "bg-surface-1 text-text-muted hover:text-white"
            )}
          >
            <Link2 className="w-4 h-4" />
            {timestamp > 0 ? formatTimestamp(timestamp) : 'Add timestamp'}
          </button>

          {showTimestampPicker && (
            <div className="flex-1 flex items-center gap-2">
              <input
                type="range"
                min="0"
                max={videoDuration || 3600}
                value={timestamp}
                onChange={(e) => setTimestamp(Number(e.target.value))}
                className="flex-1 accent-primary"
              />
              <button
                onClick={() => setTimestampAt(timestamp)}
                className="px-2 py-1 bg-primary text-white text-xs rounded-lg"
              >
                Set
              </button>
            </div>
          )}
        </div>

        {/* Content */}
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your note here... Use markdown for formatting."
          rows={6}
          className="w-full px-3 py-2 bg-surface-1/50 border border-white/10 rounded-lg text-white placeholder-text-muted focus:outline-none focus:border-primary resize-none"
        />

        {/* Mood picker */}
        <div className="flex items-center gap-2">
          <span className="text-text-muted text-sm flex items-center gap-1">
            <Smile className="w-4 h-4" />
            Mood:
          </span>
          <div className="flex gap-1">
            {moods.map((m) => (
              <button
                key={m.value}
                onClick={() => setMood(mood === m.value ? null : m.value)}
                className={cn(
                  "w-8 h-8 rounded-lg text-lg transition-all",
                  mood === m.value
                    ? "bg-primary/20 ring-1 ring-primary"
                    : "bg-surface-1 hover:bg-white/10"
                )}
                title={m.label}
              >
                {m.emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Tags */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Tag className="w-4 h-4 text-text-muted" />
            <span className="text-text-muted text-sm">Tags</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-1 bg-primary/20 text-primary text-sm rounded-full flex items-center gap-1"
              >
                {tag}
                <button
                  onClick={() => removeTag(tag)}
                  className="hover:text-red-400 transition-colors"
                >
                  ×
                </button>
              </span>
            ))}
          </div>

          <input
            type="text"
            placeholder="Add tag... (press Enter)"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.target.value.trim()) {
                addTag(e.target.value.trim());
                e.target.value = '';
              }
            }}
            className="mt-2 w-full px-3 py-1.5 bg-surface-1/50 border border-white/10 rounded-lg text-white text-sm placeholder-text-muted focus:outline-none focus:border-primary"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
          <button
            onClick={onCancel}
            className="px-4 py-2 bg-surface-1 hover:bg-surface-2 text-white rounded-lg transition-all interactive"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!title.trim() && !content.trim()}
            className={cn(
              "px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg transition-all flex items-center gap-2",
              (!title.trim() && !content.trim()) && "opacity-50 cursor-not-allowed"
            )}
          >
            <Save className="w-4 h-4" />
            Save Note
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default NoteEditor;
