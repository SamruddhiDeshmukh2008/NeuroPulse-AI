import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'data.json');

// Default initial data
const initialData = {
  users: process.env.NODE_ENV === 'production' ? [] : [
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
  logs: [],
  analyses: [],
  alerts: [],
  taskCompletions: []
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
