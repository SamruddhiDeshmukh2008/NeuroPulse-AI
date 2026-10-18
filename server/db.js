import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'data.json');

// Default initial data
const initialData = {
  users: [
    {
      id: '1',
      name: 'Demo User',
      email: 'demo@neuropulse.com',
      // hashed Demo@1234
      passwordHash: '$2a$10$wE9z2f6U6gUaRzB6rLhA1.xXoZJ6V3s8dG9mFz0mH9aY8oN1zK6uW',
      plainPassword: 'Demo@1234',
      role: 'user',
      createdAt: '2026-10-01T00:00:00.000Z'
    },
    {
      id: '2',
      name: 'Admin User',
      email: 'admin@neuropulse.com',
      // hashed Admin@1234
      passwordHash: '$2a$10$wE9z2f6U6gUaRzB6rLhA1.xXoZJ6V3s8dG9mFz0mH9aY8oN1zK6uW',
      plainPassword: 'Admin@1234',
      role: 'admin',
      createdAt: '2026-10-01T00:00:00.000Z'
    }
  ],
  logs: [
    { id: '1', userId: '1', date: '2026-10-05', sleep_hours: 7.5, steps: 8200, screen_time_hours: 4.5 },
    { id: '2', userId: '1', date: '2026-10-06', sleep_hours: 6.0, steps: 5100, screen_time_hours: 6.0 },
    { id: '3', userId: '1', date: '2026-10-07', sleep_hours: 8.0, steps: 10400, screen_time_hours: 3.0 },
    { id: '4', userId: '1', date: '2026-10-08', sleep_hours: 5.5, steps: 3200, screen_time_hours: 7.5 },
    { id: '5', userId: '1', date: '2026-10-09', sleep_hours: 7.0, steps: 7800, screen_time_hours: 5.0 },
    { id: '6', userId: '1', date: '2026-10-10', sleep_hours: 6.5, steps: 6500, screen_time_hours: 5.5 },
    { id: '7', userId: '1', date: '2026-10-11', sleep_hours: 8.5, steps: 12000, screen_time_hours: 2.5 },
    { id: '8', userId: '1', date: '2026-10-12', sleep_hours: 7.0, steps: 9100, screen_time_hours: 4.0 },
    { id: '9', userId: '1', date: '2026-10-13', sleep_hours: 6.0, steps: 4500, screen_time_hours: 6.5 },
    { id: '10', userId: '1', date: '2026-10-14', sleep_hours: 7.5, steps: 8800, screen_time_hours: 4.0 },
    { id: '11', userId: '1', date: '2026-10-15', sleep_hours: 5.0, steps: 3000, screen_time_hours: 8.0 },
    { id: '12', userId: '1', date: '2026-10-16', sleep_hours: 7.0, steps: 7200, screen_time_hours: 5.0 },
    { id: '13', userId: '1', date: '2026-10-17', sleep_hours: 8.0, steps: 11000, screen_time_hours: 3.5 },
    { id: '14', userId: '1', date: '2026-10-18', sleep_hours: 6.5, steps: 6000, screen_time_hours: 5.5 }
  ],
  analyses: [
    {
      id: '1',
      userId: '1',
      text: 'Felt a bit anxious about project milestones today.',
      label: 'Mild to Moderate Anxiety / Stress Indicators',
      risk_level: 'Medium',
      confidence: 0.65,
      date: '2026-10-17'
    }
  ],
  alerts: [
    {
      id: '1',
      userId: '1',
      date: '2026-10-18',
      reason: 'Sleep dropped below 5 hours for 2 consecutive days',
      status: 'active'
    },
    {
      id: '2',
      userId: '1',
      date: '2026-10-15',
      reason: 'Screen time exceeded 8 hours',
      status: 'active'
    },
    {
      id: '3',
      userId: '1',
      date: '2026-10-12',
      reason: 'Step count below 3000 for 3 days',
      status: 'resolved'
    }
  ]
};

class Database {
  constructor() {
    this.init();
  }

  init() {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    }
  }

  read() {
    try {
      const content = fs.readFileSync(DATA_FILE, 'utf-8');
      return JSON.parse(content);
    } catch {
      return initialData;
    }
  }

  write(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  }
}

export const db = new Database();
