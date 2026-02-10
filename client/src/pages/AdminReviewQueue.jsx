import React, { useEffect, useState } from 'react';
import { GameLayer } from '../components/game/GameLayer';
import Sidebar from '../components/layout/Sidebar';
import { adminAPI } from '../api';

export default function AdminReviewQueue({ user, onNavigate }) {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentDraft, setCommentDraft] = useState({});

  const loadQueue = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getReviewQueue({ status: 'all' });
      setQueue(response.data?.data || []);
    } catch (error) {
      console.error('Failed to load review queue:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const decide = async (missionId, decision) => {
    try {
      await adminAPI.reviewMissionDecision(missionId, decision);
      await loadQueue();
    } catch (error) {
      console.error('Failed to submit decision:', error);
    }
  };

  const submitComment = async (missionId) => {
    const text = commentDraft[missionId];
    if (!text) return;
    try {
      await adminAPI.addReviewComment(missionId, {
        issueType: 'content_quality',
        severity: 'medium',
        comment: text,
      });
      setCommentDraft((prev) => ({ ...prev, [missionId]: '' }));
      await loadQueue();
    } catch (error) {
      console.error('Failed to add review comment:', error);
    }
  };

  return (
    <GameLayer user={user}>
      <div className="flex min-h-screen">
        <Sidebar user={user} onNavigate={onNavigate} activeItem="admin-review-queue" />
        <main className="flex-1 p-6 overflow-y-auto">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Admin Review Queue</h1>
          <p className="text-text-muted mb-6">Review creator submissions and leave timestamped quality feedback.</p>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          ) : queue.length === 0 ? (
            <p className="text-text-muted">No missions waiting for review.</p>
          ) : (
            <div className="space-y-4">
              {queue.map((mission) => (
                <div key={mission.id} className="bg-surface/40 border border-border/60 rounded-xl p-4">
                  <p className="text-text-primary font-semibold">{mission.title}</p>
                  <p className="text-text-muted text-sm mb-1">Creator: {mission.creator?.name || mission.createdBy || 'Unknown'}</p>
                  <p className="text-text-muted text-sm mb-3 capitalize">Status: {mission.workflowStatus}</p>

                  {(mission.comments || []).slice(0, 3).map((comment) => (
                    <div key={comment.id} className="mb-2 p-2 rounded bg-surface/60 border border-border/50">
                      <p className="text-text-primary text-sm">{comment.comment}</p>
                      <p className="text-text-muted text-xs">Issue: {comment.issueType} | Severity: {comment.severity}</p>
                    </div>
                  ))}

                  <textarea
                    value={commentDraft[mission.id] || ''}
                    onChange={(e) => setCommentDraft((prev) => ({ ...prev, [mission.id]: e.target.value }))}
                    placeholder="Add admin feedback comment..."
                    className="w-full px-3 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary min-h-20 mb-3"
                  />

                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => submitComment(mission.id)} className="px-3 py-1 rounded-lg bg-surface/70 text-text-primary">
                      Add Comment
                    </button>
                    <button onClick={() => decide(mission.id, 'approved')} className="px-3 py-1 rounded-lg bg-emerald-600 text-text-primary">
                      Approve
                    </button>
                    <button onClick={() => decide(mission.id, 'revision_required')} className="px-3 py-1 rounded-lg bg-amber-600 text-text-primary">
                      Revision Required
                    </button>
                    <button onClick={() => decide(mission.id, 'rejected')} className="px-3 py-1 rounded-lg bg-red-600 text-text-primary">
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
