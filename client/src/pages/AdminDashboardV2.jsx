import React, { useState, useEffect } from 'react';
import { GameLayer } from '../components/game/GameLayer';
import { Sidebar } from '../components/layout/Sidebar';
import { HUDStrip } from '../components/game/HUDStrip';
import { Upload, Users, FileText, Plus, Shield, CheckCircle, BarChart, Settings, Search } from 'lucide-react';
import { ToastContainer } from '../components/game/Toast';
import { cn } from '../lib/utils';
import { missionAPI, adminAPI } from '../api';

/**
 * AdminDashboard - Instructor Command Center
 * V2 with API Integration
 */
export default function AdminDashboard({ user, onNavigate, onLogout }) {
  const [activeTab, setActiveTab] = useState('admin-dashboard');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [missions, setMissions] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subject: 'Computer Science',
    difficulty: 'Beginner',
    videoUrl: '/lesson1.mp4', // Default to local for demo
    duration: 45,
    xpReward: 500
  });

  useEffect(() => {
    loadMissions();
    loadStudents();
  }, []);

  const loadMissions = async () => {
    try {
      const res = await missionAPI.getAll({ includeInactive: true });
      if (res.data.success) {
        setMissions(res.data.missions);
      }
    } catch (error) {
      console.error("Failed to load missions", error);
      setMissions([]);
    }
  };

  const handleNav = (itemId) => {
    if (itemId === 'logout') {
      onLogout?.();
      return;
    }
    setActiveTab(itemId);
    onNavigate?.(itemId);
  };

  const formatLastActive = (lastLogin) => {
    if (!lastLogin) return 'Never';
    const diffMs = Date.now() - new Date(lastLogin).getTime();
    const minutes = Math.floor(diffMs / 60000);
    if (minutes < 1) return 'Now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const loadStudents = async () => {
    try {
      const res = await adminAPI.getUsers({ limit: 4, role: 'customer' });
      const users = res?.data?.data || [];
      const mapped = users.map((entry) => ({
        id: entry.id,
        name: entry.name,
        level: Number(entry.level || 1),
        xp: Number(entry.xp || 0),
        status: entry.status === 'suspended' ? 'warning' : 'online',
        lastActive: formatLastActive(entry.lastLogin),
      }));
      setStudents(mapped);
    } catch (error) {
      console.error('Failed to load student roster', error);
      setStudents([]);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // In a real app with file upload, we'd use FormData here
      // For now, we send the JSON structure matching the backend model
      const payload = {
        ...formData,
        order: missions.length + 1
      };

      await missionAPI.create(payload);
      
      setShowUploadModal(false);
      loadMissions(); // Refresh list
      
      const toast = {
        id: Date.now(),
        type: 'success',
        message: 'Mission Uploaded Successfully',
        amount: 'SYSTEM'
      };
      setToasts(prev => [...prev, toast]);
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== toast.id)), 3000);
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        subject: 'Computer Science',
        difficulty: 'Beginner',
        videoUrl: '/lesson1.mp4',
        duration: 45,
        xpReward: 500
      });

    } catch (error) {
      console.error('Upload failed:', error);
      const toast = {
        id: Date.now(),
        type: 'error',
        message: 'Upload Failed: ' + (error.response?.data?.error || 'Please check server and try again'),
        amount: 'ERR'
      };
      setToasts(prev => [...prev, toast]);
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== toast.id)), 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <GameLayer className="min-h-screen">
      <div className="flex min-h-screen">
        <Sidebar 
          activeItem={activeTab}
          onNavigate={handleNav}
          userRole="admin"
          className="hidden lg:flex"
        />

        <div className="flex-1 flex flex-col">
          <HUDStrip 
            user={user} 
            pageTitle="INSTRUCTOR COMMAND"
            onDailyClaim={() => {}}
          />

          <main className="flex-1 p-6 overflow-auto space-y-8">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <StatCard icon={Users} label="Active Cadets" value={students.length.toString()} color="primary" />
              <StatCard icon={FileText} label="Total Missions" value={missions.length.toString()} color="success" />
              <StatCard icon={BarChart} label="Completion Rate" value="87%" color="warning" />
              <StatCard icon={Shield} label="System Status" value="OPTIMAL" color="primary" />
            </div>

            {/* Main Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Panel: Content Management */}
              <div className="lg:col-span-2 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-pixel text-2xl text-text-primary glow-text-primary">MISSION CONTROL</h2>
                  <button 
                    onClick={() => setShowUploadModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg font-bold transition-all shadow-lg shadow-primary/20"
                  >
                    <Plus className="w-4 h-4" />
                    NEW MISSION
                  </button>
                </div>

                {/* Mission List */}
                <div className="glass-panel rounded-xl overflow-hidden border-slate-200">
                  <div className="p-4 border-b border-slate-200 bg-slate-100 flex items-center justify-between">
                    <h3 className="font-bold text-text-primary text-sm">ACTIVE MODULES</h3>
                    <div className="flex gap-2">
                       <input type="text" placeholder="Search modules..." className="bg-slate-100 border border-slate-200 rounded px-3 py-1 text-xs text-text-primary focus:outline-none focus:border-primary" />
                    </div>
                  </div>
                  <div className="divide-y divide-white/5">
                    {missions.map((mission, i) => (
                      <div key={mission.id || i} className="p-4 flex items-center justify-between hover:bg-slate-100 transition-colors group">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded bg-primary/20 border border-primary/30 flex items-center justify-center font-pixel text-primary">
                             {(i + 1).toString().padStart(2, '0')}
                           </div>
                           <div>
                             <h4 className="font-bold text-text-primary group-hover:text-primary transition-colors">{mission.title}</h4>
                             <p className="text-xs text-text-muted">
                               Reward: {mission.xpReward} XP • Duration: {mission.duration || 45} mins
                             </p>
                           </div>
                        </div>
                        <div className="flex items-center gap-3">
                           <span className="px-2 py-1 rounded bg-success/20 text-success text-[10px] border border-success/30">PUBLISHED</span>
                           <button className="p-2 hover:bg-slate-100 rounded text-text-muted hover:text-text-primary transition-colors">
                             <Settings className="w-4 h-4" />
                           </button>
                        </div>
                      </div>
                    ))}
                    {missions.length === 0 && (
                      <div className="p-8 text-center text-text-muted">
                        No missions active. Initialize new protocol.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Panel: Student Overview */}
              <div className="glass-panel rounded-xl p-0 border-slate-200 flex flex-col h-[500px]">
                <div className="p-4 border-b border-slate-200 bg-slate-100">
                  <h3 className="font-pixel text-lg text-text-primary">CADET ROSTER</h3>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-2">
                   {students.map(student => (
                     <div key={student.id} className="p-3 rounded-lg bg-surface-1/50 border border-slate-100 flex items-center justify-between hover:border-primary/30 transition-colors">
                       <div className="flex items-center gap-3">
                         <div className="w-8 h-8 rounded-full bg-gradient-to-br from-surface-2 to-slate-300 border border-slate-200 flex items-center justify-center">
                           <span className="font-pixel text-xs text-primary">{student.level}</span>
                         </div>
                         <div>
                           <p className="text-sm font-bold text-text-primary">{student.name}</p>
                           <p className="text-[10px] text-text-muted">{student.xp} XP</p>
                         </div>
                       </div>
                       <div className="flex flex-col items-end">
                          <div className={cn(
                            "w-2 h-2 rounded-full",
                            student.status === 'online' ? "bg-success shadow-[0_0_5px_rgba(16,185,129,0.5)]" : 
                            student.status === 'warning' ? "bg-warning animate-pulse" : "bg-text-muted"
                          )} />
                          <span className="text-[10px] text-text-muted mt-1">{student.lastActive}</span>
                       </div>
                     </div>
                   ))}
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
           <div className="glass-panel w-full max-w-2xl rounded-xl p-6 border-primary/30 relative">
              <button 
                onClick={() => setShowUploadModal(false)}
                className="absolute top-4 right-4 text-text-muted hover:text-text-primary"
              >
                ✕
              </button>
              
              <h2 className="font-pixel text-2xl text-text-primary mb-6 flex items-center gap-3">
                <Upload className="w-6 h-6 text-primary" />
                INITIATE NEW MISSION
              </h2>

              <form onSubmit={handleUpload} className="space-y-6">
                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-4">
                       <div className="group">
                          <label className="block text-xs font-mono text-primary/80 mb-2 uppercase">Mission Title</label>
                          <input 
                            name="title"
                            value={formData.title}
                            onChange={handleInputChange}
                            type="text" 
                            placeholder="e.g. Advanced Neural Networks" 
                            className="w-full bg-white border border-slate-200 rounded-lg p-3 text-text-primary focus:border-primary focus:outline-none transition-colors" 
                            required
                          />
                       </div>
                       
                       <div className="group">
                          <label className="block text-xs font-mono text-primary/80 mb-2 uppercase">XP Reward</label>
                          <input 
                            name="xpReward"
                            value={formData.xpReward}
                            onChange={handleInputChange}
                            type="number" 
                            placeholder="500" 
                            className="w-full bg-white border border-slate-200 rounded-lg p-3 text-text-primary focus:border-primary focus:outline-none transition-colors" 
                            required
                          />
                       </div>

                       <div className="group">
                          <label className="block text-xs font-mono text-primary/80 mb-2 uppercase">Description</label>
                          <textarea 
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            rows="4" 
                            placeholder="Briefing details..." 
                            className="w-full bg-white border border-slate-200 rounded-lg p-3 text-text-primary focus:border-primary focus:outline-none transition-colors"
                            required 
                          />
                       </div>
                    </div>

                    <div className="space-y-4">
                       {/* Video URL Input - Simple for MVP */}
                       <div className="group">
                          <label className="block text-xs font-mono text-primary/80 mb-2 uppercase">Video Source URL</label>
                          <input 
                            name="videoUrl"
                            value={formData.videoUrl}
                            onChange={handleInputChange}
                            type="text" 
                            placeholder="/lesson1.mp4" 
                            className="w-full bg-white border border-slate-200 rounded-lg p-3 text-text-primary focus:border-primary focus:outline-none transition-colors" 
                            required
                          />
                       </div>

                       <div className="group">
                          <label className="block text-xs font-mono text-primary/80 mb-2 uppercase">Subject</label>
                          <select 
                            name="subject"
                            value={formData.subject}
                            onChange={handleInputChange}
                            className="w-full bg-white border border-slate-200 rounded-lg p-3 text-text-primary focus:border-primary focus:outline-none transition-colors"
                          >
                            <option value="Computer Science">Computer Science</option>
                            <option value="Mathematics">Mathematics</option>
                            <option value="Physics">Physics</option>
                            <option value="Biology">Biology</option>
                            <option value="Literature">Literature</option>
                          </select>
                       </div>

                       <div className="border-2 border-dashed border-slate-200 rounded-xl h-24 flex flex-col items-center justify-center group hover:border-primary/50 transition-colors cursor-pointer bg-slate-100">
                          <Upload className="w-8 h-8 text-text-muted group-hover:text-primary mb-2 transition-colors" />
                          <span className="text-xs text-text-muted group-hover:text-text-primary">DRAG & DROP THUMBNAIL</span>
                       </div>
                    </div>
                 </div>

                 <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                    <button type="button" onClick={() => setShowUploadModal(false)} className="px-6 py-2 rounded-lg border border-slate-200 text-text-primary hover:bg-slate-100 transition-colors">CANCEL</button>
                    <button type="submit" disabled={loading} className="px-6 py-2 rounded-lg bg-primary text-white font-bold hover:bg-primary-hover shadow-lg shadow-primary/20 transition-all disabled:opacity-50">
                      {loading ? 'INITIALIZING...' : 'UPLOAD MISSION'}
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}

      <ToastContainer toasts={toasts} onRemove={(id) => setToasts(prev => prev.filter(t => t.id !== id))} />
    </GameLayer>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  const styles = {
    primary: 'text-primary',
    success: 'text-success',
    warning: 'text-warning',
  };

  return (
    <div className="glass-card p-4 rounded-xl flex items-center gap-4">
      <div className={cn("p-3 rounded-lg bg-surface-1 border border-slate-100", styles[color])}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-xs text-text-muted uppercase tracking-wider">{label}</p>
        <p className="font-pixel text-2xl text-text-primary">{value}</p>
      </div>
    </div>
  );
}
