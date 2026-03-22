'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, PieChart, Pie, Cell } from 'recharts';
import { getLearningDNA, getWeaknessReport, getExamProbability, getStudyEfficiency } from '@/lib/api';

const COLORS = ['#6c5ce7', '#a29bfe', '#74b9ff', '#00d2a0', '#ffa502', '#ff4757', '#fd79a8', '#55efc4'];

export default function Analytics() {
  const [dna, setDna] = useState(null);
  const [weakness, setWeakness] = useState(null);
  const [examProb, setExamProb] = useState([]);
  const [efficiency, setEfficiency] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    try {
      const [d, w, e, ef] = await Promise.all([
        getLearningDNA(), getWeaknessReport(), getExamProbability(), getStudyEfficiency()
      ]);
      setDna(d);
      setWeakness(w);
      setExamProb(e);
      setEfficiency(ef);
    } catch (err) { console.error(err); }
    setLoading(false);
  }

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  const radarData = examProb.slice(0, 8).map(e => ({ concept: e.concept.length > 10 ? e.concept.slice(0, 10) + '..' : e.concept, mastery: e.mastery, examImportance: e.examProbability }));
  const barData = examProb.slice(0, 12).map(e => ({ name: e.concept.length > 8 ? e.concept.slice(0, 8) + '..' : e.concept, mastery: e.mastery, target: 70 }));
  const mistakePie = dna?.mistakeDistribution ? Object.entries(dna.mistakeDistribution).map(([k, v]) => ({ name: k, value: v })) : [];

  return (
    <div>
      {/* Top Stats */}
      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        {[
          { label: 'Overall Accuracy', value: `${dna?.overallAccuracy || 0}%`, color: 'var(--info)' },
          { label: 'Retention Score', value: `${dna?.retentionScore || 0}%`, color: 'var(--success)' },
          { label: 'Study Time', value: `${efficiency?.totalStudyMinutes || 0}m`, color: 'var(--accent-secondary)' },
          { label: 'Weak Concepts', value: weakness?.totalWeakConcepts || 0, color: 'var(--danger)' },
        ].map((s, i) => (
          <motion.div key={i} className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <div className="card-title">{s.label}</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: s.color }}>{s.value}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        {/* Mastery vs Target Chart */}
        <motion.div className="card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <div className="card-title">📊 Concept Mastery vs Target (70%)</div>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -10, bottom: 50 }}>
                <XAxis dataKey="name" angle={-45} textAnchor="end" fontSize={10} stroke="#5a5a7a" />
                <YAxis domain={[0, 100]} fontSize={10} stroke="#5a5a7a" />
                <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(108,92,231,0.2)', borderRadius: 8, fontSize: '0.8rem' }} />
                <Bar dataKey="mastery" fill="#6c5ce7" radius={[4, 4, 0, 0]} />
                <Bar dataKey="target" fill="rgba(255,165,2,0.3)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Radar: Mastery vs Exam Importance */}
        <motion.div className="card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <div className="card-title">🎯 Mastery vs Exam Importance</div>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(108,92,231,0.15)" />
                <PolarAngleAxis dataKey="concept" fontSize={9} stroke="#8888a8" />
                <PolarRadiusAxis domain={[0, 100]} fontSize={8} stroke="#5a5a7a" />
                <Radar name="Mastery" dataKey="mastery" stroke="#6c5ce7" fill="#6c5ce7" fillOpacity={0.3} />
                <Radar name="Exam Importance" dataKey="examImportance" stroke="#ffa502" fill="#ffa502" fillOpacity={0.15} />
                <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(108,92,231,0.2)', borderRadius: 8, fontSize: '0.8rem' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        {/* Mistake Distribution Pie */}
        <motion.div className="card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <div className="card-title">⚠️ Mistake Distribution</div>
          {mistakePie.length > 0 ? (
            <div style={{ width: '100%', height: 250, display: 'flex', alignItems: 'center' }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={mistakePie} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {mistakePie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(108,92,231,0.2)', borderRadius: 8, fontSize: '0.8rem' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', padding: '2rem', textAlign: 'center' }}>Not enough data yet.</p>
          )}
        </motion.div>

        {/* Learning DNA Card */}
        {dna && (
          <motion.div className="card" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            <div className="card-title">🧬 Learning DNA Profile</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {[
                { label: 'Learning Speed', value: dna.learningSpeed, detail: `Avg ${dna.avgTimePerQuestion}s per question` },
                { label: 'Retention Rate', value: dna.retentionRate, detail: `${dna.retentionScore}% retention score` },
                { label: 'Dominant Mistake', value: dna.dominantMistake, detail: 'Most common error pattern' },
                { label: 'Best Study Time', value: dna.bestStudyTime, detail: 'Peak performance window' },
                { label: 'Total Attempts', value: dna.totalAttempts, detail: `${dna.totalSessions} study sessions` },
              ].map((item, i) => (
                <div key={i} style={{ padding: '0.65rem', background: 'rgba(108,92,231,0.05)', borderRadius: 10, border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{item.label}</span>
                    <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--accent-secondary)' }}>{item.value}</span>
                  </div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{item.detail}</div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Weakness Report */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-title">🔍 Weakness Diagnosis Report</div>
        {weakness?.weaknesses?.length > 0 ? (
          <div>
            {weakness.weaknesses.map((w, i) => (
              <motion.div key={i} style={{ padding: '0.85rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '1rem' }}
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                <div style={{ width: 50, height: 50, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: w.mastery < 40 ? 'rgba(255,71,87,0.15)' : 'rgba(255,165,2,0.15)',
                  color: w.mastery < 40 ? 'var(--danger)' : 'var(--warning)', fontWeight: 800 }}>
                  {w.mastery}%
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{w.concept}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{w.subject} · Error: {w.dominantErrorType}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>💡 {w.recommendation}</div>
                </div>
                <span className={`tag ${w.mastery < 40 ? 'tag-weak' : 'tag-moderate'}`}>{w.accuracy}% accuracy</span>
              </motion.div>
            ))}
          </div>
        ) : (
          <p style={{ color: 'var(--text-muted)', padding: '2rem', textAlign: 'center' }}>All concepts above 60% mastery! 🎉</p>
        )}
      </div>

      {/* Exam Probability */}
      <div className="card">
        <div className="card-title">📊 PYQ Pattern Intelligence — Exam Probability</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.75rem' }}>
          {examProb.slice(0, 12).map((e, i) => (
            <motion.div key={i} style={{ padding: '0.85rem', borderRadius: 12, border: '1px solid var(--border-color)', background: 'var(--bg-card)' }}
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.03 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{e.concept}</span>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-secondary)' }}>{e.examProbability}%</span>
              </div>
              <div className="progress-bar" style={{ marginBottom: '0.3rem' }}>
                <div className={`progress-fill ${e.mastery >= 70 ? 'strong' : e.mastery >= 40 ? 'moderate' : 'weak'}`}
                  style={{ width: `${e.mastery}%` }} />
              </div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                Mastery: {e.mastery}% · {e.readiness}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Study Efficiency Insight */}
      {efficiency?.insight && (
        <motion.div className="card" style={{ marginTop: '1.5rem', background: 'linear-gradient(135deg, rgba(108,92,231,0.1), rgba(116,185,255,0.05))' }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
          <div className="card-title">💡 Study Efficiency Insight</div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{efficiency.insight}</p>
        </motion.div>
      )}
    </div>
  );
}
