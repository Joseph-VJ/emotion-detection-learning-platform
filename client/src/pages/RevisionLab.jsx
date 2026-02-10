import React, { useEffect, useState } from 'react';
import { GameLayer } from '../components/game/GameLayer';
import Sidebar from '../components/layout/Sidebar';
import { customerAPI, missionsAPI } from '../api';

export default function RevisionLab({ user, onNavigate }) {
  const [tasks, setTasks] = useState([]);
  const [missions, setMissions] = useState([]);
  const [selectedMissionId, setSelectedMissionId] = useState('');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const loadTasks = async () => {
    try {
      const response = await customerAPI.getRevisionTasks();
      setTasks(response.data?.data || []);
    } catch (error) {
      console.error('Failed to load revision tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const missionRes = await missionsAPI.getAll();
        const list = missionRes.data?.missions || [];
        setMissions(list);
        if (list[0]?.id) setSelectedMissionId(list[0].id);
      } catch (error) {
        console.error('Failed to load missions:', error);
      }
      await loadTasks();
    };
    bootstrap();
  }, []);

  const handleGenerate = async () => {
    try {
      setGenerating(true);
      await customerAPI.generateRevisionTasks({
        missionId: selectedMissionId || undefined,
      });
      await loadTasks();
    } catch (error) {
      console.error('Failed to generate revision tasks:', error);
    } finally {
      setGenerating(false);
    }
  };

  const updateTaskStatus = async (taskId, status) => {
    try {
      await customerAPI.updateRevisionTask(taskId, { status });
      setTasks((prev) => prev.map((task) => (task.id === taskId ? { ...task, status } : task)));
    } catch (error) {
      console.error('Failed to update task status:', error);
    }
  };

  return (
    <GameLayer user={user}>
      <div className="flex min-h-screen">
        <Sidebar user={user} onNavigate={onNavigate} activeItem="revision-lab" />
        <main className="flex-1 p-6 overflow-y-auto">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Revision Lab</h1>
          <p className="text-text-muted mb-6">Generate focused recovery tasks from low-focus moments.</p>

          <div className="bg-surface/40 border border-border/60 rounded-xl p-4 mb-6 flex flex-col md:flex-row gap-3">
            <select
              value={selectedMissionId}
              onChange={(e) => setSelectedMissionId(e.target.value)}
              className="flex-1 px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
            >
              <option value="">All Missions</option>
              {missions.map((mission) => (
                <option key={mission.id} value={mission.id}>{mission.title}</option>
              ))}
            </select>
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white font-semibold disabled:opacity-50"
            >
              {generating ? 'Generating...' : 'Generate Tasks'}
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
          ) : tasks.length === 0 ? (
            <p className="text-text-muted">No revision tasks yet. Generate tasks to begin.</p>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <div key={task.id} className="bg-surface/40 border border-border/60 rounded-xl p-4">
                  <p className="text-text-primary mb-2">{task.prompt}</p>
                  <p className="text-text-muted text-sm mb-3">
                    Source: {task.mission?.title || task.missionId} | Emotion: {task.sourceEmotion} | Time: {Math.floor(task.sourceTimestamp || 0)}s
                  </p>
                  <div className="flex gap-2">
                    {['todo', 'in_progress', 'done'].map((status) => (
                      <button
                        key={status}
                        onClick={() => updateTaskStatus(task.id, status)}
                        className={`px-3 py-1 rounded-lg text-sm capitalize ${
                          task.status === status
                            ? 'bg-primary text-white'
                            : 'bg-surface/60 text-text-muted hover:text-text-primary'
                        }`}
                      >
                        {status.replace('_', ' ')}
                      </button>
                    ))}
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
