'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getTodayPlan, completeTask, generatePlan } from '@/lib/api';

export default function Planner() {
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadPlan(); }, []);

  async function loadPlan() {
    try {
      const p = await getTodayPlan();
      setPlan(p);
    } catch (err) { console.error(err); }
    setLoading(false);
  }

  async function handleComplete(taskId) {
    try {
      const updated = await completeTask(taskId);
      setPlan(updated);
    } catch (err) { console.error(err); }
  }

  async function handleRegenerate() {
    setLoading(true);
    try {
      const p = await generatePlan();
      setPlan(p);
    } catch (err) { console.error(err); }
    setLoading(false);
  }

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  const completionPct = plan ? Math.round((plan.completedTasks / plan.totalTasks) * 100) : 0;

  return (
    <div>
      {/* Plan Overview */}
      <div className="grid-3" style={{ marginBottom: '1.5rem' }}>
        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="card-title">Total Tasks</div>
          <div className="card-value">{plan?.totalTasks || 0}</div>
        </motion.div>
        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="card-title">Study Time</div>
          <div className="card-value">{plan?.totalMinutes || 0}m</div>
        </motion.div>
        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div className="card-title">Completion</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: completionPct >= 70 ? 'var(--success)' : completionPct >= 40 ? 'var(--warning)' : 'var(--danger)' }}>
            {completionPct}%
          </div>
          <div className="progress-bar" style={{ marginTop: '0.5rem' }}>
            <motion.div className={`progress-fill ${completionPct >= 70 ? 'strong' : completionPct >= 40 ? 'moderate' : 'weak'}`}
              initial={{ width: 0 }} animate={{ width: `${completionPct}%` }} transition={{ duration: 0.8 }} />
          </div>
        </motion.div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <motion.button className="btn btn-primary" onClick={handleRegenerate} whileHover={{ scale: 1.02 }}>
          🔄 Regenerate Plan
        </motion.button>
      </div>

      {/* Task List */}
      <div className="card">
        <div className="card-title">📋 Today's Schedule — {plan?.date}</div>
        {plan?.tasks?.map((task, i) => (
          <motion.div key={task.id}
            className={`task-item ${task.completed ? 'completed' : ''}`}
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
          >
            <div className={`task-checkbox ${task.completed ? 'checked' : ''}`}
              onClick={() => !task.completed && handleComplete(task.id)}>
              {task.completed && '✓'}
            </div>
            <div style={{ flex: 1 }}>
              <div className="task-name" style={{ fontWeight: 600, fontSize: '0.9rem' }}>{task.conceptName}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>{task.reason}</div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span className="stat-pill">
                {task.type === 'revision' ? '🔄' : task.type === 'practice' ? '📝' : '💪'} {task.type}
              </span>
              <span className="stat-pill">⏱️ {task.duration}m</span>
              <span className={`tag ${task.priority === 'high' ? 'tag-weak' : 'tag-moderate'}`}>{task.priority}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
