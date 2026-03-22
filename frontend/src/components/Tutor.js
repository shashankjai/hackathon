'use client';
import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { askTutor } from '@/lib/api';

export default function Tutor() {
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      content: "Hey! 👋 I'm your **NeuroPrep AI Tutor**. Ask me anything about your subjects — I'll explain concepts, solve problems, and point you to the best resources.\n\nTry asking:\n• \"Explain Integration\"\n• \"How do Newton's Laws work?\"\n• \"What is Organic Chemistry?\"",
      sources: [],
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend() {
    if (!input.trim() || loading) return;
    const query = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: query }]);
    setLoading(true);

    try {
      const res = await askTutor(query);
      setMessages(prev => [...prev, {
        role: 'bot',
        content: res.response,
        sources: res.sources,
        conceptContext: res.conceptContext,
      }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'bot', content: 'Sorry, I encountered an error. Please try again.' }]);
    }
    setLoading(false);
  }

  return (
    <div className="chat-container">
      <div className="chat-messages">
        {messages.map((msg, i) => (
          <motion.div key={i}
            className={`chat-message ${msg.role}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {msg.role === 'bot' && (
              <div style={{ fontSize: '0.7rem', color: 'var(--accent-secondary)', marginBottom: '0.4rem', fontWeight: 600 }}>
                🤖 NeuroPrep AI
              </div>
            )}
            <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
            {msg.conceptContext && (
              <div style={{ marginTop: '0.75rem', padding: '0.6rem', background: 'rgba(108,92,231,0.1)', borderRadius: 8, fontSize: '0.8rem' }}>
                <strong>{msg.conceptContext.name}</strong> — Mastery: {msg.conceptContext.mastery}%
                <br /><span style={{ color: 'var(--text-muted)' }}>{msg.conceptContext.suggestion}</span>
              </div>
            )}
            {msg.sources?.length > 0 && (
              <div style={{ marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem' }}>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>📚 Sources:</div>
                {msg.sources.map((s, j) => (
                  <span key={j} className="stat-pill" style={{ fontSize: '0.65rem', margin: '0.15rem' }}>{s}</span>
                ))}
              </div>
            )}
          </motion.div>
        ))}
        {loading && (
          <div className="chat-message bot">
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity }}>●</motion.span>
              <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}>●</motion.span>
              <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}>●</motion.span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="chat-input-area">
        <input
          className="chat-input"
          placeholder="Ask me anything... (e.g., 'Explain Integration')"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
        />
        <motion.button className="btn btn-primary" onClick={handleSend} disabled={loading}
          whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          Send
        </motion.button>
      </div>
    </div>
  );
}
