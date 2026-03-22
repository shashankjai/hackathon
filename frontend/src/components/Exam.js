'use client';
import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { generatePractice, submitAnswer } from '@/lib/api';

export default function Exam() {
  const [started, setStarted] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [results, setResults] = useState(null);
  const [panicDetected, setPanicDetected] = useState(false);
  const timerRef = useRef(null);
  const answerTimesRef = useRef({});

  const examTopics = ['Integration', 'Derivatives', 'Kinematics', 'Newton\'s Laws', 'Atomic Structure',
    'Quadratic Equations', 'Trigonometry', 'Limits', 'Electrostatics', 'Organic Chemistry'];

  async function startExam() {
    setStarted(true);
    setTimeLeft(30 * 60); // 30 min
    const allQuestions = [];

    for (const topic of examTopics) {
      try {
        const data = await generatePractice(topic);
        if (data.questions?.length > 0) {
          allQuestions.push({ ...data.questions[0], topic, subject: data.concept?.subject });
        }
      } catch (e) { /* skip */ }
    }

    setQuestions(allQuestions);
    answerTimesRef.current = {};

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(timerRef.current); return 0; }
        return prev - 1;
      });
    }, 1000);
  }

  useEffect(() => () => clearInterval(timerRef.current), []);

  function selectAnswer(qIndex, ansIndex) {
    const now = Date.now();
    const prevTime = answerTimesRef.current[qIndex];
    answerTimesRef.current[qIndex] = now;

    setAnswers(prev => ({ ...prev, [qIndex]: ansIndex }));

    // Panic detection: 3+ fast incorrect-seeming answers
    const recentFast = Object.values(answerTimesRef.current)
      .filter(t => now - t < 30000).length;
    if (recentFast >= 3 && timeLeft < 10 * 60) {
      setPanicDetected(true);
    }
  }

  async function finishExam() {
    clearInterval(timerRef.current);
    let correct = 0;
    const details = [];

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const selected = answers[i];
      const isCorrect = selected === q.correctAnswer;
      if (isCorrect) correct++;
      details.push({ question: q.question, topic: q.topic, selected, correct: q.correctAnswer, isCorrect });
    }

    setResults({
      total: questions.length,
      correct,
      score: Math.round((correct / questions.length) * 100),
      details,
    });
  }

  const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  // Not started
  if (!started) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}
          style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎯</motion.div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Exam Simulator</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem', maxWidth: 500, margin: '0 auto 1.5rem' }}>
          Take a timed mock exam across all topics. Includes adaptive difficulty and panic detection.
        </p>
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          {examTopics.map(t => <span key={t} className="stat-pill">{t}</span>)}
        </div>
        <motion.button className="btn btn-primary" style={{ padding: '1rem 3rem', fontSize: '1rem' }}
          onClick={startExam} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          🚀 Start Exam (30 min)
        </motion.button>
      </div>
    );
  }

  // Results
  if (results) {
    return (
      <div>
        <motion.div className="card" style={{ textAlign: 'center', marginBottom: '1.5rem',
          background: results.score >= 70 ? 'linear-gradient(135deg, rgba(0,210,160,0.1), rgba(0,210,160,0.05))' : 'linear-gradient(135deg, rgba(255,165,2,0.1), rgba(255,165,2,0.05))' }}
          initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>{results.score >= 70 ? '🎉' : '💪'}</div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Exam Complete</h2>
          <div className="card-value" style={{ fontSize: '3rem', margin: '0.5rem 0' }}>{results.score}%</div>
          <p style={{ color: 'var(--text-secondary)' }}>{results.correct} / {results.total} correct</p>
          {panicDetected && (
            <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(255,71,87,0.1)', borderRadius: 8, fontSize: '0.85rem', color: 'var(--danger)' }}>
              ⚠️ Panic pattern detected — you rushed through the last questions. Practice staying calm under time pressure.
            </div>
          )}
        </motion.div>

        {results.details.map((d, i) => (
          <div key={i} className="card" style={{ marginBottom: '0.5rem', padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '1rem' }}>{d.isCorrect ? '✅' : '❌'}</span>
            <div style={{ flex: 1, fontSize: '0.85rem' }}>
              <div style={{ fontWeight: 500 }}>{d.question}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{d.topic}</div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Exam in progress
  const currentQ = questions[currentIndex];

  return (
    <div>
      {/* Timer and palette bar */}
      <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div className="card-title" style={{ marginBottom: '0.25rem' }}>Time Remaining</div>
              <div className="timer-display" style={{ color: timeLeft < 300 ? 'var(--danger)' : undefined }}>
                {formatTime(timeLeft)}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="card-title" style={{ marginBottom: '0.25rem' }}>Progress</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                {Object.keys(answers).length} / {questions.length}
              </div>
            </div>
          </div>
          {panicDetected && (
            <motion.div style={{ marginTop: '0.75rem', padding: '0.5rem', background: 'rgba(255,71,87,0.1)', borderRadius: 8, fontSize: '0.75rem', color: 'var(--danger)' }}
              animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1, repeat: Infinity }}>
              ⚠️ Slow down — panic pattern detected
            </motion.div>
          )}
        </div>

        <div className="card" style={{ width: 250 }}>
          <div className="card-title">Question Palette</div>
          <div className="question-palette">
            {questions.map((_, i) => (
              <button key={i}
                className={`palette-btn ${currentIndex === i ? 'current' : ''} ${answers[i] !== undefined ? 'answered' : ''}`}
                onClick={() => setCurrentIndex(i)}>
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Current Question */}
      {currentQ && (
        <motion.div className="card" key={currentIndex} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span className="tag tag-moderate">{currentQ.topic}</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Q{currentIndex + 1} of {questions.length}</span>
          </div>
          <div style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1.5rem', lineHeight: 1.6 }}>
            {currentQ.question}
          </div>
          {currentQ.options.map((opt, i) => (
            <motion.button key={i}
              className={`option-btn ${answers[currentIndex] === i ? 'selected' : ''}`}
              onClick={() => selectAnswer(currentIndex, i)}
              whileHover={{ scale: 1.01 }}>
              <span style={{ fontWeight: 700, marginRight: '0.75rem', color: 'var(--accent-secondary)' }}>
                {String.fromCharCode(65 + i)}.
              </span>
              {opt}
            </motion.button>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem' }}>
            <button className="btn btn-secondary" disabled={currentIndex === 0}
              onClick={() => setCurrentIndex(i => i - 1)}>← Previous</button>
            {currentIndex < questions.length - 1 ? (
              <button className="btn btn-primary" onClick={() => setCurrentIndex(i => i + 1)}>Next →</button>
            ) : (
              <motion.button className="btn btn-success" onClick={finishExam}
                whileHover={{ scale: 1.05 }}>🏁 Finish Exam</motion.button>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
