import React, { useEffect, useState } from 'react';
import { GameLayer } from '../components/game/GameLayer';
import Sidebar from '../components/layout/Sidebar';
import { adminAPI } from '../api';

export default function AdminCreatorApplications({ user, onNavigate }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [feedback, setFeedback] = useState({});

  const loadApplications = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getCreatorApplications({
        status: status || undefined,
      });
      setApplications(response.data?.data || []);
    } catch (error) {
      console.error('Failed to load creator applications:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, [status]);

  const review = async (applicationId, decision) => {
    try {
      await adminAPI.reviewCreatorApplication(applicationId, {
        status: decision,
        adminFeedback: feedback[applicationId] || '',
      });
      await loadApplications();
    } catch (error) {
      console.error('Failed to review application:', error);
    }
  };

  return (
    <GameLayer user={user}>
      <div className="flex min-h-screen">
        <Sidebar user={user} onNavigate={onNavigate} activeItem="admin-creator-apps" />
        <main className="flex-1 p-6 overflow-y-auto">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Creator Applications</h1>
          <p className="text-text-muted mb-6">Review creator onboarding requests and assign approval decisions.</p>

          <div className="mb-5">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
            >
              <option value="">All</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          ) : applications.length === 0 ? (
            <p className="text-text-muted">No creator applications found.</p>
          ) : (
            <div className="space-y-4">
              {applications.map((application) => (
                <div key={application.id} className="bg-surface/40 border border-border/60 rounded-xl p-4">
                  <p className="text-text-primary font-semibold">{application.user?.name || 'Unknown User'}</p>
                  <p className="text-text-muted text-sm mb-1">{application.user?.email}</p>
                  <p className="text-text-muted text-sm mb-1">Stack: {application.primaryStack}</p>
                  <p className="text-text-muted text-sm mb-3">Portfolio: {application.portfolioUrl}</p>
                  <p className="text-text-muted text-xs capitalize mb-3">Current status: {application.status}</p>
                  <textarea
                    value={feedback[application.id] || ''}
                    onChange={(e) => setFeedback((prev) => ({ ...prev, [application.id]: e.target.value }))}
                    placeholder="Admin feedback"
                    className="w-full px-3 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary min-h-20 mb-3"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => review(application.id, 'approved')}
                      className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-text-primary"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => review(application.id, 'rejected')}
                      className="px-3 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </GameLayer>
  );
}
