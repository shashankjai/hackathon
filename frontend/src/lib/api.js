const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

let authToken = null;

export function setToken(token) {
  authToken = token;
  if (typeof window !== 'undefined') {
    localStorage.setItem('neuroprep_token', token);
  }
}

export function getToken() {
  if (authToken) return authToken;
  if (typeof window !== 'undefined') {
    authToken = localStorage.getItem('neuroprep_token');
  }
  return authToken;
}

export function clearToken() {
  authToken = null;
  if (typeof window !== 'undefined') {
    localStorage.removeItem('neuroprep_token');
  }
}

async function fetchAPI(endpoint, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'API error');
  return data;
}

// Auth
export const demoLogin = () => fetchAPI('/auth/demo-login', { method: 'POST' });
export const login = (email, password) => fetchAPI('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
export const getMe = () => fetchAPI('/auth/me');

// Concepts
export const getConcepts = () => fetchAPI('/concepts');
export const getConceptStatus = (id) => fetchAPI(`/concepts/${id}/status`);
export const getMemoryForecast = () => fetchAPI('/concepts/memory/forecast');

// Practice
export const generatePractice = (topic, difficulty, count) => fetchAPI('/practice/generate', { method: 'POST', body: JSON.stringify({ topic, difficulty, count }) });
export const submitAnswer = (questionId, selectedAnswer, timeTaken) => fetchAPI('/practice/submit', { method: 'POST', body: JSON.stringify({ questionId, selectedAnswer, timeTaken }) });
export const getTopics = () => fetchAPI('/practice/topics');
export const getMistakes = () => fetchAPI('/practice/mistakes');

// Planner
export const generatePlan = () => fetchAPI('/planner/generate', { method: 'POST' });
export const getTodayPlan = () => fetchAPI('/planner/today');
export const completeTask = (taskId) => fetchAPI('/planner/complete', { method: 'POST', body: JSON.stringify({ taskId }) });

// Analytics
export const getLearningDNA = () => fetchAPI('/analytics/learning-dna');
export const getWeaknessReport = () => fetchAPI('/analytics/weakness-report');
export const getExamProbability = () => fetchAPI('/analytics/exam-probability');
export const getStudyEfficiency = () => fetchAPI('/analytics/study-efficiency');
export const getKnowledgeGaps = () => fetchAPI('/analytics/knowledge-gap');
export const getKnowledgeGraph = () => fetchAPI('/analytics/knowledge-graph');
export const getCriticalPath = () => fetchAPI('/analytics/critical-path');

// AI Tutor
export const askTutor = (query) => fetchAPI('/ai/ask', { method: 'POST', body: JSON.stringify({ query }) });

// Coach
export const getCoachGreeting = () => fetchAPI('/coach/greeting');
