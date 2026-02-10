import React, { useState } from 'react';
import { GameLayer } from '../components/game/GameLayer';
import Sidebar from '../components/layout/Sidebar';
import { creatorAPI } from '../api';

export default function CreatorApplication({ user, onNavigate }) {
  const [form, setForm] = useState({
    portfolioUrl: '',
    linkedinUrl: '',
    primaryStack: 'Full Stack JavaScript',
    bio: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    try {
      setLoading(true);
      await creatorAPI.submitApplication(form);
      setMessage('Application submitted successfully. Redirecting to status page...');
      setTimeout(() => onNavigate('creator-application-status'), 900);
    } catch (error) {
      setMessage(error.response?.data?.error || 'Failed to submit application.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <GameLayer user={user}>
      <div className="flex min-h-screen">
        <Sidebar user={user} onNavigate={onNavigate} activeItem="creator-application" />
        <main className="flex-1 p-6 overflow-y-auto">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Creator Application</h1>
          <p className="text-text-muted mb-6">Apply to become a verified EduQuest content creator.</p>

          <form onSubmit={handleSubmit} className="max-w-3xl bg-surface/40 border border-border/60 rounded-xl p-6 space-y-4">
            <div>
              <label className="block text-text-primary text-sm mb-2">Portfolio URL</label>
              <input
                type="url"
                value={form.portfolioUrl}
                onChange={(e) => setForm((prev) => ({ ...prev, portfolioUrl: e.target.value }))}
                className="w-full px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
                required
              />
            </div>
            <div>
              <label className="block text-text-primary text-sm mb-2">LinkedIn URL (optional)</label>
              <input
                type="url"
                value={form.linkedinUrl}
                onChange={(e) => setForm((prev) => ({ ...prev, linkedinUrl: e.target.value }))}
                className="w-full px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
              />
            </div>
            <div>
              <label className="block text-text-primary text-sm mb-2">Primary Stack</label>
              <select
                value={form.primaryStack}
                onChange={(e) => setForm((prev) => ({ ...prev, primaryStack: e.target.value }))}
                className="w-full px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
              >
                <option>Full Stack JavaScript</option>
                <option>Python & AI/ML</option>
                <option>Cloud Architecture</option>
                <option>Data Science</option>
              </select>
            </div>
            <div>
              <label className="block text-text-primary text-sm mb-2">Bio</label>
              <textarea
                value={form.bio}
                onChange={(e) => setForm((prev) => ({ ...prev, bio: e.target.value }))}
                className="w-full px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary min-h-28"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white font-semibold disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Application'}
            </button>
            {message && <p className="text-text-muted text-sm">{message}</p>}
          </form>
        </main>
      </div>
    </GameLayer>
  );
}
