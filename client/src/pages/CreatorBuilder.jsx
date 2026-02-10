import React, { useState } from 'react';
import { GameLayer } from '../components/game/GameLayer';
import Sidebar from '../components/layout/Sidebar';
import { creatorAPI } from '../api';

const SUBJECTS = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'History', 'Geography', 'Literature'];
const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

export default function CreatorBuilder({ user, onNavigate }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    subject: SUBJECTS[0],
    difficulty: DIFFICULTIES[0],
    videoUrl: '/lesson1.mp4',
    duration: 1800,
    xpReward: 300,
    zone: 'forest',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const createMission = async (submitForReview) => {
    setSaving(true);
    setMessage('');
    try {
      const response = await creatorAPI.createMission({
        ...form,
        workflowStatus: submitForReview ? 'pending_review' : 'draft',
      });
      const mission = response.data?.data;
      if (submitForReview && mission?.id) {
        await creatorAPI.submitMissionForReview(mission.id);
      }
      setMessage(submitForReview ? 'Draft created and submitted for review.' : 'Draft saved.');
      if (submitForReview) {
        setTimeout(() => onNavigate('creator-submissions'), 800);
      }
    } catch (error) {
      setMessage(error.response?.data?.error || 'Failed to save draft.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <GameLayer user={user}>
      <div className="flex min-h-screen">
        <Sidebar user={user} onNavigate={onNavigate} activeItem="creator-builder" />
        <main className="flex-1 p-6 overflow-y-auto">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Creator Builder</h1>
          <p className="text-text-muted mb-6">Draft structured courses and push them to the review queue.</p>

          <div className="max-w-4xl bg-surface/40 border border-border/60 rounded-xl p-6 space-y-4">
            <input
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="Course title"
              className="w-full px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
            />
            <textarea
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Course summary"
              className="w-full px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary min-h-28"
            />
            <div className="grid md:grid-cols-3 gap-3">
              <select
                value={form.subject}
                onChange={(e) => setForm((prev) => ({ ...prev, subject: e.target.value }))}
                className="px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
              >
                {SUBJECTS.map((subject) => <option key={subject}>{subject}</option>)}
              </select>
              <select
                value={form.difficulty}
                onChange={(e) => setForm((prev) => ({ ...prev, difficulty: e.target.value }))}
                className="px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
              >
                {DIFFICULTIES.map((difficulty) => <option key={difficulty}>{difficulty}</option>)}
              </select>
              <input
                value={form.zone}
                onChange={(e) => setForm((prev) => ({ ...prev, zone: e.target.value }))}
                placeholder="Zone"
                className="px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
              />
            </div>
            <div className="grid md:grid-cols-3 gap-3">
              <input
                value={form.videoUrl}
                onChange={(e) => setForm((prev) => ({ ...prev, videoUrl: e.target.value }))}
                placeholder="/uploads/videos/..."
                className="px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
              />
              <input
                type="number"
                min="60"
                value={form.duration}
                onChange={(e) => setForm((prev) => ({ ...prev, duration: Number(e.target.value) }))}
                className="px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
              />
              <input
                type="number"
                min="0"
                value={form.xpReward}
                onChange={(e) => setForm((prev) => ({ ...prev, xpReward: Number(e.target.value) }))}
                className="px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => createMission(false)}
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-surface/70 hover:bg-surface text-text-primary font-semibold disabled:opacity-50"
              >
                Save Draft
              </button>
              <button
                onClick={() => createMission(true)}
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white font-semibold disabled:opacity-50"
              >
                Submit For Review
              </button>
            </div>
            {message && <p className="text-text-muted text-sm">{message}</p>}
          </div>
        </main>
      </div>
    </GameLayer>
  );
}
