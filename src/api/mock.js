/**
 * Mock API layer for NeuroPulse Lite.
 * Simulates all backend endpoints with a 500 ms delay.
 * Activated when VITE_USE_MOCK=true.
 */

const delay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

// In-memory mock data store
const mockUsers = [
  {
    id: '1',
    name: 'Demo User',
    email: 'demo@neuropulse.com',
    password: 'Demo@1234',
    role: 'user',
  },
  {
    id: '2',
    name: 'Admin User',
    email: 'admin@neuropulse.com',
    password: 'Admin@1234',
    role: 'admin',
  },
];

const mockLogs = [
  { date: '2026-10-05', sleep_hours: 7.5, steps: 8200, screen_time_hours: 4.5 },
  { date: '2026-10-06', sleep_hours: 6.0, steps: 5100, screen_time_hours: 6.0 },
  { date: '2026-10-07', sleep_hours: 8.0, steps: 10400, screen_time_hours: 3.0 },
  { date: '2026-10-08', sleep_hours: 5.5, steps: 3200, screen_time_hours: 7.5 },
  { date: '2026-10-09', sleep_hours: 7.0, steps: 7800, screen_time_hours: 5.0 },
  { date: '2026-10-10', sleep_hours: 6.5, steps: 6500, screen_time_hours: 5.5 },
  { date: '2026-10-11', sleep_hours: 8.5, steps: 12000, screen_time_hours: 2.5 },
  { date: '2026-10-12', sleep_hours: 7.0, steps: 9100, screen_time_hours: 4.0 },
  { date: '2026-10-13', sleep_hours: 6.0, steps: 4500, screen_time_hours: 6.5 },
  { date: '2026-10-14', sleep_hours: 7.5, steps: 8800, screen_time_hours: 4.0 },
  { date: '2026-10-15', sleep_hours: 5.0, steps: 3000, screen_time_hours: 8.0 },
  { date: '2026-10-16', sleep_hours: 7.0, steps: 7200, screen_time_hours: 5.0 },
  { date: '2026-10-17', sleep_hours: 8.0, steps: 11000, screen_time_hours: 3.5 },
  { date: '2026-10-18', sleep_hours: 6.5, steps: 6000, screen_time_hours: 5.5 },
];

const mockAlerts = [
  {
    id: '1',
    date: '2026-10-18',
    reason: 'Sleep dropped below 5 hours for 2 consecutive days',
    status: 'active',
  },
  {
    id: '2',
    date: '2026-10-15',
    reason: 'Screen time exceeded 8 hours',
    status: 'active',
  },
  {
    id: '3',
    date: '2026-10-12',
    reason: 'Step count below 3000 for 3 days',
    status: 'resolved',
  },
  {
    id: '4',
    date: '2026-10-08',
    reason: 'High-risk text analysis result detected',
    status: 'resolved',
  },
];

const DISCLAIMER = '';

// Keyword-based mock sentiment analysis
function analyzeText(text) {
  const lower = text.toLowerCase();
  const highKeywords = ['hopeless', 'suicide', 'die', 'worthless', 'end it', 'no reason to live', 'kill myself'];
  const medKeywords = ['anxious', 'worried', 'stressed', 'can\'t sleep', 'overwhelmed', 'lonely', 'sad', 'tired', 'exhausted', 'afraid', 'panic'];

  const highCount = highKeywords.filter((k) => lower.includes(k)).length;
  const medCount = medKeywords.filter((k) => lower.includes(k)).length;

  if (highCount > 0) {
    return { label: 'Depressive / Crisis Indicators Detected', risk_level: 'High', confidence: 0.89 };
  }
  if (medCount >= 2) {
    return { label: 'Mild to Moderate Anxiety / Stress Indicators', risk_level: 'Medium', confidence: 0.72 };
  }
  return { label: 'No Significant Indicators Detected', risk_level: 'Low', confidence: 0.65 };
}

