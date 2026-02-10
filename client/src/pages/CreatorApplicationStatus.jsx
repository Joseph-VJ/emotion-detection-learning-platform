import React, { useEffect, useState } from 'react';
import { GameLayer } from '../components/game/GameLayer';
import Sidebar from '../components/layout/Sidebar';
import { creatorAPI } from '../api';

const statusMeta = {
  pending: { label: 'In Review', tone: 'text-amber-300 bg-amber-500/20' },
  approved: { label: 'Approved', tone: 'text-emerald-300 bg-emerald-500/20' },
  rejected: { label: 'Revision Required', tone: 'text-red-300 bg-red-500/20' },
};

export default function CreatorApplicationStatus({ user, onNavigate }) {
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await creatorAPI.getApplication();
        setApplication(response.data?.data || null);
      } catch (error) {
        console.error('Failed to load creator application status:', error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const status = application?.status || 'pending';
  const meta = statusMeta[status] || statusMeta.pending;

  return (
    <GameLayer user={user}>
      <div className="flex min-h-screen">
        <Sidebar user={user} onNavigate={onNavigate} activeItem="creator-application-status" />
        <main className="flex-1 p-6 overflow-y-auto">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Creator Application Status</h1>
          <p className="text-text-muted mb-6">Track the current review state of your creator onboarding request.</p>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          ) : !application ? (
            <div className="bg-surface/40 border border-border/60 rounded-xl p-6">
              <p className="text-text-muted mb-4">No creator application found.</p>
              <button
                onClick={() => onNavigate('creator-application')}
                className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white font-semibold"
              >
                Apply Now
              </button>
            </div>
          ) : (
            <div className="bg-surface/40 border border-border/60 rounded-xl p-6 max-w-3xl">
              <div className="flex items-center justify-between mb-4">
                <p className="text-text-primary text-lg font-semibold">Current State</p>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${meta.tone}`}>{meta.label}</span>
              </div>

              <div className="space-y-3 text-sm">
                <p className="text-text-muted">Primary Stack: <span className="text-text-primary">{application.primaryStack}</span></p>
                <p className="text-text-muted">Portfolio: <span className="text-text-primary">{application.portfolioUrl}</span></p>
                <p className="text-text-muted">Submitted: <span className="text-text-primary">{new Date(application.createdAt).toLocaleString()}</span></p>
                {application.reviewedAt && (
                  <p className="text-text-muted">Reviewed: <span className="text-text-primary">{new Date(application.reviewedAt).toLocaleString()}</span></p>
                )}
              </div>

              {application.adminFeedback && (
                <div className="mt-5 p-4 rounded-lg bg-surface/60 border border-border/50">
                  <p className="text-text-primary font-semibold mb-1">Admin Feedback</p>
                  <p className="text-text-muted">{application.adminFeedback}</p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </GameLayer>
  );
}
