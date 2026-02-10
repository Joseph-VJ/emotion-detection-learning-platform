import React, { useEffect, useState } from 'react';
import { GameLayer } from '../components/game/GameLayer';
import Sidebar from '../components/layout/Sidebar';
import { customerAPI, missionsAPI } from '../api';

export default function StudyRooms({ user, onNavigate }) {
  const [rooms, setRooms] = useState([]);
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    title: '',
    missionId: '',
    capacity: 5,
    scheduledAt: '',
  });

  const loadRooms = async () => {
    try {
      const response = await customerAPI.getStudyRooms();
      setRooms(response.data?.data || []);
    } catch (error) {
      console.error('Failed to load study rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const response = await missionsAPI.getAll();
        const missionList = response.data?.missions || [];
        setMissions(missionList);
        if (missionList[0]?.id) {
          setForm((prev) => ({ ...prev, missionId: missionList[0].id }));
        }
      } catch (error) {
        console.error('Failed to load missions:', error);
      }
      await loadRooms();
    };
    bootstrap();
  }, []);

  const handleCreate = async (event) => {
    event.preventDefault();
    if (!form.title.trim() || !form.missionId) return;
    try {
      setCreating(true);
      await customerAPI.createStudyRoom({
        title: form.title,
        missionId: form.missionId,
        capacity: Number(form.capacity) || 5,
        scheduledAt: form.scheduledAt || null,
      });
      setForm((prev) => ({ ...prev, title: '', scheduledAt: '' }));
      await loadRooms();
    } catch (error) {
      console.error('Failed to create study room:', error);
    } finally {
      setCreating(false);
    }
  };

  const handleJoin = async (roomId) => {
    try {
      await customerAPI.joinStudyRoom(roomId);
      await loadRooms();
    } catch (error) {
      console.error('Failed to join room:', error);
    }
  };

  return (
    <GameLayer user={user}>
      <div className="flex min-h-screen">
        <Sidebar user={user} onNavigate={onNavigate} activeItem="study-rooms" />
        <main className="flex-1 p-6 overflow-y-auto">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Study Rooms</h1>
          <p className="text-text-muted mb-6">Join collaborative mission sessions with other learners.</p>

          <form onSubmit={handleCreate} className="bg-surface/40 border border-border/60 rounded-xl p-4 mb-6 grid md:grid-cols-5 gap-3">
            <input
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="Room title"
              className="md:col-span-2 px-3 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
            />
            <select
              value={form.missionId}
              onChange={(e) => setForm((prev) => ({ ...prev, missionId: e.target.value }))}
              className="px-3 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
            >
              {missions.map((mission) => (
                <option key={mission.id} value={mission.id}>{mission.title}</option>
              ))}
            </select>
            <input
              type="number"
              min="2"
              max="20"
              value={form.capacity}
              onChange={(e) => setForm((prev) => ({ ...prev, capacity: e.target.value }))}
              className="px-3 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
            />
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white font-semibold disabled:opacity-50"
            >
              {creating ? 'Creating...' : 'Create'}
            </button>
          </form>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          ) : rooms.length === 0 ? (
            <p className="text-text-muted">No study rooms available yet.</p>
          ) : (
            <div className="space-y-3">
              {rooms.map((room) => (
                <div key={room.id} className="bg-surface/40 border border-border/60 rounded-xl p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-text-primary font-semibold">{room.title}</p>
                    <p className="text-text-muted text-sm">
                      Mission: {room.mission?.title || room.missionId} | Host: {room.host?.name || 'Unknown'} | Members: {room.memberCount}/{room.capacity}
                    </p>
                  </div>
                  <button
                    onClick={() => handleJoin(room.id)}
                    disabled={room.isJoined}
                    className={`px-4 py-2 rounded-lg font-semibold ${
                      room.isJoined
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-primary hover:bg-primary-hover text-white'
                    }`}
                  >
                    {room.isJoined ? 'Joined' : 'Join'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </GameLayer>
  );
}