// Mock API methods
const mock = {
  // AUTH
  async register({ name, email, password }) {
    await delay();
    const exists = mockUsers.find((u) => u.email === email);
    if (exists) {
      throw { response: { status: 409, data: { message: 'An account with this email already exists.' } } };
    }
    const user = { id: String(mockUsers.length + 1), name, email, role: 'user' };
    mockUsers.push({ ...user, password });
    return {
      data: {
        token: 'mock-jwt-token-' + user.id,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      },
    };
  },

  async login({ email, password }) {
    await delay();
    const user = mockUsers.find((u) => u.email === email && u.password === password);
    if (!user) {
      throw { response: { status: 401, data: { message: 'Invalid email or password.' } } };
    }
    return {
      data: {
        token: 'mock-jwt-token-' + user.id,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      },
    };
  },

  // TEXT ANALYSIS
  async analyze({ text }) {
    await delay(800);
    const result = analyzeText(text);
    return {
      data: {
        ...result,
        disclaimer: DISCLAIMER,
      },
    };
  },

  // DAILY LOGS
  async getLogs() {
    await delay();
    return { data: [...mockLogs] };
  },

  async createLog(logData) {
    await delay();
    const existing = mockLogs.findIndex((l) => l.date === logData.date);
    if (existing >= 0) {
      mockLogs[existing] = { ...logData };
    } else {
      mockLogs.push({ ...logData });
    }
    return { data: { ...logData, saved: true } };
  },

  // ALERTS
  async getAlerts() {
    await delay();
    return { data: [...mockAlerts] };
  },

  // PRIVACY
  async exportData() {
    await delay();
    return {
      data: {
        user: { name: 'Demo User', email: 'demo@neuropulse.com' },
        logs: mockLogs,
        alerts: mockAlerts,
        exported_at: new Date().toISOString(),
      },
    };
  },

  async deleteData() {
    await delay();
    return { data: { deleted: true } };
  },

  // ADMIN
  async getAdminStats() {
    await delay();
    return {
      data: {
        total_users: 1247,
        total_analyses: 8934,
        risk_distribution: { Low: 5621, Medium: 2543, High: 770 },
        avg_daily_logs: 342,
        weekly_analyses: [
          { week: 'Week 1', count: 1850 },
          { week: 'Week 2', count: 2100 },
          { week: 'Week 3', count: 2340 },
          { week: 'Week 4', count: 2644 },
        ],
      },
    };
  },

  // GROQ AI FEATURES
  async chatWithAI(messages) {
    await delay(600);
    const last = messages[messages.length - 1]?.content || '';
    return {
      data: {
        reply: `I hear you completely. When you mentioned "${last.slice(0, 40)}...", it reflects an emotional moment worth acknowledging. Remember to pause and take a gentle, deep breath right now.`,
        source: 'mock-ai-copilot'
      }
    };
  },

  async getWellnessInsights() {
    await delay(500);
    return {
      data: {
        insights: [
          "Consistent sleep between 7-8 hours is strongly tied to optimal daytime mood stability.",
          "Daily walking breaks of 6,000+ steps reduce physical signs of anxiety and mental fatigue.",
          "Limiting late-evening screen time below 4 hours promotes restorative REM sleep cycles."
        ],
        ai_summary: "Your daily logs provide a strong baseline for habit consistency. Maintaining steady rest cycles is your greatest lever for mental resilience."
      }
    };
  },

  async getDailyPrompts() {
    await delay(300);
    return {
      data: [
        { id: 1, title: "Unburdening", prompt: "What is one heavy expectation you placed on yourself today that you can consciously let go of?" },
        { id: 2, title: "Quiet Strength", prompt: "Describe a moment this week when you showed resilience, even in a small or quiet way." },
        { id: 3, title: "Physical Check-in", prompt: "How does your body feel right now? Where are you holding tension, and what would ease it?" },
        { id: 4, title: "Gratitude Anchor", prompt: "Name one simple sensation or occurrence today that brought a fleeting sense of peace." }
      ]
    };
  },
};

export default mock;
