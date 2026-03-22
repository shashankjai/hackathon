'use client';
import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { getKnowledgeGraph, getKnowledgeGaps, getCriticalPath } from '@/lib/api';

export default function KnowledgeGraphPage() {
  const [graph, setGraph] = useState({ nodes: [], edges: [] });
  const [gaps, setGaps] = useState([]);
  const [critical, setCritical] = useState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [loading, setLoading] = useState(true);
  const canvasRef = useRef(null);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    try {
      const [g, ga, cr] = await Promise.all([
        getKnowledgeGraph(), getKnowledgeGaps(), getCriticalPath()
      ]);
      setGraph(g);
      setGaps(ga);
      setCritical(cr);
    } catch (err) { console.error(err); }
    setLoading(false);
  }

  if (loading) return <div className="loading"><div className="spinner"></div></div>;

  // Layout nodes in a force-directed-like layout (simulated)
  const subjects = {};
  graph.nodes.forEach(n => {
    if (!subjects[n.subject]) subjects[n.subject] = [];
    subjects[n.subject].push(n);
  });

  const subjectColors = { 'Mathematics': '#74b9ff', 'Physics': '#a29bfe', 'Chemistry': '#fd79a8' };
  const subjectList = Object.keys(subjects);

  // Position nodes by subject columns
  const nodePositions = {};
  subjectList.forEach((subject, sIdx) => {
    const nodes = subjects[subject];
    const colX = 80 + sIdx * (700 / subjectList.length);
    nodes.forEach((n, nIdx) => {
      nodePositions[n.id] = {
        x: colX + (nIdx % 3) * 90,
        y: 60 + Math.floor(nIdx / 3) * 120 + (nIdx % 2) * 30,
      };
    });
  });

  const getColor = (mastery) => {
    if (mastery >= 70) return 'var(--success)';
    if (mastery >= 40) return 'var(--warning)';
    return 'var(--danger)';
  };

  return (
    <div>
      {/* Legend */}
      <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '1rem' }}>
          {[
            { color: 'var(--success)', label: 'Strong (≥70%)' },
            { color: 'var(--warning)', label: 'Moderate (40-70%)' },
            { color: 'var(--danger)', label: 'Weak (<40%)' },
          ].map(l => (
            <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: l.color }} />
              {l.label}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {subjectList.map(s => (
            <span key={s} className="stat-pill" style={{ borderColor: subjectColors[s], color: subjectColors[s] }}>
              {s}
            </span>
          ))}
        </div>
      </div>

      {/* Graph Canvas */}
      <div className="kg-canvas" style={{ marginBottom: '1.5rem' }}>
        {/* SVG for edges */}
        <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
          {graph.edges.map((edge, i) => {
            const from = nodePositions[edge.from];
            const to = nodePositions[edge.to];
            if (!from || !to) return null;
            return (
              <line key={i}
                x1={from.x + 25} y1={from.y + 25}
                x2={to.x + 25} y2={to.y + 25}
                stroke="rgba(108, 92, 231, 0.2)"
                strokeWidth={1.5}
                strokeDasharray="4 4"
              />
            );
          })}
        </svg>

        {/* Nodes */}
        {graph.nodes.map(node => {
          const pos = nodePositions[node.id];
          if (!pos) return null;
          const color = getColor(node.mastery);
          return (
            <motion.div key={node.id}
              className="kg-node"
              style={{ left: pos.x, top: pos.y }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: Math.random() * 0.5, type: 'spring' }}
              onClick={() => setSelectedNode(selectedNode?.id === node.id ? null : node)}
            >
              <div className={`kg-node-circle ${node.status === 'weak' ? 'pulse-glow' : ''}`}
                style={{ color, borderColor: color, background: `${color}15` }}>
                {node.mastery}%
              </div>
              <div className="kg-node-label">{node.name}</div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid-2">
        {/* Selected Node Details */}
        <div>
          {selectedNode ? (
            <motion.div className="card" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="card-title">📌 {selectedNode.name}</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Mastery</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: getColor(selectedNode.mastery) }}>{selectedNode.mastery}%</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Confidence</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--info)' }}>{selectedNode.confidence}%</div>
                </div>
              </div>
              <div style={{ marginTop: '0.75rem' }}>
                <span className={`tag ${selectedNode.status === 'strong' ? 'tag-strong' : selectedNode.status === 'moderate' ? 'tag-moderate' : 'tag-weak'}`}>
                  {selectedNode.status}
                </span>
                <span className="stat-pill" style={{ marginLeft: '0.5rem' }}>{selectedNode.subject}</span>
              </div>
              {selectedNode.dependencies.length > 0 && (
                <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Dependencies: {graph.nodes.filter(n => selectedNode.dependencies.includes(n.id)).map(n => n.name).join(', ')}
                </div>
              )}
            </motion.div>
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              Click a node to see details
            </div>
          )}
        </div>

        {/* Knowledge Gaps */}
        <div className="card">
          <div className="card-title">🔍 Knowledge Gap Map</div>
          {gaps.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No critical knowledge gaps detected! 🎉</p>
          ) : gaps.slice(0, 6).map((g, i) => (
            <div key={i} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border-color)', fontSize: '0.8rem' }}>
              <div style={{ fontWeight: 600, color: 'var(--danger)' }}>{g.blockedBy} → {g.concept}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>{g.impact}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Critical Path */}
      {critical.length > 0 && (
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <div className="card-title">🚨 Critical Path — Needs Immediate Attention</div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {critical.map((c, i) => (
              <motion.div key={i} style={{ padding: '0.85rem', borderRadius: 12, border: '1px solid rgba(255,71,87,0.2)', background: 'rgba(255,71,87,0.05)', minWidth: 160 }}
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
                <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.25rem' }}>{c.name}</div>
                <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--danger)' }}>{c.mastery}%</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  Blocks: {c.dependents.join(', ') || 'None'}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
