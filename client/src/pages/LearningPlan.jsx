import React, { useEffect, useState } from 'react';
import { GameLayer } from '../components/game/GameLayer';
import Sidebar from '../components/layout/Sidebar';
import { customerAPI, missionsAPI } from '../api';

export default function LearningPlan({ user, onNavigate, onLogout }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [availableSubjects, setAvailableSubjects] = useState([]);
  const [form, setForm] = useState({
    goalType: 'skill_growth',
    weeklyMinutes: 180,
    targetSubjectsText: '',
  });
  const [plan, setPlan] = useState(null);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        setLoading(true);
        const [planRes, missionRes] = await Promise.all([
          customerAPI.getLearningPlan(),
          missionsAPI.getAll(),
        ]);

        const missionSubjects = [...new Set((missionRes.data?.missions || []).map((m) => m.subject).filter(Boolean))];
        setAvailableSubjects(missionSubjects);

        const currentPlan = planRes.data?.data || null;
        if (currentPlan) {
          setPlan(currentPlan);
          setForm({
            goalType: currentPlan.goalType || 'skill_growth',
            weeklyMinutes: currentPlan.weeklyMinutes || 180,
            targetSubjectsText: Array.isArray(currentPlan.targetSubjects) ? currentPlan.targetSubjects.join(', ') : '',
          });
        }
      } catch (error) {
        console.error('Failed to load learning plan:', error);
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, []);

  const handleSave = async (event) => {
    event.preventDefault();
    setMessage('');
    setSaving(true);
    try {
      const payload = {
        goalType: form.goalType,
        weeklyMinutes: Number(form.weeklyMinutes) || 180,
        targetSubjects: form.targetSubjectsText
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
      };
      const response = await customerAPI.upsertLearningPlan(payload);
      setPlan(response.data?.data || null);
      setMessage('Learning plan saved.');
    } catch (error) {
      setMessage(error.response?.data?.error || 'Failed to save learning plan.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <GameLayer user={user}>
      <div className="flex min-h-screen">
        <Sidebar user={user} onNavigate={onNavigate} activeItem="learning-plan" />
        <main className="flex-1 p-6 overflow-y-auto">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Learning Plan</h1>
          <p className="text-text-muted mb-6">Define your weekly goal and let EduQuest generate your study structure.</p>

          <form onSubmit={handleSave} className="bg-surface/40 border border-border/60 rounded-xl p-6 mb-6 space-y-4">
            <div>
              <label className="block text-text-primary text-sm mb-2">Goal Type</label>
              <select
                value={form.goalType}
                onChange={(e) => setForm((prev) => ({ ...prev, goalType: e.target.value }))}
                className="w-full px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
              >
                <option value="skill_growth">Skill Growth</option>
                <option value="exam_readiness">Exam Readiness</option>
                <option value="project_build">Project Build</option>
              </select>
            </div>
            <div>
              <label className="block text-text-primary text-sm mb-2">Weekly Minutes</label>
              <input
                type="number"
                min="60"
                step="15"
                value={form.weeklyMinutes}
                onChange={(e) => setForm((prev) => ({ ...prev, weeklyMinutes: e.target.value }))}
                className="w-full px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
              />
            </div>
            <div>
              <label className="block text-text-primary text-sm mb-2">Target Subjects (comma separated)</label>
              <input
                type="text"
                value={form.targetSubjectsText}
                onChange={(e) => setForm((prev) => ({ ...prev, targetSubjectsText: e.target.value }))}
                className="w-full px-4 py-2 rounded-lg bg-surface/60 border border-border/60 text-text-primary"
                placeholder={availableSubjects.join(', ') || 'Computer Science, Mathematics'}
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white font-semibold disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Learning Plan'}
            </button>
            {message && <p className="text-sm text-text-muted">{message}</p>}
          </form>

          <section className="bg-surface/40 border border-border/60 rounded-xl p-6">
            <h2 className="text-xl font-semibold text-text-primary mb-4">Generated Plan</h2>
            {plan?.planJson ? (
              <div className="space-y-4">
                <p className="text-text-muted">
                  Sessions per week: <span className="text-text-primary font-medium">{plan.planJson.sessionsPerWeek}</span> | Session length:{' '}
                  <span className="text-text-primary font-medium">{plan.planJson.sessionMinutes} min</span>
                </p>
                <div className="grid gap-3">
                  {(plan.planJson.milestones || []).map((milestone, index) => (
                    <div key={index} className="p-3 rounded-lg bg-surface/50 border border-border/40">
                      <p className="text-text-primary font-medium">Week {milestone.week}: {milestone.subject}</p>
                      <p className="text-text-muted text-sm">{milestone.target}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-text-muted">Save a plan to see generated milestones.</p>
            )}
          </section>
        </main>
      </div>
    </GameLayer>
  );
}
