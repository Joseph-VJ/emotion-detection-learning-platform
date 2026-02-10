import React, { useEffect, useState } from 'react';
import { GameLayer } from '../components/game/GameLayer';
import Sidebar from '../components/layout/Sidebar';
import { adminAPI } from '../api';

export default function AdminModeration({ user, onNavigate }) {
  const [flags, setFlags] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFlags = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getModerationFlags();
      setFlags(response.data?.data || []);
    } catch (error) {
      console.error('Failed to load moderation flags:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFlags();
  }, []);

  const updateStatus = async (flagId, status) => {
    try {
      await adminAPI.updateModerationFlag(flagId, { status });
      await loadFlags();
    } catch (error) {
      console.error('Failed to update moderation flag:', error);
    }
  };

  return (
    <GameLayer user={user}>
      <div className="flex min-h-screen">
        <Sidebar user={user} onNavigate={onNavigate} activeItem="admin-moderation" />
        <main className="flex-1 p-6 overflow-y-auto">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Admin Moderation</h1>
          <p className="text-text-muted mb-6">Review flagged entities and mark action outcomes.</p>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          ) : flags.length === 0 ? (
            <p className="text-text-muted">No moderation flags currently open.</p>
          ) : (
            <div className="space-y-3">
              {flags.map((flag) => (
                <div key={flag.id} className="bg-surface/40 border border-border/60 rounded-xl p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div>
                    <p className="text-text-primary font-semibold capitalize">{flag.targetType} - {flag.targetId}</p>
                    <p className="text-text-muted text-sm">{flag.reason}</p>
                    <p className="text-text-muted text-xs capitalize">Severity: {flag.severity} | Status: {flag.status}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => updateStatus(flag.id, 'resolved')} className="px-3 py-1 rounded-lg bg-emerald-600 text-text-primary">
                      Resolve
                    </button>
                    <button onClick={() => updateStatus(flag.id, 'escalated')} className="px-3 py-1 rounded-lg bg-amber-600 text-text-primary">
                      Escalate
                    </button>
                    <button onClick={() => updateStatus(flag.id, 'open')} className="px-3 py-1 rounded-lg bg-surface/70 text-text-primary">
                      Reopen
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
