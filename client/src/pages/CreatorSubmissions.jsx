import React, { useEffect, useState } from 'react';
import { GameLayer } from '../components/game/GameLayer';
import Sidebar from '../components/layout/Sidebar';
import { creatorAPI } from '../api';

const STATUS_OPTIONS = ['all', 'draft', 'pending_review', 'revision_required', 'published', 'rejected'];

export default function CreatorSubmissions({ user, onNavigate }) {
  const [status, setStatus] = useState('all');
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadSubmissions = async () => {
    try {
      setLoading(true);
      const response = await creatorAPI.getMySubmissions({ status });
      setSubmissions(response.data?.data || []);
    } catch (error) {
      console.error('Failed to load submissions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubmissions();
  }, [status]);

  const handleResubmit = async (submissionId) => {
    try {
      await creatorAPI.resubmitSubmission(submissionId, {});
      await loadSubmissions();
    } catch (error) {
      console.error('Failed to resubmit:', error);
    }
  };

  return (
    <GameLayer user={user}>
      <div className="flex min-h-screen">
        <Sidebar user={user} onNavigate={onNavigate} activeItem="creator-submissions" />
        <main className="flex-1 p-6 overflow-y-auto">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Creator Submissions</h1>
          <p className="text-text-muted mb-6">Track draft, review, and publishing workflow states.</p>

          <div className="mb-5">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          ) : submissions.length === 0 ? (
            <p className="text-text-muted">No submissions in this status.</p>
          ) : (
            <div className="space-y-3">
              {submissions.map((submission) => (
                <div key={submission.id} className="bg-surface/40 border border-border/60 rounded-xl p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-text-primary font-semibold">{submission.title}</p>
                    <p className="text-text-muted text-sm">
                      Status: <span className="capitalize">{submission.workflowStatus}</span> | Updated {new Date(submission.updatedAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => onNavigate('creator-feedback', { submissionId: submission.id })}
                      className="px-3 py-1 rounded-lg bg-surface/60 text-text-primary"
                    >
                      Feedback
                    </button>
                    {(submission.workflowStatus === 'revision_required' || submission.workflowStatus === 'rejected') && (
                      <button
                        onClick={() => handleResubmit(submission.id)}
                        className="px-3 py-1 rounded-lg bg-primary hover:bg-primary-hover text-white"
                      >
                        Resubmit
                      </button>
                    )}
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
