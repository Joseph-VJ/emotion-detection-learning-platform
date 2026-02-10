import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, Plus, Search, Filter, Download, Trash2, Edit,
  Save, X, Image as ImageIcon, Tag, Clock, Calendar, Heart,
  Smile, Meh, Frown, TrendingUp, ChevronDown, ChevronUp,
  Pin, Archive, Star, FolderOpen, Lightbulb
} from 'lucide-react';
import { journalAPI, missionsAPI } from '../api';
import { cn } from '../lib/utils';
import { extractArray, extractObject } from '../utils/apiResponse';

/**
 * Learning Journal Page - Note-taking and learning tracker
 * Features:
 * - Create/edit/delete notes
 * - Attach screenshots
 * - Video timestamp bookmarks
 * - Emotion/mood tagging
 * - Filter by mission or tag
 * - Export notes
 * - Search functionality
 */
export function LearningJournal({ user, onNavigate, onLogout }) {
  const [notes, setNotes] = useState([]);
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedNote, setSelectedNote] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMission, setSelectedMission] = useState('all');
  const [selectedTag, setSelectedTag] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest'); // newest, oldest

  // Form state
  const [formData, setFormData] = useState({
    missionId: '',
    content: '',
    videoTimestamp: 0,
    emotion: '',
    tags: [],
  });

  // Emotion options
  const emotions = [
    { value: 'happy', label: 'Happy', icon: Smile, color: 'text-green-400' },
    { value: 'neutral', label: 'Neutral', icon: Meh, color: 'text-gray-400' },
    { value: 'confused', label: 'Confused', icon: Frown, color: 'text-yellow-400' },
    { value: 'frustrated', label: 'Frustrated', icon: TrendingUp, color: 'text-red-400' },
    { value: 'excited', label: 'Excited', icon: Star, color: 'text-yellow-400' },
    { value: 'inspired', label: 'Inspired', icon: Lightbulb, color: 'text-cobalt' },
  ];

  // Fetch data on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [notesRes, missionsRes] = await Promise.all([
          journalAPI.getAllNotes(),
          missionsAPI.getAll(),
        ]);

        const notesData = extractArray(notesRes);
        const missionsData = extractArray(missionsRes);

        setNotes(notesData);
        setMissions(missionsData);
      } catch (error) {
        console.error('Failed to fetch journal data:', error);
        setNotes([]);
        setMissions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Get unique tags from all notes
  const allTags = [...new Set(notes.flatMap(note => note.tags || []))];

  // Filter and sort notes
  const filteredNotes = notes
    .filter(note => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          note.content?.toLowerCase().includes(query) ||
          note.tags?.some(tag => tag.toLowerCase().includes(query));
        if (!matchesSearch) return false;
      }

      // Mission filter
      if (selectedMission !== 'all' && note.missionId !== selectedMission) return false;

      // Tag filter
      if (selectedTag !== 'all' && !note.tags?.includes(selectedTag)) return false;

      return true;
    })
    .sort((a, b) => {
      const dateA = new Date(a.createdAt || 0);
      const dateB = new Date(b.createdAt || 0);
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });

  // Handle create/update note
  const handleSaveNote = async () => {
    try {
      if (selectedNote) {
        // Update existing note
        await journalAPI.updateNote(selectedNote.id, formData);
        setNotes(prev =>
          prev.map(note =>
            note.id === selectedNote.id
              ? { ...note, ...formData, updatedAt: new Date().toISOString() }
              : note
          )
        );
      } else {
        // Create new note
        const res = await journalAPI.createNote({
          ...formData,
          missionId: formData.missionId || missions[0]?.id,
        });
        const newNote = extractObject(res);
        setNotes(prev => [newNote, ...prev]);
      }

      setIsEditing(false);
      setSelectedNote(null);
      setFormData({
        missionId: '',
        content: '',
        videoTimestamp: 0,
        emotion: '',
        tags: [],
      });
    } catch (error) {
      console.error('Failed to save note:', error);
    }
  };

  // Handle delete note
  const handleDeleteNote = async (noteId) => {
    if (!confirm('Are you sure you want to delete this note?')) return;

    try {
      await journalAPI.deleteNote(noteId);
      setNotes(prev => prev.filter(note => note.id !== noteId));
      if (selectedNote?.id === noteId) {
        setSelectedNote(null);
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Failed to delete note:', error);
    }
  };

  // Handle edit note
  const handleEditNote = (note) => {
    setSelectedNote(note);
    setFormData({
      missionId: note.missionId,
      content: note.content || '',
      videoTimestamp: note.videoTimestamp || 0,
      emotion: note.emotion || '',
      tags: note.tags || [],
    });
    setIsEditing(true);
  };

  // Handle export notes
  const handleExport = async () => {
    try {
      const res = await journalAPI.export({
        missionId: selectedMission !== 'all' ? selectedMission : undefined,
      });

      const exportPayload = extractObject(res);
      const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `learning-journal-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export notes:', error);
    }
  };

  // Get mission title
  const getMissionTitle = (missionId, fallbackMissionTitle = null) => {
    if (fallbackMissionTitle) return fallbackMissionTitle;
    const mission = missions.find(m => m.id === missionId);
    return mission?.title || 'Unknown Mission';
  };

  // Format timestamp
  const formatTimestamp = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Get emotion info
  const getEmotionInfo = (emotion) => {
    return emotions.find(e => e.value === emotion) || emotions[1];
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
          <p className="text-text-muted">Loading Journal...</p>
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
                <BookOpen className="w-8 h-8 text-primary" />
                Learning Journal
              </h1>
              <p className="text-text-muted text-sm mt-1">Take notes and track your learning journey</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleExport}
                className="px-4 py-2 bg-surface-1 hover:bg-surface-2 text-text-primary rounded-lg transition-all border border-slate-200 interactive flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
              <button
                onClick={() => onNavigate('dashboard')}
                className="px-4 py-2 bg-surface-1 hover:bg-surface-2 text-text-primary rounded-lg transition-all border border-slate-200 interactive"
              >
                Back to Dashboard
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass-panel rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-text-primary">{notes.length}</p>
              <p className="text-text-muted text-xs">Total Notes</p>
            </div>
            <div className="glass-panel rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-green-400">{missions.length}</p>
              <p className="text-text-muted text-xs">Missions</p>
            </div>
            <div className="glass-panel rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-cobalt">{allTags.length}</p>
              <p className="text-text-muted text-xs">Tags Used</p>
            </div>
            <div className="glass-panel rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-yellow-400">
                {notes.filter(n => n.emotion === 'happy' || n.emotion === 'excited').length}
              </p>
              <p className="text-text-muted text-xs">Positive Notes</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sidebar - Filters & Actions */}
          <div className="lg:col-span-1">
            {/* Create Note Button */}
            <motion.button
              onClick={() => {
                setIsEditing(true);
                setSelectedNote(null);
                setFormData({
                  missionId: missions[0]?.id || '',
                  content: '',
                  videoTimestamp: 0,
                  emotion: '',
                  tags: [],
                });
              }}
              className="w-full mb-4 py-3 bg-gradient-to-r from-primary to-cobalt-light text-white rounded-xl font-medium transition-all flex items-center justify-center gap-2 hover:scale-105"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Plus className="w-5 h-5" />
              New Note
            </motion.button>

            {/* Search */}
            <div className="glass-panel rounded-xl border border-slate-200 p-4 mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search notes..."
                  className="w-full pl-9 pr-4 py-2 bg-surface-1 border border-slate-200 rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:border-primary text-sm"
                />
              </div>
            </div>

            {/* Mission Filter */}
            <div className="glass-panel rounded-xl border border-slate-200 p-4 mb-4">
              <div className="flex items-center gap-2 mb-3">
                <FolderOpen className="w-4 h-4 text-text-muted" />
                <span className="text-text-primary font-medium text-sm">Filter by Mission</span>
              </div>
              <select
                value={selectedMission}
                onChange={(e) => setSelectedMission(e.target.value)}
                className="w-full px-3 py-2 bg-surface-1 border border-slate-200 rounded-lg text-text-primary text-sm focus:outline-none focus:border-primary"
              >
                <option value="all">All Missions</option>
                {missions.map(mission => (
                  <option key={mission.id} value={mission.id}>
                    {mission.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Tag Filter */}
            {allTags.length > 0 && (
              <div className="glass-panel rounded-xl border border-slate-200 p-4 mb-4">
                <div className="flex items-center gap-2 mb-3">
                  <Tag className="w-4 h-4 text-text-muted" />
                  <span className="text-text-primary font-medium text-sm">Filter by Tag</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedTag('all')}
                    className={cn(
                      "px-3 py-1 rounded-full text-xs transition-all",
                      selectedTag === 'all'
                        ? "bg-primary text-white"
                        : "bg-surface-1 text-text-muted hover:text-text-primary"
                    )}
                  >
                    All
                  </button>
                  {allTags.map(tag => (
                    <button
                      key={tag}
                      onClick={() => setSelectedTag(tag)}
                      className={cn(
                        "px-3 py-1 rounded-full text-xs transition-all",
                        selectedTag === tag
                          ? "bg-primary text-white"
                          : "bg-surface-1 text-text-muted hover:text-text-primary"
                      )}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sort Order */}
            <div className="glass-panel rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-text-muted" />
                <span className="text-text-primary font-medium text-sm">Sort Order</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setSortOrder('newest')}
                  className={cn(
                    "flex-1 py-2 rounded-lg text-xs transition-all",
                    sortOrder === 'newest'
                      ? "bg-primary text-white"
                      : "bg-surface-1 text-text-muted hover:text-text-primary"
                  )}
                >
                  Newest
                </button>
                <button
                  onClick={() => setSortOrder('oldest')}
                  className={cn(
                    "flex-1 py-2 rounded-lg text-xs transition-all",
                    sortOrder === 'oldest'
                      ? "bg-primary text-white"
                      : "bg-surface-1 text-text-muted hover:text-text-primary"
                  )}
                >
                  Oldest
                </button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Edit/Create Form */}
            <AnimatePresence>
              {isEditing && (
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="glass-panel rounded-xl border border-primary/50 p-6 mb-6"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-text-primary">
                      {selectedNote ? 'Edit Note' : 'New Note'}
                    </h2>
                    <button
                      onClick={() => {
                        setIsEditing(false);
                        setSelectedNote(null);
                      }}
                      className="p-2 hover:bg-slate-100 rounded-lg transition-all"
                    >
                      <X className="w-5 h-5 text-text-muted" />
                    </button>
                  </div>

                  {/* Mission Selection */}
                  <div className="mb-4">
                    <label className="block text-text-muted text-sm mb-2">Mission</label>
                    <select
                      value={formData.missionId}
                      onChange={(e) => setFormData({ ...formData, missionId: e.target.value })}
                      className="w-full px-4 py-2 bg-surface-1 border border-slate-200 rounded-lg text-text-primary focus:outline-none focus:border-primary"
                    >
                      {missions.map(mission => (
                        <option key={mission.id} value={mission.id}>
                          {mission.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Video Timestamp */}
                  <div className="mb-4">
                    <label className="block text-text-muted text-sm mb-2">Video Timestamp</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={formData.videoTimestamp}
                        onChange={(e) => setFormData({ ...formData, videoTimestamp: parseInt(e.target.value) || 0 })}
                        className="flex-1 px-4 py-2 bg-surface-1 border border-slate-200 rounded-lg text-text-primary focus:outline-none focus:border-primary"
                        placeholder="Seconds into video"
                      />
                      <span className="text-text-muted text-sm">
                        {formatTimestamp(formData.videoTimestamp)}
                      </span>
                    </div>
                  </div>

                  {/* Emotion Selection */}
                  <div className="mb-4">
                    <label className="block text-text-muted text-sm mb-2">How are you feeling?</label>
                    <div className="flex flex-wrap gap-2">
                      {emotions.map(emotion => {
                        const Icon = emotion.icon;
                        return (
                          <button
                            key={emotion.value}
                            onClick={() => setFormData({ ...formData, emotion: emotion.value })}
                            className={cn(
                              "flex items-center gap-2 px-3 py-2 rounded-lg transition-all",
                              formData.emotion === emotion.value
                                ? "bg-primary text-white"
                                : "bg-surface-1 text-text-muted hover:text-text-primary"
                            )}
                          >
                            <Icon className="w-4 h-4" />
                            <span className="text-sm">{emotion.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Note Content */}
                  <div className="mb-4">
                    <label className="block text-text-muted text-sm mb-2">Note</label>
                    <textarea
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      placeholder="Write your note here..."
                      rows={5}
                      className="w-full px-4 py-3 bg-surface-1 border border-slate-200 rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-primary resize-none"
                    />
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-3">
                    <button
                      onClick={() => {
                        setIsEditing(false);
                        setSelectedNote(null);
                      }}
                      className="px-4 py-2 bg-surface-1 hover:bg-surface-2 text-text-primary rounded-lg transition-all interactive"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveNote}
                      className="px-6 py-2 bg-gradient-to-r from-primary to-cobalt-light text-white rounded-lg font-medium transition-all flex items-center gap-2 hover:scale-105"
                    >
                      <Save className="w-4 h-4" />
                      Save Note
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Notes List */}
            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {filteredNotes.map((note) => {
                  const emotion = getEmotionInfo(note.emotion);
                  const EmotionIcon = emotion.icon;

                  return (
                    <motion.div
                      key={note.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="glass-panel rounded-xl border border-slate-200 p-5 hover:border-primary/30 transition-all"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                              <span className="px-2 py-1 bg-primary/20 text-primary rounded text-xs font-medium">
                              {getMissionTitle(note.missionId, note.mission?.title)}
                            </span>
                            {note.videoTimestamp > 0 && (
                              <span className="flex items-center gap-1 text-text-muted text-xs">
                                <Clock className="w-3 h-3" />
                                {formatTimestamp(note.videoTimestamp)}
                              </span>
                            )}
                            {note.emotion && (
                              <span className={cn("flex items-center gap-1 text-xs", emotion.color)}>
                                <EmotionIcon className="w-3 h-3" />
                                {emotion.label}
                              </span>
                            )}
                          </div>
                          <p className="text-text-primary whitespace-pre-wrap">{note.content}</p>
                        </div>
                        <div className="flex items-center gap-2 ml-4">
                          <button
                            onClick={() => handleEditNote(note)}
                            className="p-2 hover:bg-slate-100 rounded-lg transition-all"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4 text-text-muted hover:text-text-primary" />
                          </button>
                          <button
                            onClick={() => handleDeleteNote(note.id)}
                            className="p-2 hover:bg-slate-100 rounded-lg transition-all"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4 text-text-muted hover:text-red-400" />
                          </button>
                        </div>
                      </div>

                      {/* Tags */}
                      {note.tags && note.tags.length > 0 && (
                        <div className="flex items-center gap-2 mb-3">
                          <Tag className="w-3 h-3 text-text-muted" />
                          <div className="flex flex-wrap gap-1">
                            {note.tags.map(tag => (
                              <span
                                key={tag}
                                className="px-2 py-0.5 bg-surface-1 text-text-muted rounded text-xs"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Footer */}
                      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                        <div className="flex items-center gap-2 text-text-muted text-xs">
                          <Calendar className="w-3 h-3" />
                          <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                          {note.updatedAt && note.updatedAt !== note.createdAt && (
                            <span>• Updated {new Date(note.updatedAt).toLocaleDateString()}</span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {/* Empty State */}
              {filteredNotes.length === 0 && (
                <div className="text-center py-12">
                  <BookOpen className="w-16 h-16 text-text-muted mx-auto mb-4" />
                  <p className="text-text-muted">
                    {searchQuery || selectedMission !== 'all' || selectedTag !== 'all'
                      ? 'No notes match your filters'
                      : 'No notes yet. Start by creating your first note!'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LearningJournal;
