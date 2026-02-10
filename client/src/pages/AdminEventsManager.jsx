import React, { useEffect, useState } from 'react';
import { GameLayer } from '../components/game/GameLayer';
import Sidebar from '../components/layout/Sidebar';
import { adminAPI } from '../api';

const EVENT_TYPES = ['double_xp', 'special_challenge', 'tournament', 'seasonal'];

export default function AdminEventsManager({ user, onNavigate }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: '',
    description: '',
    type: EVENT_TYPES[0],
    multiplier: 1,
    startDate: '',
    endDate: '',
  });

  const loadEvents = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getEvents();
      setEvents(response.data?.data || []);
    } catch (error) {
      console.error('Failed to load events:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const createEvent = async (event) => {
    event.preventDefault();
    try {
      await adminAPI.createEvent({
        ...form,
        multiplier: Number(form.multiplier) || 1,
      });
      setForm({
        name: '',
        description: '',
        type: EVENT_TYPES[0],
        multiplier: 1,
        startDate: '',
        endDate: '',
      });
      await loadEvents();
    } catch (error) {
      console.error('Failed to create event:', error);
    }
  };

  const archiveEvent = async (eventId) => {
    try {
      await adminAPI.deleteEvent(eventId);
      await loadEvents();
    } catch (error) {
      console.error('Failed to archive event:', error);
    }
  };

  return (
    <GameLayer user={user}>
      <div className="flex min-h-screen">
        <Sidebar user={user} onNavigate={onNavigate} activeItem="admin-events" />
        <main className="flex-1 p-6 overflow-y-auto">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Admin Events Manager</h1>
          <p className="text-text-muted mb-6">Create and archive platform events such as double XP windows.</p>

          <form onSubmit={createEvent} className="bg-surface/40 border border-border/60 rounded-xl p-4 grid md:grid-cols-6 gap-3 mb-6">
            <input
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Event name"
              className="md:col-span-2 px-3 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
              required
            />
            <input
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Description"
              className="md:col-span-2 px-3 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
              required
            />
            <select
              value={form.type}
              onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))}
              className="px-3 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
            >
              {EVENT_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            <input
              type="number"
              step="0.1"
              min="1"
              value={form.multiplier}
              onChange={(e) => setForm((prev) => ({ ...prev, multiplier: e.target.value }))}
              className="px-3 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
            />
            <input
              type="datetime-local"
              value={form.startDate}
              onChange={(e) => setForm((prev) => ({ ...prev, startDate: e.target.value }))}
              className="px-3 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
              required
            />
            <input
              type="datetime-local"
              value={form.endDate}
              onChange={(e) => setForm((prev) => ({ ...prev, endDate: e.target.value }))}
              className="px-3 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
              required
            />
            <button type="submit" className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white font-semibold">
              Create Event
            </button>
          </form>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          ) : events.length === 0 ? (
            <p className="text-text-muted">No events configured.</p>
          ) : (
            <div className="space-y-3">
              {events.map((item) => (
                <div key={item.id} className="bg-surface/40 border border-border/60 rounded-xl p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div>
                    <p className="text-text-primary font-semibold">{item.name}</p>
                    <p className="text-text-muted text-sm">{item.description}</p>
                    <p className="text-text-muted text-xs capitalize">
                      {item.type} | multiplier x{item.multiplier} | active: {String(item.active)}
                    </p>
                  </div>
                  <button
                    onClick={() => archiveEvent(item.id)}
                    className="px-3 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white"
                  >
                    Archive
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
