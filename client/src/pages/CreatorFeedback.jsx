import React, { useEffect, useState } from 'react';
import { GameLayer } from '../components/game/GameLayer';
import Sidebar from '../components/layout/Sidebar';
import { creatorAPI } from '../api';

export default function CreatorFeedback({ user, onNavigate, submissionId }) {
  const [missions, setMissions] = useState([]);
  const [selectedId, setSelectedId] = useState(submissionId || '');
  const [loading, setLoading] = useState(true);
  const [payload, setPayload] = useState(null);

  useEffect(() => {
    const loadMissions = async () => {
      try {
        const response = await creatorAPI.getMySubmissions({ status: 'all' });
        const list = response.data?.data || [];
        setMissions(list);
        if (!selectedId && list[0]?.id) setSelectedId(list[0].id);
      } catch (error) {
        console.error('Failed to load creator submissions:', error);
      }
    };
    loadMissions();
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setLoading(false);
      return;
    }
    const loadFeedback = async () => {
      try {
        setLoading(true);
        const response = await creatorAPI.getSubmissionFeedback(selectedId);
        setPayload(response.data?.data || null);
      } catch (error) {
        console.error('Failed to load feedback:', error);
        setPayload(null);
      } finally {
        setLoading(false);
      }
    };
    loadFeedback();
  }, [selectedId]);

  const handleResubmit = async () => {
    if (!selectedId) return;
    try {
      await creatorAPI.resubmitSubmission(selectedId, {});
      await creatorAPI.getSubmissionFeedback(selectedId);
      onNavigate('creator-submissions');
    } catch (error) {
      console.error('Failed to resubmit from feedback page:', error);
    }
  };

  return (
    <GameLayer user={user}>
      <div className="flex min-h-screen">
        <Sidebar user={user} onNavigate={onNavigate} activeItem="creator-feedback" />
        <main className="flex-1 p-6 overflow-y-auto">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Creator Feedback</h1>
          <p className="text-text-muted mb-6">Review admin comments and resubmit updated content.</p>

          <div className="bg-surface/40 border border-border/60 rounded-xl p-4 mb-6">
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
            >
              <option value="">Select submission</option>
              {missions.map((mission) => (
                <option key={mission.id} value={mission.id}>
                  {mission.title} ({mission.workflowStatus})
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          ) : !payload ? (
            <p className="text-text-muted">No feedback data available.</p>
          ) : (
            <div className="space-y-4">
              <div className="bg-surface/40 border border-border/60 rounded-xl p-5">
                <p className="text-text-primary text-lg font-semibold mb-1">{payload.mission?.title}</p>
                <p className="text-text-muted text-sm capitalize">Status: {payload.mission?.workflowStatus}</p>
              </div>
              {(payload.comments || []).map((comment) => (
                <div key={comment.id} className="bg-surface/40 border border-border/60 rounded-xl p-4">
                  <p className="text-text-primary">{comment.comment}</p>
                  <p className="text-text-muted text-sm mt-2">
                    Issue: {comment.issueType} | Severity: {comment.severity}
                    {typeof comment.timestampSec === 'number' ? ` | Timestamp: ${comment.timestampSec}s` : ''}
                  </p>
                </div>
              ))}
              <button
                onClick={handleResubmit}
                className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white font-semibold"
              >
                Resubmit Mission
              </button>
            </div>
          )}
        </main>
      </div>
    </GameLayer>
  );
}
