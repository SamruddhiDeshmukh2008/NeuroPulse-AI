/**
 * API service – switches between mock and real API
 * based on VITE_USE_MOCK environment variable.
 */
import client from './client';
import mock from './mock';

const useMock = import.meta.env.VITE_USE_MOCK === 'true';

const api = {
  // Auth
  register: (data) =>
    useMock ? mock.register(data) : client.post('/api/auth/register', data),

  login: (data) =>
    useMock ? mock.login(data) : client.post('/api/auth/login', data),

  getCurrentUser: () =>
    useMock ? mock.getCurrentUser() : client.get('/api/auth/me'),

  logout: () =>
    useMock ? mock.logout() : client.post('/api/auth/logout'),

  // Analysis
  analyze: (data) =>
    useMock ? mock.analyze(data) : client.post('/api/analyze', data),

  getLatestAnalysis: () =>
    useMock ? mock.getLatestAnalysis() : client.get('/api/analysis/latest'),

  getWellnessProfile: () =>
    useMock ? mock.getWellnessProfile() : client.get('/api/wellness/profile'),

  updateWellnessProfile: (data) =>
    useMock ? mock.updateWellnessProfile(data) : client.put('/api/wellness/profile', data),

  getDailyTasks: () =>
    useMock ? mock.getDailyTasks() : client.get('/api/wellness/tasks'),

  completeDailyTask: (taskId) =>
    useMock ? mock.completeDailyTask(taskId) : client.post(`/api/wellness/tasks/${taskId}/complete`),

  getWeeklyReport: () =>
    useMock ? mock.getWeeklyReport() : client.get('/api/wellness/weekly-report'),

  // Daily Logs
  getLogs: (days = 14) =>
    useMock ? mock.getLogs() : client.get(`/api/logs?days=${days}`),

  createLog: (data) =>
    useMock ? mock.createLog(data) : client.post('/api/logs', data),

  // Alerts
  getAlerts: () =>
    useMock ? mock.getAlerts() : client.get('/api/alerts'),

  // Privacy
  exportData: () =>
    useMock ? mock.exportData() : client.get('/api/privacy/export'),

  deleteData: () =>
    useMock ? mock.deleteData() : client.delete('/api/privacy/data'),

  // Admin
  getAdminStats: () =>
    useMock ? mock.getAdminStats() : client.get('/api/admin/stats'),

  seedAdminSampleData: () =>
    useMock ? mock.seedAdminSampleData() : client.post('/api/admin/seed-sample-data'),

  // Groq AI Features
  chatWithAI: (messages) =>
    useMock ? mock.chatWithAI(messages) : client.post('/api/ai/chat', { messages }),

  getWellnessInsights: () =>
    useMock ? mock.getWellnessInsights() : client.get('/api/ai/wellness-insights'),

  getDailyPrompts: () =>
    useMock ? mock.getDailyPrompts() : client.get('/api/ai/daily-prompts'),
};

export default api;
