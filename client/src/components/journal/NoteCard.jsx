import React from 'react';
import { motion } from 'framer-motion';
import { Trash2, Edit, Clock, Tag, Link2 } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * NoteCard - Display a single note in the journal
 */
export function NoteCard({ note, onEdit, onDelete, onTimestampClick }) {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTimestamp = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div
      whileHover={{ scale: 1.01, y: -2 }}
      className="glass-panel rounded-xl p-4 border border-white/10 transition-all group"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1 min-w-0">
          <h3 className="text-white font-semibold truncate">{note.title}</h3>
          <div className="flex items-center gap-2 text-text-muted text-xs mt-1">
            <Clock className="w-3 h-3" />
            <span>{formatDate(note.createdAt || note.updatedAt)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(note)}
            className="p-1.5 hover:bg-white/10 rounded-lg transition-all interactive"
            title="Edit"
          >
            <Edit className="w-4 h-4 text-text-muted hover:text-white" />
          </button>
          <button
            onClick={() => onDelete(note.id)}
            className="p-1.5 hover:bg-red-500/20 rounded-lg transition-all interactive"
            title="Delete"
          >
            <Trash2 className="w-4 h-4 text-text-muted hover:text-red-400" />
          </button>
        </div>
      </div>

      {/* Timestamp */}
      {note.timestamp > 0 && (
        <button
          onClick={() => onTimestampClick?.(note.timestamp)}
          className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary-hover mb-2 interactive"
        >
          <Link2 className="w-3 h-3" />
          {formatTimestamp(note.timestamp)}
        </button>
      )}

      {/* Mood */}
      {note.mood && (
        <span className="inline-block mr-2">{note.mood}</span>
      )}

      {/* Content */}
      <p className="text-text-muted text-sm line-clamp-3 mb-3">
        {note.content}
      </p>

      {/* Tags */}
      {note.tags?.length > 0 && (
        <div className="flex items-center gap-1 flex-wrap">
          {note.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full"
            >
              {tag}
            </span>
          ))}
          {note.tags.length > 3 && (
            <span className="text-text-muted text-xs">
              +{note.tags.length - 3} more
            </span>
          )}
        </div>
      )}
    </motion.div>
  );
}

/**
 * NoteGrid - Grid layout for notes
 */
export function NoteGrid({ notes, onEdit, onDelete, onTimestampClick }) {
  if (!notes?.length) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📝</div>
        <h3 className="text-white text-lg font-semibold mb-2">No notes yet</h3>
        <p className="text-text-muted">Start taking notes while learning!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {notes.map((note) => (
        <NoteCard
          key={note.id}
          note={note}
          onEdit={onEdit}
          onDelete={onDelete}
          onTimestampClick={onTimestampClick}
        />
      ))}
    </div>
  );
}

/**
 * NoteList - List layout for notes
 */
export function NoteList({ notes, onEdit, onDelete, onTimestampClick }) {
  if (!notes?.length) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📝</div>
        <h3 className="text-white text-lg font-semibold mb-2">No notes yet</h3>
        <p className="text-text-muted">Start taking notes while learning!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {notes.map((note) => (
        <NoteCard
          key={note.id}
          note={note}
          onEdit={onEdit}
          onDelete={onDelete}
          onTimestampClick={onTimestampClick}
        />
      ))}
    </div>
  );
}

export default NoteCard;
