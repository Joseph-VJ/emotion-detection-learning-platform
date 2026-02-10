import React, { useState } from 'react';
import { creatorAPI } from '../api';
import Sidebar from '../components/layout/Sidebar';
import GameLayer from '../components/game/GameLayer';
import VideoUploader from '../components/video/VideoUploader';

const SUBJECTS = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'History', 'Geography', 'Literature'];
const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

function CreatorCourseUpload({ user, onNavigate, onLogout }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subject: SUBJECTS[0],
    difficulty: 'Beginner',
    duration: '',
    xpReward: 100,
    prerequisites: []
  });
  const [videoData, setVideoData] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleVideoUpload = async (file) => {
    if (!file) {
      setVideoData(null);
      return { success: false };
    }

    try {
      const response = await creatorAPI.uploadVideo(file);
      if (response.data.success) {
        setVideoData(response.data.data);
        return { success: true, data: response.data.data };
      }
      return { success: false, error: 'Upload failed' };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || 'Upload failed' };
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    // Validation
    if (!formData.title.trim()) {
      setError('Please enter a course title');
      return;
    }

    if (!formData.description.trim()) {
      setError('Please enter a course description');
      return;
    }

    if (!videoData) {
      setError('Please upload a video file');
      return;
    }

    if (!formData.duration || parseInt(formData.duration) <= 0) {
      setError('Please enter a valid duration (in minutes)');
      return;
    }

    setUploading(true);

    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        subject: formData.subject,
        difficulty: formData.difficulty,
        videoUrl: videoData.path,
        duration: parseInt(formData.duration) * 60, // Convert to seconds
        xpReward: parseInt(formData.xpReward),
        prerequisites: formData.prerequisites
      };

      const response = await creatorAPI.createMission(payload);

      if (response.data.success) {
        setSuccess(true);
        // Reset form
        setFormData({
          title: '',
          description: '',
          subject: SUBJECTS[0],
          difficulty: 'Beginner',
          duration: '',
          xpReward: 100,
          prerequisites: []
        });
        setVideoData(null);

        // Redirect to content page after 2 seconds
        setTimeout(() => {
          onNavigate('creator-content');
        }, 2000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create course');
    } finally {
      setUploading(false);
    }
  };

  return (
    <GameLayer user={user}>
      <div className="flex min-h-screen">
        <Sidebar user={user} onNavigate={onNavigate} />

        <div className="flex-1 flex flex-col">
          <main className="flex-1 p-6 overflow-y-auto">
            {/* Header */}
            <div className="mb-8">
              <button
                onClick={() => onNavigate('creator-dashboard')}
                className="text-text-muted hover:text-text-primary mb-4 flex items-center gap-2 text-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Dashboard
              </button>
              <h1 className="text-3xl font-bold text-text-primary mb-2">Upload New Course</h1>
              <p className="text-text-muted">Create a new video course for students</p>
            </div>

            <div className="max-w-4xl">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Course Title */}
                <div>
                  <label className="block text-text-primary font-medium mb-2">Course Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g., Introduction to Python Programming"
                    className="w-full px-4 py-3 bg-surface/50 border border-border/50 rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-primary transition-colors"
                    disabled={uploading}
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-text-primary font-medium mb-2">Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Describe what students will learn in this course..."
                    rows={4}
                    className="w-full px-4 py-3 bg-surface/50 border border-border/50 rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-primary transition-colors resize-none"
                    disabled={uploading}
                  />
                </div>

                {/* Subject & Difficulty */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-text-primary font-medium mb-2">Subject *</label>
                    <select
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-surface/50 border border-border/50 rounded-xl text-text-primary focus:outline-none focus:border-primary transition-colors"
                      disabled={uploading}
                    >
                      {SUBJECTS.map(subject => (
                        <option key={subject} value={subject}>{subject}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-text-primary font-medium mb-2">Difficulty Level *</label>
                    <select
                      name="difficulty"
                      value={formData.difficulty}
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-surface/50 border border-border/50 rounded-xl text-text-primary focus:outline-none focus:border-primary transition-colors"
                      disabled={uploading}
                    >
                      {DIFFICULTIES.map(diff => (
                        <option key={diff} value={diff}>{diff}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Duration & XP Reward */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-text-primary font-medium mb-2">Duration (minutes) *</label>
                    <input
                      type="number"
                      name="duration"
                      value={formData.duration}
                      onChange={handleChange}
                      placeholder="e.g., 30"
                      min="1"
                      className="w-full px-4 py-3 bg-surface/50 border border-border/50 rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-primary transition-colors"
                      disabled={uploading}
                    />
                  </div>

                  <div>
                    <label className="block text-text-primary font-medium mb-2">XP Reward *</label>
                    <input
                      type="number"
                      name="xpReward"
                      value={formData.xpReward}
                      onChange={handleChange}
                      min="0"
                      max="10000"
                      className="w-full px-4 py-3 bg-surface/50 border border-border/50 rounded-xl text-text-primary focus:outline-none focus:border-primary transition-colors"
                      disabled={uploading}
                    />
                    <p className="text-text-muted text-xs mt-1">Students will earn this much XP upon completion</p>
                  </div>
                </div>

                {/* Video Upload */}
                <div>
                  <label className="block text-text-primary font-medium mb-2">Course Video *</label>
                  <VideoUploader onVideoUpload={handleVideoUpload} existingVideo={videoData} />
                </div>

                {/* Error Message */}
                {error && (
                  <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <p className="text-red-400">{error}</p>
                  </div>
                )}

                {/* Success Message */}
                {success && (
                  <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-xl">
                    <p className="text-green-400">✓ Course created successfully! Redirecting...</p>
                  </div>
                )}

                {/* Submit Button */}
                <div className="flex items-center gap-4">
                  <button
                    type="submit"
                    disabled={uploading}
                    className="px-8 py-3 bg-gradient-to-r from-primary to-primary-hover rounded-xl text-white font-semibold hover:shadow-lg hover:shadow-primary/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {uploading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Creating Course...
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Publish Course
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('creator-dashboard')}
                    disabled={uploading}
                    className="px-6 py-3 bg-surface/30 hover:bg-surface/50 rounded-xl text-text-primary font-medium transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </main>
        </div>
      </div>
    </GameLayer>
  );
}

export default CreatorCourseUpload;
