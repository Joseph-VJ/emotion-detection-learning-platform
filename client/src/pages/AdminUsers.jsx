import React, { useEffect, useState } from 'react';
import { GameLayer } from '../components/game/GameLayer';
import Sidebar from '../components/layout/Sidebar';
import { adminAPI } from '../api';

export default function AdminUsers({ user, onNavigate }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getUsers({
        q: query || undefined,
        role: role || undefined,
        status: status || undefined,
      });
      setUsers(response.data?.data || []);
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [query, role, status]);

  const updateRole = async (userId, nextRole) => {
    try {
      await adminAPI.updateUserRole(userId, nextRole);
      await loadUsers();
    } catch (error) {
      console.error('Failed to update role:', error);
    }
  };

  const updateStatus = async (userId, nextStatus) => {
    try {
      await adminAPI.updateUserStatus(userId, nextStatus);
      await loadUsers();
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  return (
    <GameLayer user={user}>
      <div className="flex min-h-screen">
        <Sidebar user={user} onNavigate={onNavigate} activeItem="admin-users" />
        <main className="flex-1 p-6 overflow-y-auto">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Admin Users</h1>
          <p className="text-text-muted mb-6">Manage user roles, account status, and audit-sensitive actions.</p>

          <div className="grid md:grid-cols-4 gap-3 mb-5">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name/email"
              className="md:col-span-2 px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
            >
              <option value="">All Roles</option>
              <option value="customer">Customer</option>
              <option value="creator">Creator</option>
              <option value="admin">Admin</option>
            </select>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          ) : (
            <div className="space-y-3">
              {users.map((row) => (
                <div key={row.id} className="bg-surface/40 border border-border/60 rounded-xl p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div>
                    <p className="text-text-primary font-semibold">{row.name}</p>
                    <p className="text-text-muted text-sm">{row.email}</p>
                    <p className="text-text-muted text-xs">Role: {row.role} | Status: {row.status}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => onNavigate('admin-user-detail', { userId: row.id })}
                      className="px-3 py-1 rounded-lg bg-surface/60 text-text-primary"
                    >
                      Open
                    </button>
                    <select
                      value={row.role}
                      onChange={(e) => updateRole(row.id, e.target.value)}
                      className="px-2 py-1 rounded-lg bg-surface/60 border border-border/60 text-text-primary text-sm"
                    >
                      <option value="customer">customer</option>
                      <option value="creator">creator</option>
                      <option value="admin">admin</option>
                    </select>
                    <select
                      value={row.status || 'active'}
                      onChange={(e) => updateStatus(row.id, e.target.value)}
                      className="px-2 py-1 rounded-lg bg-surface/60 border border-border/60 text-text-primary text-sm"
                    >
                      <option value="active">active</option>
                      <option value="suspended">suspended</option>
                    </select>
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
