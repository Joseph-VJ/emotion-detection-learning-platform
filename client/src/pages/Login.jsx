import React, { useState, useRef, useCallback } from 'react';
import { GraduationCap, Mail, Lock, User, Eye, EyeOff, ArrowRight, Shield, Palette, BookOpen } from 'lucide-react';
import { GameLayer } from '../components/game/GameLayer';
import { cn } from '../lib/utils';
import { authAPI } from '../api';
import { normalizeRole } from '../utils/roles';

/**
 * Login - Cobalt & Ivory Design
 * Clean, professional login portal matching Stitch template
 */
export default function Login({ onLogin }) {
  const [activeTab, setActiveTab] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'customer',
  });
  const [autoFilling, setAutoFilling] = useState(null); // 'customer' | 'creator' | 'admin' | null
  const formRef = useRef(null);

  const demoAccounts = {
    customer: { email: 'demo@eduquest.com', password: 'demo123', label: 'Customer', icon: BookOpen, color: 'from-emerald-500 to-emerald-600' },
    creator:  { email: 'creator@eduquest.com', password: 'creator123', label: 'Creator', icon: Palette, color: 'from-cobalt to-cobalt-dark' },
    admin:    { email: 'admin@eduquest.com', password: 'admin123', label: 'Admin', icon: Shield, color: 'from-amber-500 to-amber-600' },
  };

  const typeText = useCallback((text, onChar) => {
    return new Promise((resolve) => {
      let i = 0;
      const interval = setInterval(() => {
        if (i < text.length) {
          onChar(text.slice(0, i + 1));
          i++;
        } else {
          clearInterval(interval);
          resolve();
        }
      }, 45);
    });
  }, []);

  const handleDemoLogin = useCallback(async (role) => {
    if (autoFilling || isLoading) return;
    const account = demoAccounts[role];
    setAutoFilling(role);

    // Switch to login tab
    setActiveTab('login');
    // Clear fields first
    setFormData({ name: '', email: '', password: '', role: 'customer' });
    await new Promise(r => setTimeout(r, 300));

    // Type email character by character
    await typeText(account.email, (partial) => {
      setFormData(prev => ({ ...prev, email: partial }));
    });

    await new Promise(r => setTimeout(r, 200));

    // Type password character by character
    setShowPassword(true);
    await typeText(account.password, (partial) => {
      setFormData(prev => ({ ...prev, password: partial }));
    });

    await new Promise(r => setTimeout(r, 300));
    setShowPassword(false);

    // Flash the submit button then auto-submit
    await new Promise(r => setTimeout(r, 400));
    setAutoFilling(null);

    // Trigger form submission
    formRef.current?.requestSubmit();
  }, [autoFilling, isLoading, typeText]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setAuthError('');

    try {
      const response = activeTab === 'register'
        ? await authAPI.register({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: normalizeRole(formData.role),
        })
        : await authAPI.login({
          email: formData.email,
          password: formData.password
        });

      const { token, user } = response.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      onLogin?.(user);
      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
      setAuthError(error.response?.data?.error || 'Authentication failed. Please try again.');
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <GameLayer className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="w-full max-w-md relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-cobalt to-cobalt-dark mb-6 shadow-lg shadow-cobalt/20">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2 tracking-tight">
            EduQuest
          </h1>
          <p className="text-slate-500 text-sm">
            Your journey to mastery begins here
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-xl shadow-cobalt/5 relative overflow-hidden">
          {/* Top accent line */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cobalt to-transparent opacity-50" />

          {/* Tab Switcher */}
          <div className="flex p-1 bg-slate-50 rounded-xl mb-8 border border-slate-100">
            <button
              onClick={() => setActiveTab('login')}
              className={cn(
                'flex-1 py-3 text-sm font-semibold rounded-lg transition-all duration-300',
                activeTab === 'login'
                  ? 'bg-cobalt text-white shadow-lg shadow-cobalt/25'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
              )}
            >
              Sign In
            </button>
            <button
              onClick={() => setActiveTab('register')}
              className={cn(
                'flex-1 py-3 text-sm font-semibold rounded-lg transition-all duration-300',
                activeTab === 'register'
                  ? 'bg-cobalt text-white shadow-lg shadow-cobalt/25'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
              )}
            >
              Create Account
            </button>
          </div>

          {/* Form */}
          <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
            {/* Name Field (Register only) */}
            {activeTab === 'register' && (
              <div className="group">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-cobalt transition-colors" />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-cobalt focus:bg-white focus:ring-2 focus:ring-cobalt/10 transition-all"
                    required
                  />
                </div>
              </div>
            )}

            {/* Role Field (Register only) */}
            {activeTab === 'register' && (
              <div className="group">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Account Type
                </label>
                <div className="relative">
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:border-cobalt focus:bg-white focus:ring-2 focus:ring-cobalt/10 transition-all"
                    required
                  >
                    <option value="customer">Customer (Learner)</option>
                    <option value="creator">Creator (Upload Courses)</option>
                  </select>
                </div>
              </div>
            )}

            {/* Email Field */}
            <div className="group">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-cobalt transition-colors" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-cobalt focus:bg-white focus:ring-2 focus:ring-cobalt/10 transition-all"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="group">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-cobalt transition-colors" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="w-full pl-12 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-cobalt focus:bg-white focus:ring-2 focus:ring-cobalt/10 transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
              className={cn(
                'w-full py-4 mt-4 rounded-xl font-semibold text-white transition-all duration-300 flex items-center justify-center gap-3 group',
                isLoading
                  ? 'bg-cobalt/50 cursor-not-allowed'
                  : 'bg-cobalt hover:bg-cobalt-dark hover:shadow-lg hover:shadow-cobalt/25 active:scale-[0.98]'
              )}
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {activeTab === 'login' ? 'Sign In' : 'Create Account'}
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
            )}
          </button>

          {authError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {authError}
            </div>
          )}
          </form>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <p className="text-sm text-slate-500">
              {activeTab === 'login' ? "Don't have an account? " : "Already have an account? "}
              <button
                onClick={() => setActiveTab(activeTab === 'login' ? 'register' : 'login')}
                className="text-cobalt hover:text-cobalt-dark font-semibold transition-colors"
              >
                {activeTab === 'login' ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </div>
        </div>

        {/* Quick Test Login Buttons */}
        <div className="mt-6">
          <p className="text-center text-xs text-slate-400 mb-3">Quick Test Login</p>
          <div className="flex gap-2">
            {Object.entries(demoAccounts).map(([role, account]) => {
              const Icon = account.icon;
              const isActive = autoFilling === role;
              return (
                <button
                  key={role}
                  type="button"
                  disabled={!!autoFilling || isLoading}
                  onClick={() => handleDemoLogin(role)}
                  className={cn(
                    'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold text-white transition-all duration-300',
                    isActive
                      ? `bg-gradient-to-r ${account.color} scale-95 shadow-lg animate-pulse`
                      : `bg-gradient-to-r ${account.color} hover:scale-[1.02] hover:shadow-md active:scale-95`,
                    (autoFilling && !isActive) && 'opacity-40 cursor-not-allowed'
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {account.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom text */}
        <div className="mt-4 text-center">
          <span className="text-xs text-slate-400">
            Powered by EduQuest Learning Platform
          </span>
        </div>
      </div>
    </GameLayer>
  );
}
