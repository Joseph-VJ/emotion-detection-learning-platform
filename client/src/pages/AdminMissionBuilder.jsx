import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Edit, Trash2, Save, X, Eye, EyeOff, Play,
  Upload, Image as ImageIcon, FileVideo, Tag as TagIcon,
  Target, Award, Globe, CheckCircle, AlertCircle,
  ChevronDown, ChevronUp, Grid3X3, List, Search, Filter
} from 'lucide-react';
import { missionAPI, missionsAPI } from '../api';
import { cn } from '../lib/utils';

/**
 * Admin Mission Builder - Create and manage missions
 * Features:
 * - Create/edit/delete missions
 * - Video URL and thumbnail
 * - Difficulty levels
 * - XP and coin rewards
 * - Prerequisites
 * - Quest map placement
 * - Active/inactive toggle
 * - Preview mission
 */
export function AdminMissionBuilder({ user, onNavigate, onLogout }) {
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMission, setSelectedMission] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // grid or list
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('all');
  const [filterSubject, setFilterSubject] = useState('all');
  const [filterZone, setFilterZone] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subject: 'Mathematics',
    difficulty: 'Beginner',
    videoUrl: '',
    thumbnailUrl: '',
    duration: 0,
    xpReward: 100,
    coinReward: 10,
    prerequisites: [],
    zone: 'forest',
    isBossMission: false,
    positionX: 0,
    positionY: 0,
    secretPath: false,
    secretRequirement: null,
    isActive: true,
  });

  // Fetch missions
  useEffect(() => {
    const fetchMissions = async () => {
      try {
        setLoading(true);
        const res = await missionsAPI.getAll({ includeInactive: true });
        const data = res.data?.missions || res.data?.data || [];
        setMissions(data);
      } catch (error) {
        console.error('Failed to fetch missions:', error);
        setMissions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMissions();
  }, []);

  // Handle create/update mission
  const handleSave = async () => {
    try {
      setSaving(true);

      if (selectedMission) {
        // Update existing
        await missionsAPI.update(selectedMission.id, formData);
        setMissions(prev =>
          prev.map(m => m.id === selectedMission.id ? { ...m, ...formData } : m)
        );
      } else {
        // Create new
        const res = await missionsAPI.create(formData);
        const newMission = res.data?.mission || res.data?.data;
        setMissions(prev => [...prev, newMission]);
      }

      setIsEditing(false);
      setSelectedMission(null);
      resetForm();
    } catch (error) {
      console.error('Failed to save mission:', error);
      alert('Failed to save mission. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  // Handle delete mission
  const handleDelete = async (missionId) => {
    if (!confirm('Are you sure you want to delete this mission?')) return;

    try {
      await missionsAPI.delete(missionId);
      setMissions(prev => prev.filter(m => m.id !== missionId));
      if (selectedMission?.id === missionId) {
        setSelectedMission(null);
        setIsEditing(false);
      }
    } catch (error) {
      console.error('Failed to delete mission:', error);
      alert('Failed to delete mission. Please try again.');
    }
  };

  // Handle edit
  const handleEdit = (mission) => {
    setSelectedMission(mission);
    setFormData({
      title: mission.title || '',
      description: mission.description || '',
      subject: mission.subject || 'Mathematics',
      difficulty: mission.difficulty || 'Beginner',
      videoUrl: mission.videoUrl || '',
      thumbnailUrl: mission.thumbnailUrl || '',
      duration: mission.duration || 0,
      xpReward: mission.xpReward || 100,
      coinReward: mission.coinReward || 0,
      prerequisites: mission.prerequisites || [],
      zone: mission.zone || 'forest',
      isBossMission: mission.isBossMission || false,
      positionX: mission.positionX || 0,
      positionY: mission.positionY || 0,
      secretPath: mission.secretPath || false,
      secretRequirement: mission.secretRequirement || null,
      isActive: mission.isActive !== false,
    });
    setIsEditing(true);
  };

  // Toggle active status
  const handleToggleActive = async (mission) => {
    try {
      await missionsAPI.update(mission.id, { isActive: !mission.isActive });
      setMissions(prev =>
        prev.map(m => m.id === mission.id ? { ...m, isActive: !m.isActive } : m)
      );
    } catch (error) {
      console.error('Failed to toggle mission:', error);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      subject: 'Mathematics',
      difficulty: 'Beginner',
      videoUrl: '',
      thumbnailUrl: '',
      duration: 0,
      xpReward: 100,
      coinReward: 10,
      prerequisites: [],
      zone: 'forest',
      isBossMission: false,
      positionX: 0,
      positionY: 0,
      secretPath: false,
      secretRequirement: null,
      isActive: true,
    });
  };

  // Filter missions
  const filteredMissions = missions.filter(mission => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      if (!mission.title?.toLowerCase().includes(query) && !mission.description?.toLowerCase().includes(query)) {
        return false;
      }
    }
    if (filterDifficulty !== 'all' && mission.difficulty !== filterDifficulty) return false;
    if (filterSubject !== 'all' && mission.subject !== filterSubject) return false;
    if (filterZone !== 'all' && mission.zone !== filterZone) return false;
    if (filterStatus === 'active' && !mission.isActive) return false;
    if (filterStatus === 'inactive' && mission.isActive) return false;

    return true;
  });

  // Get unique values for filters
  const subjects = [...new Set(missions.map(m => m.subject))];
  const zones = [...new Set(missions.map(m => m.zone))];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
          <p className="text-text-muted">Loading Mission Builder...</p>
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
                <Target className="w-8 h-8 text-warning" />
                Mission Builder
              </h1>
              <p className="text-text-muted text-sm mt-1">Create and manage learning missions</p>
            </div>
            <div className="flex items-center gap-2">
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
              <p className="text-2xl font-bold text-text-primary">{missions.length}</p>
              <p className="text-text-muted text-xs">Total Missions</p>
            </div>
            <div className="glass-panel rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-green-400">{missions.filter(m => m.isActive).length}</p>
              <p className="text-text-muted text-xs">Active</p>
            </div>
            <div className="glass-panel rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-gray-400">{missions.filter(m => !m.isActive).length}</p>
              <p className="text-text-muted text-xs">Inactive</p>
            </div>
            <div className="glass-panel rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-warning">{missions.filter(m => m.isBossMission).length}</p>
              <p className="text-text-muted text-xs">Boss Missions</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Main Content */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="glass-panel rounded-xl border border-slate-200 p-4 mb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {/* Search */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search missions..."
                      className="pl-9 pr-4 py-2 bg-surface-1 border border-slate-200 rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:border-primary text-sm"
                    />
                  </div>

                  {/* Difficulty Filter */}
                  <select
                    value={filterDifficulty}
                    onChange={(e) => setFilterDifficulty(e.target.value)}
                    className="px-3 py-2 bg-surface-1 border border-slate-200 rounded-lg text-text-primary text-sm focus:outline-none focus:border-primary"
                  >
                    <option value="all">All Difficulties</option>
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Expert">Expert</option>
                  </select>

                  {/* Subject Filter */}
                  <select
                    value={filterSubject}
                    onChange={(e) => setFilterSubject(e.target.value)}
                    className="px-3 py-2 bg-surface-1 border border-slate-200 rounded-lg text-text-primary text-sm focus:outline-none focus:border-primary"
                  >
                    <option value="all">All Subjects</option>
                    {subjects.map(subject => (
                      <option key={subject} value={subject}>{subject}</option>
                    ))}
                  </select>

                  {/* Zone Filter */}
                  <select
                    value={filterZone}
                    onChange={(e) => setFilterZone(e.target.value)}
                    className="px-3 py-2 bg-surface-1 border border-slate-200 rounded-lg text-text-primary text-sm focus:outline-none focus:border-primary"
                  >
                    <option value="all">All Zones</option>
                    {zones.map(zone => (
                      <option key={zone} value={zone}>{zone}</option>
                    ))}
                  </select>

                  {/* Status Filter */}
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-3 py-2 bg-surface-1 border border-slate-200 rounded-lg text-text-primary text-sm focus:outline-none focus:border-primary"
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>

                  {/* View Toggle */}
                  <div className="flex bg-surface-1 rounded-lg p-1 border border-slate-200">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={cn(
                        "p-2 rounded transition-all",
                        viewMode === 'grid' ? "bg-primary text-white" : "text-text-muted hover:text-text-primary"
                      )}
                    >
                      <Grid3X3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={cn(
                        "p-2 rounded transition-all",
                        viewMode === 'list' ? "bg-primary text-white" : "text-text-muted hover:text-text-primary"
                      )}
                    >
                      <List className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Create Button */}
                <button
                  onClick={() => {
                    setIsEditing(true);
                    setSelectedMission(null);
                    resetForm();
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-primary to-cobalt-light text-white rounded-lg font-medium transition-all flex items-center gap-2 hover:scale-105"
                >
                  <Plus className="w-4 h-4" />
                  New Mission
                </button>
              </div>
            </div>

            {/* Mission List */}
            <div className={cn(
              viewMode === 'grid'
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                : "space-y-3"
            )}>
              {filteredMissions.map((mission) => (
                <motion.div
                  key={mission.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={cn(
                    "glass-panel rounded-xl border-2 transition-all cursor-pointer",
                    mission.isActive ? "border-slate-200" : "border-red-500/50 opacity-60"
                  )}
                >
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {mission.isBossMission && (
                            <Award className="w-5 h-5 text-warning" />
                          )}
                          <h3 className="text-text-primary font-semibold">{mission.title}</h3>
                        </div>
                        <p className="text-text-muted text-sm line-clamp-2">{mission.description}</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleActive(mission);
                        }}
                        className={cn(
                          "p-2 rounded-lg transition-all",
                          mission.isActive
                            ? "text-green-400 hover:bg-green-400/20"
                            : "text-red-400 hover:bg-red-400/20"
                        )}
                        title={mission.isActive ? 'Deactivate' : 'Activate'}
                      >
                        {mission.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-3 text-xs">
                      <span className="px-2 py-1 bg-primary/20 text-primary rounded">
                        {mission.subject}
                      </span>
                      <span className={cn(
                        "px-2 py-1 rounded",
                        mission.difficulty === 'Beginner' && "bg-green-500/20 text-green-400",
                        mission.difficulty === 'Intermediate' && "bg-yellow-500/20 text-yellow-400",
                        mission.difficulty === 'Advanced' && "bg-orange-500/20 text-orange-400",
                        mission.difficulty === 'Expert' && "bg-red-500/20 text-red-400"
                      )}>
                        {mission.difficulty}
                      </span>
                      <span className="px-2 py-1 bg-cobalt-subtle text-cobalt rounded">
                        {mission.zone}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-text-muted mb-3">
                      <span>{mission.duration} mins</span>
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1 text-warning">
                          <Award className="w-3 h-3" />
                          {mission.xpReward} XP
                        </span>
                        <span className="flex items-center gap-1 text-yellow-400">
                          <Target className="w-3 h-3" />
                          {mission.coinReward || 0}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(mission);
                        }}
                        className="flex-1 py-2 bg-surface-1 hover:bg-surface-2 text-text-primary rounded-lg transition-all interactive text-sm flex items-center justify-center gap-1"
                      >
                        <Edit className="w-3 h-3" />
                        Edit
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(mission.id);
                        }}
                        className="flex-1 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-all text-sm flex items-center justify-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        Delete
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {filteredMissions.length === 0 && (
              <div className="text-center py-12">
                <Target className="w-16 h-16 text-text-muted mx-auto mb-4" />
                <p className="text-text-muted">No missions found</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Editor Modal */}
      <AnimatePresence>
        {isEditing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
            onClick={() => setIsEditing(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel rounded-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] overflow-y-auto"
            >
              <div className="sticky top-0 bg-surface-1/90 backdrop-blur-sm border-b border-slate-200 p-4 flex items-center justify-between z-10">
                <h2 className="text-xl font-bold text-text-primary">
                  {selectedMission ? 'Edit Mission' : 'New Mission'}
                </h2>
                <button
                  onClick={() => setIsEditing(false)}
                  className="p-2 hover:bg-slate-100 rounded-lg transition-all"
                >
                  <X className="w-5 h-5 text-text-muted" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                {/* Title */}
                <div>
                  <label className="block text-text-primary font-medium mb-2">Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-4 py-3 bg-surface-1 border border-slate-200 rounded-xl text-text-primary focus:outline-none focus:border-primary"
                    placeholder="Mission title"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-text-primary font-medium mb-2">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 bg-surface-1 border border-slate-200 rounded-xl text-text-primary focus:outline-none focus:border-primary resize-none"
                    placeholder="Brief description..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Subject */}
                  <div>
                    <label className="block text-text-primary font-medium mb-2">Subject</label>
                    <select
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-4 py-3 bg-surface-1 border border-slate-200 rounded-xl text-text-primary focus:outline-none focus:border-primary"
                    >
                      <option>Mathematics</option>
                      <option>Physics</option>
                      <option>Chemistry</option>
                      <option>Biology</option>
                      <option>Computer Science</option>
                      <option>History</option>
                      <option>Geography</option>
                      <option>Literature</option>
                    </select>
                  </div>

                  {/* Difficulty */}
                  <div>
                    <label className="block text-text-primary font-medium mb-2">Difficulty</label>
                    <select
                      value={formData.difficulty}
                      onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                      className="w-full px-4 py-3 bg-surface-1 border border-slate-200 rounded-xl text-text-primary focus:outline-none focus:border-primary"
                    >
                      <option>Beginner</option>
                      <option>Intermediate</option>
                      <option>Advanced</option>
                      <option>Expert</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Duration */}
                  <div>
                    <label className="block text-text-primary font-medium mb-2">Duration (minutes)</label>
                    <input
                      type="number"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-3 bg-surface-1 border border-slate-200 rounded-xl text-text-primary focus:outline-none focus:border-primary"
                      placeholder="30"
                    />
                  </div>

                  {/* Zone */}
                  <div>
                    <label className="block text-text-primary font-medium mb-2">Quest Zone</label>
                    <select
                      value={formData.zone}
                      onChange={(e) => setFormData({ ...formData, zone: e.target.value })}
                      className="w-full px-4 py-3 bg-surface-1 border border-slate-200 rounded-xl text-text-primary focus:outline-none focus:border-primary"
                    >
                      <option value="forest">Forest Zone</option>
                      <option value="mountain">Mountain Zone</option>
                      <option value="sky">Sky Zone</option>
                      <option value="dark">Dark Zone</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* XP Reward */}
                  <div>
                    <label className="block text-text-primary font-medium mb-2">XP Reward</label>
                    <input
                      type="number"
                      value={formData.xpReward}
                      onChange={(e) => setFormData({ ...formData, xpReward: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-3 bg-surface-1 border border-slate-200 rounded-xl text-text-primary focus:outline-none focus:border-primary"
                      placeholder="100"
                    />
                  </div>

                  {/* Coin Reward */}
                  <div>
                    <label className="block text-text-primary font-medium mb-2">Coin Reward</label>
                    <input
                      type="number"
                      value={formData.coinReward}
                      onChange={(e) => setFormData({ ...formData, coinReward: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-3 bg-surface-1 border border-slate-200 rounded-xl text-text-primary focus:outline-none focus:border-primary"
                      placeholder="10"
                    />
                  </div>
                </div>

                {/* Video URL */}
                <div>
                  <label className="block text-text-primary font-medium mb-2">Video URL</label>
                  <input
                    type="text"
                    value={formData.videoUrl}
                    onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                    className="w-full px-4 py-3 bg-surface-1 border border-slate-200 rounded-xl text-text-primary focus:outline-none focus:border-primary"
                    placeholder="/videos/lesson1.mp4"
                  />
                </div>

                {/* Thumbnail URL */}
                <div>
                  <label className="block text-text-primary font-medium mb-2">Thumbnail URL</label>
                  <input
                    type="text"
                    value={formData.thumbnailUrl}
                    onChange={(e) => setFormData({ ...formData, thumbnailUrl: e.target.value })}
                    className="w-full px-4 py-3 bg-surface-1 border border-slate-200 rounded-xl text-text-primary focus:outline-none focus:border-primary"
                    placeholder="/thumbnails/lesson1.jpg"
                  />
                </div>

                {/* Quest Map Position */}
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-text-primary font-medium mb-2">Position X</label>
                    <input
                      type="number"
                      value={formData.positionX}
                      onChange={(e) => setFormData({ ...formData, positionX: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-3 bg-surface-1 border border-slate-200 rounded-xl text-text-primary focus:outline-none focus:border-primary"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="block text-text-primary font-medium mb-2">Position Y</label>
                    <input
                      type="number"
                      value={formData.positionY}
                      onChange={(e) => setFormData({ ...formData, positionY: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-3 bg-surface-1 border border-slate-200 rounded-xl text-text-primary focus:outline-none focus:border-primary"
                      placeholder="0"
                    />
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isBossMission}
                        onChange={(e) => setFormData({ ...formData, isBossMission: e.target.checked })}
                        className="w-5 h-5 rounded"
                      />
                      <span className="text-text-primary font-medium">Boss Mission</span>
                    </label>
                  </div>
                </div>

                {/* Active Status */}
                <div className="flex items-center justify-between p-4 bg-surface-1/50 rounded-xl">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      className="w-5 h-5 rounded"
                    />
                    <span className="text-text-primary font-medium">Active Mission</span>
                  </div>
                  <span className="text-text-muted text-sm">
                    {formData.isActive ? 'Visible to students' : 'Hidden from students'}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4 border-t border-slate-200">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="flex-1 py-3 bg-surface-1 hover:bg-surface-2 text-text-primary rounded-xl font-medium transition-all interactive"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving || !formData.title}
                    className={cn(
                      "flex-1 py-3 bg-gradient-to-r from-primary to-cobalt-light text-white rounded-xl font-medium transition-all flex items-center justify-center gap-2",
                      (saving || !formData.title) && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    {saving ? 'Saving...' : (
                      <>
                        <Save className="w-5 h-5" />
                        Save Mission
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AdminMissionBuilder;
