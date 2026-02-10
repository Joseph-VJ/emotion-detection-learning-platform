import React, { useEffect, useState } from 'react';
import { GameLayer } from '../components/game/GameLayer';
import Sidebar from '../components/layout/Sidebar';
import { customerAPI, missionsAPI } from '../api';

const formatTimestamp = (seconds) => {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const mins = String(Math.floor(total / 60)).padStart(2, '0');
  const secs = String(total % 60).padStart(2, '0');
  return `${mins}:${secs}`;
};

export default function SessionReplay({ user, onNavigate }) {
  const [missions, setMissions] = useState([]);
  const [selectedMissionId, setSelectedMissionId] = useState('');
  const [loading, setLoading] = useState(false);
  const [replay, setReplay] = useState(null);

  useEffect(() => {
    const loadMissions = async () => {
      try {
        const response = await missionsAPI.getAll();
        const list = response.data?.missions || [];
        setMissions(list);
        if (list[0]?.id) setSelectedMissionId(list[0].id);
      } catch (error) {
        console.error('Failed to load missions:', error);
      }
    };
    loadMissions();
  }, []);

  useEffect(() => {
    if (!selectedMissionId) return;
    const loadReplay = async () => {
      try {
        setLoading(true);
        const response = await customerAPI.getSessionReplay(selectedMissionId);
        setReplay(response.data?.data || null);
      } catch (error) {
        console.error('Failed to load session replay:', error);
        setReplay(null);
      } finally {
        setLoading(false);
      }
    };
    loadReplay();
  }, [selectedMissionId]);

  return (
    <GameLayer user={user}>
      <div className="flex min-h-screen">
        <Sidebar user={user} onNavigate={onNavigate} activeItem="session-replay" />
        <main className="flex-1 p-6 overflow-y-auto">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Session Replay</h1>
          <p className="text-text-muted mb-6">Review emotion and intervention timeline for a mission session.</p>

          <div className="bg-surface/40 border border-border/60 rounded-xl p-4 mb-6">
            <label className="block text-text-primary text-sm mb-2">Mission</label>
            <select
              value={selectedMissionId}
              onChange={(e) => setSelectedMissionId(e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
            >
              {missions.map((mission) => (
                <option key={mission.id} value={mission.id}>{mission.title}</option>
              ))}
            </select>
          </div>

          {loading && (
            <div className="flex items-center justify-center py-10">
              <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          )}

          {!loading && replay && (
            <div className="space-y-6">
              <section className="bg-surface/40 border border-border/60 rounded-xl p-5">
                <h2 className="text-xl text-text-primary font-semibold mb-3">{replay.mission?.title}</h2>
                <p className="text-text-muted">
                  Sessions: <span className="text-text-primary">{replay.summary?.totalSessions || 0}</span> | Low Focus Events:{' '}
                  <span className="text-text-primary">{replay.summary?.lowFocusEvents || 0}</span>
                </p>
              </section>

              {(replay.sessions || []).map((session) => (
                <section key={session.sessionId} className="bg-surface/40 border border-border/60 rounded-xl p-5">
                  <h3 className="text-text-primary font-semibold mb-2">Session {session.sessionId}</h3>
                  <p className="text-text-muted text-sm mb-4">
                    Avg Score: {session.averageScore} | Points: {session.points} | Low Focus: {session.lowFocusMoments}
                  </p>
                  <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
                    {(session.timeline || []).map((point) => (
                      <div key={point.id} className="flex items-center justify-between bg-surface/50 border border-border/40 rounded-lg px-3 py-2">
                        <div>
                          <p className="text-text-primary text-sm">
                            {formatTimestamp(point.videoTimestamp)} - <span className="capitalize">{point.emotion}</span>
                          </p>
                          <p className="text-text-muted text-xs">
                            score: {point.score?.toFixed(2)} | confidence: {point.confidence?.toFixed(2)}
                          </p>
                        </div>
                        {point.interventionTriggered ? (
                          <span className="text-xs px-2 py-1 rounded bg-amber-500/20 text-amber-300 capitalize">
                            {point.interventionType || 'intervention'}
                          </span>
                        ) : (
                          <span className="text-xs px-2 py-1 rounded bg-emerald-500/20 text-emerald-300">stable</span>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          {!loading && !replay && <p className="text-text-muted">No replay data available for this mission yet.</p>}
        </main>
      </div>
    </GameLayer>
  );
}
