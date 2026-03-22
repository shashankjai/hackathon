'use client';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getTopics, generatePractice, submitAnswer, getMistakes } from '@/lib/api';

export default function Practice() {
  const [topics, setTopics] = useState({});
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [question, setQuestion] = useState(null);
  const [conceptInfo, setConceptInfo] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [isRecovery, setIsRecovery] = useState(false);
  const [mistakes, setMistakes] = useState([]);
  const [showMistakes, setShowMistakes] = useState(false);
  const [loading, setLoading] = useState(true);
  const [answering, setAnswering] = useState(false);
  const timerRef = useRef(null);
  const startTime = useRef(null);

  useEffect(() => { loadTopics(); }, []);

  async function loadTopics() {
    try {
      const t = await getTopics();
      setTopics(t);
    } catch (err) { console.error(err); }
    setLoading(false);
  }

  async function startPractice(topicName) {
    setSelectedTopic(topicName);
    setFeedback(null);
    setSelectedAnswer(null);
    try {
      const data = await generatePractice(topicName);
      if (data.questions?.length > 0) {
        setQuestion(data.questions[0]);
        setConceptInfo(data.concept);
        setIsRecovery(data.isRecoveryMode);
        startTime.current = Date.now();
      }
    } catch (err) { console.error(err); }
  }

  async function handleSubmit() {
    if (selectedAnswer === null || !question) return;
    setAnswering(true);
    const timeTaken = Math.round((Date.now() - startTime.current) / 1000);
    try {
      const result = await submitAnswer(question.id, selectedAnswer, timeTaken);
      setFeedback(result);
    } catch (err) { console.error(err); }
    setAnswering(false);
  }

  async function loadMistakes() {
    try {
      const m = await getMistakes();
      setMistakes(m);
      setShowMistakes(true);
    } catch (err) { console.error(err); }
  }

  function nextQuestion() {
    startPractice(selectedTopic);
  }

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  // Mistake Replay View
  if (showMistakes) {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>🔁 Mistake Replay</h3>
          <button className="btn btn-secondary" onClick={() => setShowMistakes(false)}>← Back</button>
        </div>
        {mistakes.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎉</div>
            <p style={{ color: 'var(--text-secondary)' }}>No mistakes yet! Keep practicing.</p>
          </div>
        ) : mistakes.map((m, i) => (
          <motion.div key={i} className="card" style={{ marginBottom: '0.75rem' }}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <div style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem' }}>{m.question}</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <div style={{ padding: '0.5rem', borderRadius: 8, background: 'rgba(255,71,87,0.1)', border: '1px solid rgba(255,71,87,0.2)', fontSize: '0.8rem' }}>
                ❌ Your answer: {m.yourAnswer}
              </div>
              <div style={{ padding: '0.5rem', borderRadius: 8, background: 'rgba(0,210,160,0.1)', border: '1px solid rgba(0,210,160,0.2)', fontSize: '0.8rem' }}>
                ✅ Correct: {m.correctAnswer}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span className="tag tag-weak">{m.errorType}</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{m.concept} · {m.timeTaken}s</span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>💡 {m.recommendation}</p>
          </motion.div>
        ))}
      </div>
    );
  }

  // Question View
  if (question && !feedback) {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{selectedTopic}</h3>
            {conceptInfo && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Mastery: {conceptInfo.mastery}% · {conceptInfo.subject}</span>}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {isRecovery && <span className="tag tag-weak" style={{ animation: 'pulse-glow 2s infinite' }}>🔄 Recovery Mode</span>}
            <span className="tag tag-moderate">{question.difficulty}</span>
          </div>
        </div>

        <motion.div className="card" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
          <div style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1.5rem', lineHeight: 1.6 }}>
            {question.question}
          </div>
          {question.options.map((opt, i) => (
            <motion.button key={i}
              className={`option-btn ${selectedAnswer === i ? 'selected' : ''}`}
              onClick={() => setSelectedAnswer(i)}
              whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
            >
              <span style={{ fontWeight: 700, marginRight: '0.75rem', color: 'var(--accent-secondary)' }}>
                {String.fromCharCode(65 + i)}.
              </span>
              {opt}
            </motion.button>
          ))}
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
            <motion.button className="btn btn-primary" onClick={handleSubmit}
              disabled={selectedAnswer === null || answering}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              {answering ? 'Evaluating...' : '✓ Submit Answer'}
            </motion.button>
            <button className="btn btn-secondary" onClick={() => { setQuestion(null); setSelectedTopic(null); }}>
              ← Back to Topics
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // Feedback View
  if (feedback) {
    return (
      <div>
        <motion.div className="card" style={{
          marginBottom: '1.5rem',
          background: feedback.isCorrect
            ? 'linear-gradient(135deg, rgba(0,210,160,0.1), rgba(0,210,160,0.05))'
            : 'linear-gradient(135deg, rgba(255,71,87,0.1), rgba(255,71,87,0.05))',
          borderColor: feedback.isCorrect ? 'rgba(0,210,160,0.3)' : 'rgba(255,71,87,0.3)',
        }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>{feedback.isCorrect ? '🎉' : '😔'}</div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: feedback.isCorrect ? 'var(--success)' : 'var(--danger)', marginBottom: '0.5rem' }}>
            {feedback.isCorrect ? 'Correct!' : 'Incorrect'}
          </h3>
          {!feedback.isCorrect && (
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              Correct answer: <strong style={{ color: 'var(--success)' }}>{feedback.correctAnswerText}</strong>
            </p>
          )}
          {feedback.errorType && (
            <span className="tag tag-weak" style={{ marginBottom: '0.5rem' }}>
              Error Type: {feedback.errorType}
            </span>
          )}
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
            💡 {feedback.recommendation}
          </p>
        </motion.div>

        {/* Updated Concept Stats */}
        <div className="grid-3" style={{ marginBottom: '1.5rem' }}>
          {[
            { label: 'Mastery', value: `${feedback.concept.mastery}%`, color: feedback.concept.mastery >= 70 ? 'var(--success)' : feedback.concept.mastery >= 40 ? 'var(--warning)' : 'var(--danger)' },
            { label: 'Memory Strength', value: `${Math.round(feedback.concept.memoryStrength * 100)}%`, color: 'var(--info)' },
            { label: 'Forgetting Risk', value: `${Math.round(feedback.concept.forgettingProbability * 100)}%`, color: 'var(--warning)' },
          ].map((s, i) => (
            <motion.div key={i} className="card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <div className="card-title">{s.label}</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: s.color }}>{s.value}</div>
            </motion.div>
          ))}
        </div>

        {/* Knowledge Graph Propagation */}
        {feedback.propagationResults?.length > 0 && (
          <motion.div className="card" style={{ marginBottom: '1.5rem', borderColor: 'rgba(255,165,2,0.3)' }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
            <div className="card-title">🧩 Knowledge Graph Updated</div>
            {feedback.propagationResults.map((p, i) => (
              <div key={i} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border-color)', fontSize: '0.85rem' }}>
                <strong>{p.concept}</strong>: {p.oldMastery}% → {p.newMastery}%
                <span style={{ color: 'var(--text-muted)', marginLeft: '0.5rem', fontSize: '0.75rem' }}>({p.reason})</span>
              </div>
            ))}
          </motion.div>
        )}

        {feedback.needsRecovery && (
          <motion.div className="card" style={{ marginBottom: '1.5rem', borderColor: 'rgba(255,71,87,0.3)', background: 'rgba(255,71,87,0.05)' }}
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>⚡</div>
            <h4 style={{ color: 'var(--danger)', marginBottom: '0.25rem' }}>Recovery Mode Activated</h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Easier questions and extra revision have been added to your plan.</p>
          </motion.div>
        )}

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <motion.button className="btn btn-primary" onClick={nextQuestion} whileHover={{ scale: 1.02 }}>Next Question →</motion.button>
          <button className="btn btn-secondary" onClick={() => { setQuestion(null); setFeedback(null); setSelectedTopic(null); setSelectedAnswer(null); }}>Back to Topics</button>
        </div>
      </div>
    );
  }

  // Topic Selection View
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Select a Topic to Practice</h3>
        <button className="btn btn-secondary" onClick={loadMistakes}>🔁 Mistake Replay</button>
      </div>
      {Object.entries(topics).map(([subject, conceptList]) => (
        <div key={subject} style={{ marginBottom: '1.5rem' }}>
          <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-secondary)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: 1 }}>
            {subject === 'Mathematics' ? '📐' : subject === 'Physics' ? '⚛️' : '🧪'} {subject}
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
            {conceptList.map(c => (
              <motion.div key={c.id} className="card" style={{ cursor: 'pointer', padding: '1rem' }}
                onClick={() => c.questionCount > 0 && startPractice(c.name)}
                whileHover={{ scale: 1.02, borderColor: 'var(--accent-primary)' }} whileTap={{ scale: 0.98 }}>
                <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.5rem' }}>{c.name}</div>
                <div className="progress-bar" style={{ marginBottom: '0.35rem' }}>
                  <div className={`progress-fill ${c.mastery >= 70 ? 'strong' : c.mastery >= 40 ? 'moderate' : 'weak'}`}
                    style={{ width: `${c.mastery}%` }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  <span>{c.mastery}% mastery</span>
                  <span>{c.questionCount} Qs</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
