import React, { useState } from 'react';
import { GameLayer } from '../components/game/GameLayer';
import { Sidebar } from '../components/layout/Sidebar';
import { HUDStrip } from '../components/game/HUDStrip';
import { Upload, Users, FileText, Plus, Shield, CheckCircle, BarChart, Settings, Search } from 'lucide-react';
import { ToastContainer } from '../components/game/Toast';
import { cn } from '../lib/utils';

/**
 * AdminDashboard - Instructor Command Center
 */
export default function AdminDashboard({ user, onNavigate, onLogout }) {
  const [activeTab, setActiveTab] = useState('missions');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Mock Data
  const students = [
    { id: 1, name: "Cadet Sarah", level: 3, xp: 2400, status: "online", lastActive: "Now" },
    { id: 2, name: "Cadet Mike", level: 2, xp: 1200, status: "offline", lastActive: "2h ago" },
    { id: 3, name: "Cadet John", level: 5, xp: 4850, status: "online", lastActive: "Now" },
    { id: 4, name: "Cadet Emma", level: 1, xp: 300, status: "warning", lastActive: "1d ago" },
  ];

  const handleNav = (itemId) => {
    if (itemId === 'logout') {
      onLogout?.();
      return;
    }
    setActiveTab(itemId);
  };

  const handleUpload = (e) => {
    e.preventDefault();
    setShowUploadModal(false);
    const toast = {
      id: Date.now(),
      type: 'success',
      message: 'Mission Uploaded Successfully',
      amount: 'SYSTEM'
    };
    setToasts(prev => [...prev, toast]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== toast.id)), 3000);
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
              <StatCard icon={Users} label="Active Cadets" value="128" color="primary" />
              <StatCard icon={FileText} label="Total Missions" value="24" color="success" />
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
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="p-4 flex items-center justify-between hover:bg-slate-100 transition-colors group">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded bg-primary/20 border border-primary/30 flex items-center justify-center font-pixel text-primary">
                             {i.toString().padStart(2, '0')}
                           </div>
                           <div>
                             <h4 className="font-bold text-text-primary group-hover:text-primary transition-colors">Python Basics: Module {i}</h4>
                             <p className="text-xs text-text-muted">Part {i} of 10 • 45 mins • 500 XP</p>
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
                          <input type="text" placeholder="e.g. Advanced Neural Networks" className="w-full bg-white border border-slate-200 rounded-lg p-3 text-text-primary focus:border-primary focus:outline-none transition-colors" />
                       </div>
                       
                       <div className="group">
                          <label className="block text-xs font-mono text-primary/80 mb-2 uppercase">XP Reward</label>
                          <input type="number" placeholder="500" className="w-full bg-white border border-slate-200 rounded-lg p-3 text-text-primary focus:border-primary focus:outline-none transition-colors" />
                       </div>

                       <div className="group">
                          <label className="block text-xs font-mono text-primary/80 mb-2 uppercase">Description</label>
                          <textarea rows="4" placeholder="Briefing details..." className="w-full bg-white border border-slate-200 rounded-lg p-3 text-text-primary focus:border-primary focus:outline-none transition-colors" />
                       </div>
                    </div>

                    <div className="space-y-4">
                       <div className="border-2 border-dashed border-slate-200 rounded-xl h-40 flex flex-col items-center justify-center group hover:border-primary/50 transition-colors cursor-pointer bg-slate-100">
                          <Upload className="w-8 h-8 text-text-muted group-hover:text-primary mb-2 transition-colors" />
                          <span className="text-xs text-text-muted group-hover:text-text-primary">DROP VIDEO DATA PACKET</span>
                          <span className="text-[10px] text-text-muted/50 mt-1">MP4, WEBM (MAX 500MB)</span>
                       </div>
                       
                       <div className="border-2 border-dashed border-slate-200 rounded-xl h-24 flex flex-col items-center justify-center group hover:border-primary/50 transition-colors cursor-pointer bg-slate-100">
                          <span className="text-xs text-text-muted group-hover:text-text-primary">UPLOAD THUMBNAIL</span>
                       </div>
                    </div>
                 </div>

                 <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                    <button type="button" onClick={() => setShowUploadModal(false)} className="px-6 py-2 rounded-lg border border-slate-200 text-text-primary hover:bg-slate-100 transition-colors">CANCEL</button>
                    <button type="submit" className="px-6 py-2 rounded-lg bg-primary text-white font-bold hover:bg-primary-hover shadow-lg shadow-primary/20 transition-all">UPLOAD MISSION</button>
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
