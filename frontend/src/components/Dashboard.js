'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getConcepts, getCoachGreeting, getLearningDNA, getTodayPlan, getMemoryForecast } from '@/lib/api';

export default function Dashboard({ user, onNavigate }) {
  const [concepts, setConcepts] = useState([]);
  const [greeting, setGreeting] = useState(null);
  const [dna, setDna] = useState(null);
  const [plan, setPlan] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [c, g, d, p, f] = await Promise.all([
        getConcepts(), getCoachGreeting(), getLearningDNA(), getTodayPlan(), getMemoryForecast()
      ]);
      setConcepts(c);
      setGreeting(g);
      setDna(d);
      setPlan(p);
      setForecast(f.slice(0, 6));
    } catch (err) { console.error(err); }
    setLoading(false);
  }

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  const weakTopics = concepts.filter(c => c.masteryScore < 50).sort((a, b) => a.masteryScore - b.masteryScore);
  const revisionDue = concepts.filter(c => new Date(c.nextReview) <= new Date());
  const avgMastery = concepts.length ? Math.round(concepts.reduce((s, c) => s + c.masteryScore, 0) / concepts.length) : 0;

  return (
    <div>
      {/* Daily Coach */}
      {greeting && (
        <motion.div className="card" style={{ marginBottom: '1.5rem', background: 'linear-gradient(135deg, rgba(108,92,231,0.15), rgba(116,185,255,0.1))' }}
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                {greeting.greeting} 👋
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: 600 }}>
                {greeting.message}
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>Days Until Exam</div>
              <div className="card-value" style={{ fontSize: '1.8rem' }}>{greeting.daysUntilExam}</div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Stats Row */}
      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        {[
          { label: 'Overall Mastery', value: `${avgMastery}%`, color: avgMastery >= 70 ? 'var(--success)' : avgMastery >= 40 ? 'var(--warning)' : 'var(--danger)' },
          { label: 'Weak Topics', value: weakTopics.length, color: 'var(--danger)' },
          { label: 'Due for Revision', value: revisionDue.length, color: 'var(--warning)' },
          { label: 'Total Concepts', value: concepts.length, color: 'var(--info)' },
        ].map((stat, i) => (
          <motion.div key={i} className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}>
            <div className="card-title">{stat.label}</div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: stat.color }}>{stat.value}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid-dashboard">
        {/* Left Column */}
        <div>
          {/* Today's Plan */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div className="card-title" style={{ marginBottom: 0 }}>📅 Today's Study Plan</div>
              <span className="tag tag-moderate">{plan?.completedTasks || 0}/{plan?.totalTasks || 0} done</span>
            </div>
            {plan?.tasks?.slice(0, 5).map((task, i) => (
              <motion.div key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                <div className={`task-checkbox ${task.completed ? 'checked' : ''}`}>
                  {task.completed && '✓'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{task.conceptName}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {task.type === 'revision' ? '🔄 Revision' : task.type === 'practice' ? '📝 Practice' : '💪 Strengthen'} · {task.duration}min
                  </div>
                </div>
                <span className={`tag ${task.priority === 'high' ? 'tag-weak' : 'tag-moderate'}`}>{task.priority}</span>
              </motion.div>
            ))}
            <button className="btn btn-secondary" style={{ width: '100%', marginTop: '0.75rem', justifyContent: 'center' }}
              onClick={() => onNavigate('planner')}>View Full Plan →</button>
          </div>

          {/* Forget Meter */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="card-title">📉 Forget Meter — Memory Prediction</div>
            {forecast.map((f, i) => (
              <motion.div key={f.id} style={{ marginBottom: '0.85rem' }}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>{f.name}</span>
                  <span style={{ fontSize: '0.75rem', color: f.forgettingProbability > 0.6 ? 'var(--danger)' : f.forgettingProbability > 0.3 ? 'var(--warning)' : 'var(--success)' }}>
                    {Math.round(f.forgettingProbability * 100)}% forgetting risk
                  </span>
                </div>
                <div className="forget-meter">
                  <motion.div className="forget-meter-fill"
                    style={{
                      width: `${f.forgettingProbability * 100}%`,
                      background: f.forgettingProbability > 0.6 ? 'var(--danger)' : f.forgettingProbability > 0.3 ? 'var(--warning)' : 'var(--success)',
                    }}
                    initial={{ width: 0 }} animate={{ width: `${f.forgettingProbability * 100}%` }}
                    transition={{ delay: i * 0.1, duration: 0.8 }}
                  />
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  ~{f.daysUntilForgotten} days until forgotten
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right Column */}
        <div>
          {/* Learning DNA */}
          {dna && (
            <div className="card" style={{ marginBottom: '1.5rem' }}>
              <div className="card-title">🧬 Learning DNA</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {[
                  { label: 'Speed', value: dna.learningSpeed, icon: '⚡' },
                  { label: 'Retention', value: dna.retentionRate, icon: '🧠' },
                  { label: 'Mistakes', value: `Mostly ${dna.dominantMistake}`, icon: '⚠️' },
                  { label: 'Best Time', value: dna.bestStudyTime, icon: '🕐' },
                  { label: 'Accuracy', value: `${dna.overallAccuracy}%`, icon: '🎯' },
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid var(--border-color)' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{item.icon} {item.label}</span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Weak Topics */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="card-title">⚠️ Weak Topics</div>
            {weakTopics.slice(0, 6).map((c, i) => (
              <motion.div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.6rem', padding: '0.5rem 0' }}
                initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>{c.name}</div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{c.subject}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: c.masteryScore < 40 ? 'var(--danger)' : 'var(--warning)' }}>
                    {c.masteryScore}%
                  </div>
                  <div className="progress-bar" style={{ width: 60 }}>
                    <div className={`progress-fill ${c.masteryScore < 40 ? 'weak' : 'moderate'}`}
                      style={{ width: `${c.masteryScore}%` }} />
                  </div>
                </div>
              </motion.div>
            ))}
            <button className="btn btn-secondary" style={{ width: '100%', marginTop: '0.5rem', justifyContent: 'center' }}
              onClick={() => onNavigate('practice')}>Practice Weak Topics →</button>
          </div>

          {/* Revision Queue */}
          <div className="card">
            <div className="card-title">🔄 Revision Queue</div>
            {revisionDue.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No revisions due today! 🎉</p>
            ) : (
              revisionDue.slice(0, 5).map((c, i) => (
                <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid var(--border-color)' }}>
                  <span style={{ fontSize: '0.8rem' }}>{c.name}</span>
                  <span className="tag tag-weak" style={{ fontSize: '0.6rem' }}>Due</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
