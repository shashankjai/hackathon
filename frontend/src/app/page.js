'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { demoLogin, setToken, getToken } from '@/lib/api';
import Dashboard from '@/components/Dashboard';
import Practice from '@/components/Practice';
import Planner from '@/components/Planner';
import Tutor from '@/components/Tutor';
import Exam from '@/components/Exam';
import Analytics from '@/components/Analytics';
import KnowledgeGraphPage from '@/components/KnowledgeGraphPage';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
  { id: 'practice', label: 'Practice', icon: '📝' },
  { id: 'planner', label: 'Study Planner', icon: '📅' },
  { id: 'tutor', label: 'AI Tutor', icon: '🤖' },
  { id: 'exam', label: 'Exam Simulator', icon: '🎯' },
  { id: 'analytics', label: 'Analytics', icon: '📊' },
  { id: 'knowledge-graph', label: 'Knowledge Graph', icon: '🧩' },
];

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState('dashboard');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (token) {
      setIsLoggedIn(true);
      setUser({ name: 'Shashank', examType: 'JEE' });
    }
    setLoading(false);
  }, []);

  const handleDemoLogin = async () => {
    try {
      const data = await demoLogin();
      setToken(data.token);
      setUser(data.user);
      setIsLoggedIn(true);
    } catch (err) {
      console.error('Login failed:', err);
    }
  };

  if (loading) {
    return <div className="loading" style={{ minHeight: '100vh' }}><div className="spinner"></div></div>;
  }

  if (!isLoggedIn) {
    return (
      <div className="login-container">
        <motion.div
          className="login-card"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            style={{ fontSize: '3.5rem', marginBottom: '1rem' }}
          >
            🧠
          </motion.div>
          <h1>NeuroPrep</h1>
          <p>Your Cognitive Twin for Competitive Exam Preparation</p>
          <motion.button
            className="btn btn-primary"
            style={{ width: '100%', padding: '1rem', fontSize: '1rem', justifyContent: 'center' }}
            onClick={handleDemoLogin}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            🚀 Start Demo Experience
          </motion.button>
          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
            {['JEE', 'NEET', 'UPSC'].map(exam => (
              <span key={exam} className="stat-pill">{exam}</span>
            ))}
          </div>
        </motion.div>
      </div>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': return <Dashboard user={user} onNavigate={setActivePage} />;
      case 'practice': return <Practice />;
      case 'planner': return <Planner />;
      case 'tutor': return <Tutor />;
      case 'exam': return <Exam />;
      case 'analytics': return <Analytics />;
      case 'knowledge-graph': return <KnowledgeGraphPage />;
      default: return <Dashboard user={user} onNavigate={setActivePage} />;
    }
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>🧠 NeuroPrep</h1>
          <p>Cognitive Twin</p>
        </div>
        <nav className="sidebar-nav">
          {navItems.map(item => (
            <motion.div
              key={item.id}
              className={`nav-item ${activePage === item.id ? 'active' : ''}`}
              onClick={() => setActivePage(item.id)}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.97 }}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </motion.div>
          ))}
        </nav>
        <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem' }}>
              {user?.name?.[0] || 'S'}
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{user?.name}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{user?.examType} Aspirant</div>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <div className="topbar">
          <h2 className="page-title">
            {navItems.find(n => n.id === activePage)?.icon}{' '}
            {navItems.find(n => n.id === activePage)?.label}
          </h2>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <span className="stat-pill">📚 {user?.examType}</span>
          </div>
        </div>
        <div className="page-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
