import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Settings as SettingsIcon, User, Bell, Lock, Eye, EyeOff,
  Palette, Moon, Sun, Volume2, VolumeX, Globe,
  Mail, Shield, CreditCard, LogOut, Trash2, Save,
  ChevronRight, ToggleLeft, ToggleRight, X
} from 'lucide-react';
import { authAPI } from '../api';
import { cn } from '../lib/utils';
import { normalizeRole } from '../utils/roles';

/**
 * Settings Page - User settings and preferences
 * Features:
 * - Profile settings
 * - Notification preferences
 * - Privacy settings
 * - Appearance settings
 * - Account management
 * - Danger zone (delete account)
 */
export function Settings({ user, onNavigate, onLogout, onUserUpdate }) {
  const [activeSection, setActiveSection] = useState('profile');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    // Profile
    name: user?.name || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',

    // Notifications
    emailNotifications: true,
    pushNotifications: false,
    missionReminders: true,
    challengeAlerts: true,
    friendActivity: false,

    // Privacy
    showProfile: true,
    showAchievements: true,
    showLevel: true,
    allowFriendRequests: true,

    // Appearance
    theme: 'dark',
    reduceMotion: false,
    compactMode: false,
  });

  const sections = [
    { id: 'profile', name: 'Profile', icon: User, description: 'Update your personal information' },
    { id: 'notifications', name: 'Notifications', icon: Bell, description: 'Manage your alerts' },
    { id: 'privacy', name: 'Privacy', icon: Lock, description: 'Control your privacy' },
    { id: 'appearance', name: 'Appearance', icon: Palette, description: 'Customize your experience' },
    { id: 'account', name: 'Account', icon: Shield, description: 'Account management' },
  ];

  useEffect(() => {
    const saved = localStorage.getItem('settings_preferences');
    if (!saved) return;

    try {
      const preferences = JSON.parse(saved);
      setFormData(prev => ({
        ...prev,
        ...preferences,
      }));
    } catch (error) {
      console.error('Failed to parse settings preferences:', error);
    }
  }, []);

  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      name: user?.name || '',
      email: user?.email || '',
    }));
  }, [user?.name, user?.email]);

  // Handle save
  const handleSave = async () => {
    try {
      setSaving(true);
      setMessage(null);

      const profileResponse = await authAPI.updateProfile({
        name: formData.name,
        email: formData.email,
      });

      const updatedUser = profileResponse?.data?.user || user;
      if (updatedUser) {
        localStorage.setItem('user', JSON.stringify(updatedUser));
        onUserUpdate?.(updatedUser);
      }

      const preferencePayload = {
        emailNotifications: formData.emailNotifications,
        pushNotifications: formData.pushNotifications,
        missionReminders: formData.missionReminders,
        challengeAlerts: formData.challengeAlerts,
        friendActivity: formData.friendActivity,
        showProfile: formData.showProfile,
        showAchievements: formData.showAchievements,
        showLevel: formData.showLevel,
        allowFriendRequests: formData.allowFriendRequests,
        theme: formData.theme,
        reduceMotion: formData.reduceMotion,
        compactMode: formData.compactMode,
      };
      localStorage.setItem('settings_preferences', JSON.stringify(preferencePayload));

      setMessage({ type: 'success', text: 'Settings saved successfully!' });
    } catch (error) {
      console.error('Failed to save settings:', error);
      setMessage({
        type: 'error',
        text: error.response?.data?.error || 'Failed to save settings. Please try again.'
      });
    } finally {
      setSaving(false);
    }
  };

  // Handle password change
  const handlePasswordChange = async () => {
    if (!formData.currentPassword) {
      setMessage({ type: 'error', text: 'Please enter your current password.' });
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    if (formData.newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Password must be at least 6 characters.' });
      return;
    }

    try {
      setSaving(true);

      await authAPI.changePassword({
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword
      });

      setMessage({ type: 'success', text: 'Password changed successfully!' });

      // Clear password fields
      setFormData({
        ...formData,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      console.error('Failed to change password:', error);
      setMessage({ type: 'error', text: 'Failed to change password. Please check your current password.' });
    } finally {
      setSaving(false);
    }
  };

  // Handle delete account
  const handleDeleteAccount = async () => {
    if (!confirm('Delete account is not enabled in this build. Do you want to logout instead?')) {
      return;
    }

    try {
      setMessage({
        type: 'success',
        text: 'Logged out. Account deletion is disabled in this environment.'
      });
      onLogout();
    } catch (error) {
      console.error('Failed to delete account:', error);
      setMessage({ type: 'error', text: 'Failed to delete account. Please contact support.' });
    }
  };

  // Toggle switch component
  const ToggleSwitch = ({ enabled, onChange }) => (
    <button
      onClick={() => onChange(!enabled)}
      className={cn(
        "relative w-12 h-6 rounded-full transition-all",
        enabled ? "bg-primary" : "bg-surface-1"
      )}
    >
      <motion.div
        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow"
        animate={{ left: enabled ? 26 : 4 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      />
    </button>
  );

  // Render form fields based on active section
  const renderSection = () => {
    switch (activeSection) {
      case 'profile':
        return (
          <div className="space-y-6">
            {/* Profile Picture */}
            <div className="flex items-center gap-4">
              <img
                src={user?.profilePic || 'https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg'}
                alt="Profile"
                className="w-20 h-20 rounded-full"
              />
              <div>
                <h3 className="text-text-primary font-semibold">{user?.name}</h3>
                <p className="text-text-muted text-sm">{user?.email}</p>
                <button className="mt-2 px-3 py-1 text-sm bg-surface-1 hover:bg-surface-2 text-text-primary rounded-lg transition-all border border-slate-200 interactive">
                  Change Photo
                </button>
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="block text-text-primary font-medium mb-2">Display Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 bg-surface-1 border border-slate-200 rounded-xl text-text-primary focus:outline-none focus:border-primary"
                placeholder="Enter your name"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-text-primary font-medium mb-2">Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-3 bg-surface-1 border border-slate-200 rounded-xl text-text-primary focus:outline-none focus:border-primary"
                placeholder="your@email.com"
              />
            </div>

            {/* Password Change */}
            <div className="border-t border-slate-200 pt-6">
              <h4 className="text-text-primary font-semibold mb-4">Change Password</h4>

              <div className="space-y-4">
                <div>
                  <label className="block text-text-primary font-medium mb-2">Current Password</label>
                  <input
                    type="password"
                    value={formData.currentPassword}
                    onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
                    className="w-full px-4 py-3 bg-surface-1 border border-slate-200 rounded-xl text-text-primary focus:outline-none focus:border-primary"
                    placeholder="Enter current password"
                  />
                </div>
                <div>
                  <label className="block text-text-primary font-medium mb-2">New Password</label>
                  <input
                    type="password"
                    value={formData.newPassword}
                    onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                    className="w-full px-4 py-3 bg-surface-1 border border-slate-200 rounded-xl text-text-primary focus:outline-none focus:border-primary"
                    placeholder="Enter new password"
                  />
                </div>
                <div>
                  <label className="block text-text-primary font-medium mb-2">Confirm New Password</label>
                  <input
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    className="w-full px-4 py-3 bg-surface-1 border border-slate-200 rounded-xl text-text-primary focus:outline-none focus:border-primary"
                    placeholder="Confirm new password"
                  />
                </div>
                <button
                  onClick={handlePasswordChange}
                  disabled={saving || !formData.currentPassword || !formData.newPassword}
                  className={cn(
                    "px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg transition-all",
                    (saving || !formData.currentPassword || !formData.newPassword) && "opacity-50 cursor-not-allowed"
                  )}
                >
                  {saving ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </div>
          </div>
        );

      case 'notifications':
        return (
          <div className="space-y-4">
            {[
              { key: 'emailNotifications', label: 'Email Notifications', desc: 'Receive updates via email' },
              { key: 'pushNotifications', label: 'Push Notifications', desc: 'Get notified in browser' },
              { key: 'missionReminders', label: 'Mission Reminders', desc: 'Remind me to continue learning' },
              { key: 'challengeAlerts', label: 'Challenge Alerts', desc: 'Notify when new challenges available' },
              { key: 'friendActivity', label: 'Friend Activity', desc: 'Updates when friends are online' },
            ].map((setting) => (
              <div key={setting.key} className="flex items-center justify-between p-4 bg-surface-1/50 rounded-xl border border-slate-200">
                <div>
                  <p className="text-text-primary font-medium">{setting.label}</p>
                  <p className="text-text-muted text-sm">{setting.desc}</p>
                </div>
                <ToggleSwitch
                  enabled={formData[setting.key]}
                  onChange={(enabled) => setFormData({ ...formData, [setting.key]: enabled })}
                />
              </div>
            ))}
          </div>
        );

      case 'privacy':
        return (
          <div className="space-y-4">
            {[
              { key: 'showProfile', label: 'Show Profile', desc: 'Allow others to see your profile' },
              { key: 'showAchievements', label: 'Show Achievements', desc: 'Display achievements on leaderboard' },
              { key: 'showLevel', label: 'Show Level', desc: 'Display your level to others' },
              { key: 'allowFriendRequests', label: 'Friend Requests', desc: 'Allow others to send you requests' },
            ].map((setting) => (
              <div key={setting.key} className="flex items-center justify-between p-4 bg-surface-1/50 rounded-xl border border-slate-200">
                <div>
                  <p className="text-text-primary font-medium">{setting.label}</p>
                  <p className="text-text-muted text-sm">{setting.desc}</p>
                </div>
                <ToggleSwitch
                  enabled={formData[setting.key]}
                  onChange={(enabled) => setFormData({ ...formData, [setting.key]: enabled })}
                />
              </div>
            ))}
          </div>
        );

      case 'appearance':
        return (
          <div className="space-y-6">
            {/* Theme */}
            <div>
              <label className="block text-text-primary font-medium mb-3">Theme</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'light', name: 'Light', icon: Sun },
                  { value: 'dark', name: 'Dark', icon: Moon },
                  { value: 'auto', name: 'System', icon: SettingsIcon },
                ].map((theme) => (
                  <button
                    key={theme.value}
                    onClick={() => setFormData({ ...formData, theme: theme.value })}
                    className={cn(
                      "flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all",
                      formData.theme === theme.value
                        ? "border-primary bg-primary/20"
                        : "border-slate-200 bg-surface-1 hover:bg-slate-100"
                    )}
                  >
                    <theme.icon className="w-6 h-6 text-text-primary" />
                    <span className="text-text-primary text-sm">{theme.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Accessibility */}
            <div className="space-y-4">
              <h4 className="text-text-primary font-semibold">Accessibility</h4>
              {[
                { key: 'reduceMotion', label: 'Reduce Motion', desc: 'Minimize animations throughout the app' },
                { key: 'compactMode', label: 'Compact Mode', desc: 'Use more compact layout' },
              ].map((setting) => (
                <div key={setting.key} className="flex items-center justify-between p-4 bg-surface-1/50 rounded-xl border border-slate-200">
                  <div>
                    <p className="text-text-primary font-medium">{setting.label}</p>
                    <p className="text-text-muted text-sm">{setting.desc}</p>
                  </div>
                  <ToggleSwitch
                    enabled={formData[setting.key]}
                    onChange={(enabled) => setFormData({ ...formData, [setting.key]: enabled })}
                  />
                </div>
              ))}
            </div>
          </div>
        );

      case 'account':
        return (
          <div className="space-y-6">
            {/* Account Info */}
            <div className="glass-panel rounded-xl p-6 border border-slate-200">
              <h4 className="text-text-primary font-semibold mb-4">Account Information</h4>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-text-muted">User ID</span>
                  <span className="text-text-primary font-mono text-xs">{user?.id?.substring(0, 8)}...</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Role</span>
                  <span className="text-text-primary capitalize">{normalizeRole(user?.role || 'customer')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Member Since</span>
                  <span className="text-text-primary">
                    {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            {/* Danger Zone */}
            <div className="glass-panel rounded-xl p-6 border border-red-500/30">
              <h4 className="text-red-400 font-semibold mb-2 flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Danger Zone
              </h4>
              <p className="text-text-muted text-sm mb-4">
                These actions are irreversible. Please be careful.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={onLogout}
                  className="px-4 py-2 bg-surface-1 hover:bg-surface-2 text-text-primary rounded-lg transition-all border border-slate-200 interactive flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
                <button
                  onClick={handleDeleteAccount}
                  className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-all border border-red-500/50 flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-slate-100 bg-surface-1/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
                <SettingsIcon className="w-8 h-8 text-primary" />
                Settings
              </h1>
              <p className="text-text-muted text-sm mt-1">Customize your experience</p>
            </div>
            <button
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-2 bg-surface-1 hover:bg-surface-2 text-text-primary rounded-lg transition-all border border-slate-200 interactive"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Sidebar Navigation */}
          <div className="w-64 flex-shrink-0">
            <div className="glass-panel rounded-xl border border-slate-200 overflow-hidden">
              {sections.map((section, index) => {
                const Icon = section.icon;
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 transition-all",
                      activeSection === section.id
                        ? "bg-primary text-white"
                        : "text-text-muted hover:text-text-primary hover:bg-slate-100"
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{section.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Settings Panel */}
          <div className="flex-1">
            <div className="glass-panel rounded-xl border border-slate-200 p-6 mb-4">
              <h2 className="text-xl font-bold text-text-primary mb-1">{sections.find(s => s.id === activeSection)?.name}</h2>
              <p className="text-text-muted text-sm">{sections.find(s => s.id === activeSection)?.description}</p>
            </div>

            {renderSection()}

            {/* Save Button */}
            <div className="flex items-center justify-between mt-6">
              {message && (
                <div className={cn(
                  "px-4 py-2 rounded-lg text-sm",
                  message.type === 'success' ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                )}>
                  {message.text}
                </div>
              )}
              <button
                onClick={handleSave}
                disabled={saving}
                className={cn(
                  "px-6 py-3 bg-gradient-to-r from-primary to-cobalt-light text-white rounded-xl font-medium transition-all flex items-center gap-2 hover:scale-105",
                  saving && "opacity-50 cursor-not-allowed"
                )}
              >
                {saving ? (
                  <>Saving...</>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Settings;
