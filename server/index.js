import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import session from 'express-session';
import bcrypt from 'bcryptjs';
import axios from 'axios';
import { randomUUID } from 'node:crypto';
import { db } from './db.js';
import { callGroqChat, analyzeCognitiveDistortions, generateWellnessCorrelation } from './groq.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const SESSION_SECRET = process.env.SESSION_SECRET || (
  process.env.NODE_ENV === 'production' ? '' : 'local-neuropulse-session-secret-only'
);
if (!SESSION_SECRET) {
  throw new Error('SESSION_SECRET must be set in production.');
}
const SESSION_COOKIE_NAME = 'neuropulse.sid';
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const COOKIE_SAME_SITE = IS_PRODUCTION ? 'none' : 'lax';
const configuredOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const allowedOrigins = [
  ...configuredOrigins,
  ...(!IS_PRODUCTION ? ['http://localhost:5173', 'http://127.0.0.1:5173'] : [])
];

const configuredMlServiceUrl = process.env.ML_SERVICE_URL;
const ML_SERVICE_URL = configuredMlServiceUrl
  ? (/^https?:\/\//i.test(configuredMlServiceUrl) ? configuredMlServiceUrl : `http://${configuredMlServiceUrl}`)
  : 'http://127.0.0.1:8000';
const USER_CATEGORIES = [
  'Student',
  'Working Professional',
  'Entrepreneur',
  'Homemaker',
  'Currently Not Working',
  'Retired',
  'Other'
];

function getDailyTaskTemplates(category, date = new Date().toISOString().slice(0, 10)) {
  const day = Math.floor(Date.parse(`${date}T00:00:00.000Z`) / 86400000);
  const mindfulOptions = category === 'Student'
    ? ['Take a screen-free pause between study blocks.', 'Pause and take three slow breaths before your next study task.', 'Notice your focus level and choose one realistic next step.']
    : category === 'Working Professional' || category === 'Entrepreneur'
      ? ['Step away from work for a screen-free pause.', 'Take three slow breaths before your next work task.', 'Choose one realistic priority and one boundary for today.']
      : category === 'Homemaker'
        ? ['Take five minutes away from household tasks.', 'Pause and check in with what you need.', 'Choose one kind thing to do for yourself today.']
        : category === 'Retired'
          ? ['Take a mindful pause before an activity you enjoy.', 'Check in with someone you care about.', 'Choose one thing you would like to do for yourself today.']
          : category === 'Currently Not Working'
            ? ['Take a screen-free pause and notice what you need today.', 'Choose one manageable step toward a personal priority.', 'Make a little space for an activity that feels meaningful.']
        : ['Make a little space for a screen-free pause.', 'Take three slow breaths and notice how you feel.', 'Choose one small priority that feels meaningful today.'];
  const movementOptions = category === 'Student'
    ? ['Stretch between learning activities.', 'Walk around for five minutes after a study block.', 'Try a gentle shoulder and neck stretch.']
    : category === 'Retired'
      ? ['Take a gentle walk at a comfortable pace.', 'Stretch or move in a way that feels good to you.', 'Enjoy a few minutes of comfortable movement.']
      : ['Take a short movement break that fits your day.', 'Stretch gently or walk for five minutes.', 'Stand, stretch, and reset your posture.'];
  const reflections = [
    'Write down one thing you appreciate about today.',
    'Notice one moment when you handled something with care.',
    'Write one thing you would like to remember from today.'
  ];
  return [
    { id: 'mindful-pause', title: 'Mindful pause', description: mindfulOptions[day % mindfulOptions.length], points: 10 },
    { id: 'gentle-movement', title: 'Gentle movement', description: movementOptions[day % movementOptions.length], points: 10 },
    { id: 'daily-reflection', title: 'Daily reflection', description: reflections[day % reflections.length], points: 15 }
  ];
}

function getScheduleMinutes(time, fallback) {
  const [hours, minutes] = (time || fallback).split(':').map(Number);
  return hours * 60 + minutes;
}

function formatScheduleTime(totalMinutes) {
  const minutesInDay = ((totalMinutes % 1440) + 1440) % 1440;
  return `${String(Math.floor(minutesInDay / 60)).padStart(2, '0')}:${String(minutesInDay % 60).padStart(2, '0')}`;
}

function createDailyPlan(user) {
  const start = getScheduleMinutes(user.wakeTime, '07:00');
  let end = getScheduleMinutes(user.sleepTime, '22:30');
  if (end <= start) end += 1440;
  const available = end - start;
  const activities = user.category === 'Student'
    ? [
        ['Start gently', 'Drink some water and choose one realistic priority for your day.'],
        ['Study reset', 'Take a short screen-free break between study blocks.'],
        ['Move your body', 'Stretch or take a brief walk between activities.'],
        ['Wind down', 'Put study materials aside and make space for a restful evening.']
      ]
    : user.category === 'Working Professional' || user.category === 'Entrepreneur'
      ? [
          ['Start gently', 'Choose one priority and set a realistic boundary for your workday.'],
          ['Midday reset', 'Step away from your screen for a mindful break.'],
          ['Movement pause', 'Stretch or walk briefly between work sessions.'],
          ['Close the day', 'Note what is complete and transition away from work.']
        ]
      : user.category === 'Homemaker'
        ? [
            ['Start gently', 'Choose one priority and one kind thing to do for yourself.'],
            ['A pause for you', 'Take a few minutes away from household tasks to reset.'],
            ['Gentle movement', 'Stretch or step outside for a short walk.'],
            ['Evening reset', 'Let one non-urgent task wait and prepare for rest.']
          ]
        : user.category === 'Currently Not Working'
          ? [
              ['Start gently', 'Choose one small priority for today without judging your pace.'],
              ['Meaningful step', 'Spend a little time on a skill, connection, or task that matters to you.'],
              ['Gentle movement', 'Take a short walk or stretch at a comfortable pace.'],
              ['Reflect kindly', 'Notice one thing you handled today, however small.']
            ]
          : user.category === 'Retired'
            ? [
                ['Start gently', 'Choose something enjoyable or meaningful to look forward to today.'],
                ['Stay connected', 'Make time for a conversation or activity with someone you care about.'],
                ['Gentle movement', 'Enjoy a short walk or movement at a comfortable pace.'],
                ['Wind down', 'Notice one moment from today you would like to remember.']
              ]
            : [
                ['Start gently', 'Choose one small priority that feels meaningful today.'],
                ['Midday reset', 'Pause for a screen-free moment and check in with yourself.'],
                ['Gentle movement', 'Stretch or take a brief walk at a comfortable pace.'],
                ['Wind down', 'Reflect on one thing you did for yourself today.']
              ];
  const goal = (user.personalGoal || '').trim();
  const plan = activities.map(([title, description], index) => ({
    time: formatScheduleTime(start + Math.round(available * [0.05, 0.35, 0.65, 0.9][index])),
    title,
    description
  }));
  if (goal) plan[0].description += ` Keep your goal in mind: ${goal}`;
  return plan;
}

function getCurrentStreak(completions, today) {
  const completedDays = new Set(completions.map((item) => item.date));
  const cursor = new Date(`${today}T00:00:00.000Z`);
  if (!completedDays.has(today)) cursor.setUTCDate(cursor.getUTCDate() - 1);
  let streak = 0;
  while (completedDays.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

function getWeeklyLeaderboard(data, currentUserId, today) {
  const start = new Date(`${today}T00:00:00.000Z`);
  start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7));
  const startDate = start.toISOString().slice(0, 10);
  const pointsByUser = new Map();
  (data.taskCompletions || []).forEach((completion) => {
    if (completion.date >= startDate && completion.date <= today) {
      pointsByUser.set(completion.userId, (pointsByUser.get(completion.userId) || 0) + completion.points);
    }
  });

  return [...pointsByUser.entries()]
    .map(([userId, points]) => ({ userId, points }))
    .sort((a, b) => b.points - a.points || a.userId.localeCompare(b.userId))
    .slice(0, 10)
    .map(({ userId, points }, index) => ({
      rank: index + 1,
      name: userId === currentUserId ? 'You' : `Participant ${index + 1}`,
      points,
      isCurrentUser: userId === currentUserId
    }));
}

function getFallbackTextPrediction(text) {
  const lower = text.toLowerCase();
  const highKeywords = ['hopeless', 'suicide', 'kill myself', 'end it', 'no reason to live', 'worthless'];
  const mediumKeywords = ['anxious', 'anxiety', 'worried', 'worry', 'stressed', 'stress', 'overwhelmed', 'lonely', 'sad', 'tired', 'afraid', 'panic', 'nervous', 'pressure'];
  const highMatches = highKeywords.filter((keyword) => lower.includes(keyword)).length;
  const mediumMatches = mediumKeywords.filter((keyword) => lower.includes(keyword)).length;

  if (highMatches > 0) {
    const confidence = Math.min(0.95, 0.75 + (highMatches - 1) * 0.04);
    return {
      label: 'Depressive / Crisis Indicators Detected',
      risk_level: 'High',
      confidence,
      probability: confidence,
      disclaimer: ''
    };
  }
  if (mediumMatches >= 2) {
    const probability = Math.min(0.69, 0.5 + (mediumMatches - 1) * 0.05);
    return {
      label: 'Mild to Moderate Anxiety / Stress Indicators',
      risk_level: 'Medium',
      confidence: Math.round((0.5 + Math.abs(probability - 0.5)) * 100) / 100,
      probability,
      disclaimer: ''
    };
  }
  const positiveMatches = ['calm', 'grateful', 'happy', 'hopeful', 'peaceful', 'supported', 'better']
    .filter((keyword) => lower.includes(keyword)).length;
  const probability = Math.max(0.05, 0.38 - positiveMatches * 0.04);
  return {
    label: 'No Significant Indicators Detected',
    risk_level: 'Low',
    confidence: Math.round((1 - probability) * 100) / 100,
    probability,
    disclaimer: ''
  };
}

app.set('trust proxy', 1);
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
app.use(session({
  name: SESSION_COOKIE_NAME,
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    secure: IS_PRODUCTION,
    sameSite: COOKIE_SAME_SITE,
    maxAge: 7 * 24 * 60 * 60 * 1000
  }
}));
app.use((req, res, next) => {
  const isStateChanging = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
  const origin = req.get('origin');
  if (isStateChanging && origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ message: 'Request origin is not allowed.' });
  }
  next();
});

// Request logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

const getPublicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  category: user.category || 'Other',
  wakeTime: user.wakeTime || '07:00',
  sleepTime: user.sleepTime || '22:30',
  personalGoal: user.personalGoal || ''
});

const establishSession = (req, userId) => new Promise((resolve, reject) => {
  req.session.regenerate((regenerateError) => {
    if (regenerateError) {
      reject(regenerateError);
      return;
    }

    req.session.userId = userId;
    req.session.save((saveError) => {
      if (saveError) {
        reject(saveError);
        return;
      }
      resolve();
    });
  });
});

const authenticateSession = (req, res, next) => {
  const userId = req.session?.userId;
  if (!userId) {
    return res.status(401).json({ message: 'Please log in to continue.' });
  }

  const user = (db.read().users || []).find((item) => item.id === userId);
  if (!user) {
    req.session.destroy(() => {});
    return res.status(401).json({ message: 'Your session is no longer valid. Please log in again.' });
  }

  req.user = { id: user.id, role: user.role };
  next();
};

// Middleware: Admin check
const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Forbidden. Admin privileges required.' });
  }
  next();
};

// -------------------------------------------------------------
// AUTH ROUTES
// -------------------------------------------------------------
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, category } = req.body;
    if (!name || !email || !password || !USER_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Name, email, password, and a valid category are required.' });
    }

    const data = db.read();
    const existing = data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = {
      id: String(Date.now()),
      name,
      email,
      passwordHash,
      role: 'user',
      category,
      wakeTime: '07:00',
      sleepTime: '22:30',
      personalGoal: '',
      createdAt: new Date().toISOString()
    };

    data.users.push(newUser);
    db.write(data);

    await establishSession(req, newUser.id);
    return res.status(201).json({
      user: getPublicUser(newUser)
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Server error during registration.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const data = db.read();
    const user = data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // Check password (supports hashed and demo plain fallback)
    let isMatch = false;
    if (user.passwordHash) {
      isMatch = await bcrypt.compare(password, user.passwordHash);
    }
    if (!isMatch && user.plainPassword) {
      isMatch = user.plainPassword === password;
    }

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    await establishSession(req, user.id);
    return res.json({ user: getPublicUser(user) });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error during login.' });
  }
});

app.get('/api/auth/me', authenticateSession, (req, res) => {
  const user = (db.read().users || []).find((item) => item.id === req.user.id);
  if (!user) {
    return res.status(404).json({ message: 'User account not found.' });
  }
  return res.json({ user: getPublicUser(user) });
});

app.post('/api/auth/logout', (req, res) => {
  if (!req.session) {
    res.clearCookie(SESSION_COOKIE_NAME, {
      path: '/',
      secure: IS_PRODUCTION,
      sameSite: COOKIE_SAME_SITE
    });
    return res.status(204).end();
  }

  req.session.destroy((error) => {
    if (error) {
      console.error('Logout error:', error);
      return res.status(500).json({ message: 'Could not end the session.' });
    }

    res.clearCookie(SESSION_COOKIE_NAME, {
      path: '/',
      secure: IS_PRODUCTION,
      sameSite: COOKIE_SAME_SITE
    });
    return res.status(204).end();
  });
});

// -------------------------------------------------------------
// TEXT ANALYSIS (Calls FastAPI ML Service)
// -------------------------------------------------------------
app.post('/api/analyze', authenticateSession, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || text.trim().length < 10) {
      return res.status(400).json({ message: 'Text must be at least 10 characters.' });
    }

    let mlResponse;
    try {
      // Forward to FastAPI text model
      const resp = await axios.post(`${ML_SERVICE_URL}/predict/text`, { text }, { timeout: 8000 });
      mlResponse = resp.data;
    } catch (mlErr) {
      console.warn('FastAPI ML service call failed, falling back to local heuristic:', mlErr.message);
      mlResponse = getFallbackTextPrediction(text);
    }

    const data = db.read();
    const newAnalysis = {
      id: String(Date.now()),
      userId: req.user.id,
      text: text.slice(0, 500),
      label: mlResponse.label,
      risk_level: mlResponse.risk_level,
      confidence: mlResponse.confidence,
      probability: mlResponse.probability,
      disclaimer: mlResponse.disclaimer,
      date: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    };

    data.analyses = data.analyses || [];
    data.analyses.push(newAnalysis);

    // If High risk, automatically trigger alert for the user
    if (mlResponse.risk_level === 'High') {
      data.alerts = data.alerts || [];
      data.alerts.push({
        id: String(Date.now() + 1),
        userId: req.user.id,
        date: new Date().toISOString().split('T')[0],
        reason: 'Elevated psychological distress indicators detected in recent journal entry.',
        status: 'active'
      });
    }

    // Enrich with Groq Cognitive Distortions & Emotional Breakdown
    let aiInsights = null;
    try {
      aiInsights = await analyzeCognitiveDistortions(text, mlResponse.risk_level);
    } catch (gErr) {
      console.warn('Groq cognitive analysis skipped:', gErr.message);
    }

    db.write(data);

    return res.json({
      label: mlResponse.label,
      risk_level: mlResponse.risk_level,
      confidence: mlResponse.confidence,
      disclaimer: mlResponse.disclaimer,
      ai_insights: aiInsights
    });
  } catch (err) {
    console.error('Analyze error:', err);
    res.status(500).json({ message: 'Failed to process screening analysis.' });
  }
});

// -------------------------------------------------------------
// GROQ AI COPILOT & INTELLIGENCE ENDPOINTS
// -------------------------------------------------------------
app.get('/api/analysis/latest', authenticateSession, (req, res) => {
  try {
    const data = db.read();
    const analysis = (data.analyses || [])
      .filter((item) => item.userId === req.user.id)
      .sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date))[0] || null;
    return res.json({ analysis });
  } catch (err) {
    console.error('Latest analysis error:', err);
    return res.status(500).json({ message: 'Failed to retrieve latest analysis.' });
  }
});

app.get('/api/wellness/profile', authenticateSession, (req, res) => {
  try {
    const data = db.read();
    const user = (data.users || []).find((item) => item.id === req.user.id);
    if (!user) return res.status(404).json({ message: 'User profile not found.' });
    const profile = {
      category: user.category || 'Other',
      wakeTime: user.wakeTime || '07:00',
      sleepTime: user.sleepTime || '22:30',
      personalGoal: user.personalGoal || ''
    };
    return res.json({ ...profile, dailyPlan: createDailyPlan(profile) });
  } catch (err) {
    console.error('Wellness profile error:', err);
    return res.status(500).json({ message: 'Failed to load wellness profile.' });
  }
});

app.put('/api/wellness/profile', authenticateSession, (req, res) => {
  try {
    const { category, wakeTime, sleepTime, personalGoal } = req.body;
    const validTime = (time) => typeof time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
    if (!USER_CATEGORIES.includes(category) || !validTime(wakeTime) || !validTime(sleepTime)
      || typeof personalGoal !== 'string' || personalGoal.length > 200) {
      return res.status(400).json({ message: 'Choose a valid category, schedule, and goal of 200 characters or fewer.' });
    }

    const data = db.read();
    const user = (data.users || []).find((item) => item.id === req.user.id);
    if (!user) return res.status(404).json({ message: 'User profile not found.' });
    Object.assign(user, { category, wakeTime, sleepTime, personalGoal: personalGoal.trim() });
    db.write(data);
    const profile = { category, wakeTime, sleepTime, personalGoal: user.personalGoal };
    return res.json({ ...profile, dailyPlan: createDailyPlan(profile) });
  } catch (err) {
    console.error('Update wellness profile error:', err);
    return res.status(500).json({ message: 'Failed to update wellness profile.' });
  }
});

app.get('/api/wellness/tasks', authenticateSession, (req, res) => {
  try {
    const data = db.read();
    const user = (data.users || []).find((item) => item.id === req.user.id);
    if (!user) return res.status(404).json({ message: 'User profile not found.' });
    const today = new Date().toISOString().slice(0, 10);
    data.taskCompletions = data.taskCompletions || [];
    const userCompletions = data.taskCompletions.filter((item) => item.userId === req.user.id);
    const todayCompletions = userCompletions.filter((item) => item.date === today);
    const lifetimePoints = userCompletions.reduce((sum, item) => sum + item.points, 0);

    return res.json({
      date: today,
      tasks: getDailyTaskTemplates(user.category || 'Other', today).map((task) => ({
        ...task,
        completed: todayCompletions.some((item) => item.taskId === task.id)
      })),
      pointsToday: todayCompletions.reduce((sum, item) => sum + item.points, 0),
      lifetimePoints,
      streakDays: getCurrentStreak(userCompletions, today),
      leaderboard: getWeeklyLeaderboard(data, req.user.id, today)
    });
  } catch (err) {
    console.error('Daily tasks error:', err);
    return res.status(500).json({ message: 'Failed to load daily tasks.' });
  }
});

app.post('/api/wellness/tasks/:taskId/complete', authenticateSession, (req, res) => {
  try {
    const data = db.read();
    const user = (data.users || []).find((item) => item.id === req.user.id);
    if (!user) return res.status(404).json({ message: 'User profile not found.' });
    const task = getDailyTaskTemplates(user.category || 'Other').find((item) => item.id === req.params.taskId);
    if (!task) return res.status(404).json({ message: 'Daily task not found.' });

    data.taskCompletions = data.taskCompletions || [];
    const today = new Date().toISOString().slice(0, 10);
    const alreadyCompleted = data.taskCompletions.some(
      (item) => item.userId === req.user.id && item.date === today && item.taskId === task.id
    );
    if (!alreadyCompleted) {
      data.taskCompletions.push({
        userId: req.user.id,
        date: today,
        taskId: task.id,
        points: task.points,
        completedAt: new Date().toISOString()
      });
      db.write(data);
    }
    return res.json({ completed: true, alreadyCompleted });
  } catch (err) {
    console.error('Complete daily task error:', err);
    return res.status(500).json({ message: 'Failed to complete daily task.' });
  }
});

app.get('/api/wellness/weekly-report', authenticateSession, (req, res) => {
  try {
    const data = db.read();
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const dateKey = (date) => date.toISOString().slice(0, 10);
    const firstDay = new Date(today);
    firstDay.setUTCDate(firstDay.getUTCDate() - 6);
    const previousFirstDay = new Date(firstDay);
    previousFirstDay.setUTCDate(previousFirstDay.getUTCDate() - 7);
    const firstDate = dateKey(firstDay);
    const previousFirstDate = dateKey(previousFirstDay);
    const todayDate = dateKey(today);
    const userLogs = (data.logs || []).filter((item) => item.userId === req.user.id);
    const currentLogs = userLogs.filter((item) => item.date >= firstDate && item.date <= todayDate);
    const previousLogs = userLogs.filter((item) => item.date >= previousFirstDate && item.date < firstDate);
    const userCompletions = (data.taskCompletions || []).filter(
      (item) => item.userId === req.user.id && item.date >= firstDate && item.date <= todayDate
    );
    const average = (items, key) => items.length
      ? Math.round(items.reduce((sum, item) => sum + Number(item[key] || 0), 0) / items.length * 10) / 10
      : null;
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(firstDay);
      date.setUTCDate(date.getUTCDate() + index);
      const key = dateKey(date);
      return {
        date: key,
        label: date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
        tasksCompleted: userCompletions.filter((item) => item.date === key).length,
        points: userCompletions.filter((item) => item.date === key).reduce((sum, item) => sum + item.points, 0),
        logged: userLogs.some((item) => item.date === key)
      };
    });
    const suggestions = [];
    const sleepAverage = average(currentLogs, 'sleep_hours');
    const stepAverage = average(currentLogs, 'steps');
    const screenAverage = average(currentLogs, 'screen_time_hours');
    const previousAverages = {
      sleep_hours: average(previousLogs, 'sleep_hours'),
      steps: average(previousLogs, 'steps'),
      screen_time_hours: average(previousLogs, 'screen_time_hours')
    };

    if (sleepAverage === null && currentLogs.length === 0) {
      suggestions.push('Add a daily wellness log to start receiving suggestions based on your own week.');
    } else {
      if (sleepAverage < 7) suggestions.push(`Your average sleep was ${sleepAverage} hours. Consider protecting a little more time for rest.`);
      if (sleepAverage > 9) suggestions.push(`Your average sleep was ${sleepAverage} hours. Notice whether your rest feels restorative and consistent.`);
      if (stepAverage < 5000) suggestions.push(`Your average was ${Math.round(stepAverage)} steps. A brief walk or movement break may be a manageable goal.`);
      if (screenAverage > 6) suggestions.push(`Your screen time averaged ${screenAverage} hours. Try adding one short screen-free pause to your day.`);
      if (previousAverages.sleep_hours !== null && sleepAverage < previousAverages.sleep_hours - 0.5) {
        suggestions.push(`Your sleep average is down from ${previousAverages.sleep_hours} hours last week. Consider what might make your wind-down easier.`);
      }
      if (previousAverages.steps !== null && stepAverage < previousAverages.steps - 1000) {
        suggestions.push('Your movement was lower than last week. A short, comfortable walk may help you ease back into your routine.');
      }
      if (currentLogs.length > 0 && currentLogs.length < 4) {
        suggestions.push(`You logged ${currentLogs.length} of the last 7 days; a few more entries can make your weekly patterns clearer.`);
      }
    }
    if (userCompletions.length < 3) {
      suggestions.push('Choose one small daily task to complete consistently; progress matters more than a perfect streak.');
    }
    if (suggestions.length === 0) {
      suggestions.push('Your logged habits are within the usual wellness targets. Keep noticing which routines feel supportive.');
    }
    const user = (data.users || []).find((item) => item.id === req.user.id);
    if (user?.personalGoal) {
      suggestions.push(`For your goal, “${user.personalGoal},” choose one small step you can fit into the coming week.`);
    }

    return res.json({
      startDate: firstDate,
      endDate: todayDate,
      loggedDays: new Set(currentLogs.map((item) => item.date)).size,
      completedTasks: userCompletions.length,
      points: userCompletions.reduce((sum, item) => sum + item.points, 0),
      averages: { sleep_hours: sleepAverage, steps: stepAverage, screen_time_hours: screenAverage },
      previousAverages,
      days,
      suggestions,
      goal: user?.personalGoal || ''
    });
  } catch (err) {
    console.error('Weekly wellness report error:', err);
    return res.status(500).json({ message: 'Failed to generate weekly wellness report.' });
  }
});

app.post('/api/ai/chat', authenticateSession, async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ message: 'Messages array is required.' });
    }

    const systemPrompt = `You are "PulseBot", an empathetic, supportive, and compassionate mental wellness companion for the NeuroPulse platform.
Your guiding principles:
1. Actively listen, validate the user's emotional experience with profound warmth, and practice non-judgmental acceptance.
2. Incorporate gentle Cognitive Behavioral Therapy (CBT) reflection and mindfulness grounding (e.g., 4-7-8 breathing, 5-4-3-2-1 sensory technique).
3. If the user mentions active self-harm, wanting to die, or immediate danger, respond with maximum warmth and provide crisis helpline resources: "AASRA: 9820466726 | Vandrevala Foundation: 1860-2662-345 | Emergency: 112".
4. Keep responses concise, caring, conversational, and uplifting (around 2-4 sentences or a bulleted grounding exercise). Never claim to be a doctor or replace clinical therapy.`;

    const groqReply = await callGroqChat(messages, systemPrompt);

    if (groqReply) {
      return res.json({ reply: groqReply, source: 'groq-llama-3.3-70b' });
    }

    // Heuristic supportive fallback if no Groq API key is configured yet
    const lastUserMsg = messages[messages.length - 1]?.content?.toLowerCase() || '';
    let fallbackReply = "I hear you, and what you're feeling right now is completely valid. Take a slow, deep breath with me. What is one small, gentle thing you can do for yourself in this exact moment?";
    if (lastUserMsg.includes('anxious') || lastUserMsg.includes('panic') || lastUserMsg.includes('stress')) {
      fallbackReply = "It sounds like your nervous system is feeling overwhelmed. Let's do a quick grounding: Name 3 things you can see around you right now, and take a long, 4-second exhale. You are safe in this moment.";
    } else if (lastUserMsg.includes('sad') || lastUserMsg.includes('tired') || lastUserMsg.includes('lonely')) {
      fallbackReply = "I am so sorry things feel heavy right now. Please be gentle with yourself today. Even getting through the day is an act of quiet courage. I am here listening whenever you need to let it out.";
    }

    return res.json({ reply: fallbackReply, source: 'heuristic-companion' });
  } catch (err) {
    console.error('AI chat error:', err);
    res.status(500).json({ message: 'AI companion encountered an issue.' });
  }
});

app.get('/api/ai/wellness-insights', authenticateSession, async (req, res) => {
  try {
    const data = db.read();
    const userLogs = (data.logs || [])
      .filter((log) => log.userId === req.user.id)
      .sort((a, b) => new Date(a.date) - new Date(b.date));
    const insights = await generateWellnessCorrelation(userLogs);
    return res.json(insights);
  } catch (err) {
    console.error('Wellness insights error:', err);
    res.status(500).json({ message: 'Failed to generate wellness insights.' });
  }
});

app.get('/api/ai/daily-prompts', (req, res) => {
  const prompts = [
    { id: 1, title: "Unburdening", prompt: "What is one heavy expectation you placed on yourself today that you can consciously let go of?" },
    { id: 2, title: "Quiet Strength", prompt: "Describe a moment this week when you showed resilience, even in a small or quiet way." },
    { id: 3, title: "Physical Check-in", prompt: "How does your body feel right now? Where are you holding tension, and what would ease it?" },
    { id: 4, title: "Gratitude Anchor", prompt: "Name one simple sensation or occurrence today that brought a fleeting sense of peace." }
  ];
  res.json(prompts);
});

// -------------------------------------------------------------
// DAILY LOGS (GET & POST with Anomaly Detection)
// -------------------------------------------------------------
app.get('/api/logs', authenticateSession, (req, res) => {
  try {
    const days = parseInt(req.query.days) || 14;
    const data = db.read();
    const userLogs = (data.logs || [])
      .filter((l) => l.userId === req.user.id)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(-days);

    return res.json(userLogs);
  } catch (err) {
    console.error('Get logs error:', err);
    res.status(500).json({ message: 'Failed to fetch logs.' });
  }
});

app.post('/api/logs', authenticateSession, async (req, res) => {
  try {
    const { date, sleep_hours, steps, screen_time_hours } = req.body;

    if (!date || sleep_hours === undefined || steps === undefined || screen_time_hours === undefined) {
      return res.status(400).json({ message: 'All log fields are required.' });
    }

    const data = db.read();
    data.logs = data.logs || [];

    const parsedLog = {
      id: String(Date.now()),
      userId: req.user.id,
      date,
      sleep_hours: parseFloat(sleep_hours),
      steps: parseInt(steps),
      screen_time_hours: parseFloat(screen_time_hours)
    };

    // Replace if same date exists, else push
    const existingIndex = data.logs.findIndex((l) => l.userId === req.user.id && l.date === date);
    if (existingIndex >= 0) {
      data.logs[existingIndex] = { ...data.logs[existingIndex], ...parsedLog };
    } else {
      data.logs.push(parsedLog);
    }

    // Call ML anomaly detection
    try {
      const userHistory = data.logs
        .filter((l) => l.userId === req.user.id)
        .map((l) => ({
          sleep_hours: l.sleep_hours,
          steps: l.steps,
          screen_time_hours: l.screen_time_hours
        }));

      const anomalyResp = await axios.post(`${ML_SERVICE_URL}/predict/behaviour`, {
        current: {
          sleep_hours: parsedLog.sleep_hours,
          steps: parsedLog.steps,
          screen_time_hours: parsedLog.screen_time_hours
        },
        history: userHistory.slice(-10)
      }, { timeout: 5000 });

      if (anomalyResp.data?.is_anomaly) {
        data.alerts = data.alerts || [];
        data.alerts.push({
          id: String(Date.now() + 2),
          userId: req.user.id,
          date,
          reason: `Unusual behavioural pattern detected (${parsedLog.sleep_hours}h sleep, ${parsedLog.steps} steps, ${parsedLog.screen_time_hours}h screen).`,
          status: 'active'
        });
      }
    } catch (anomErr) {
      console.warn('ML Anomaly service warning:', anomErr.message);
    }

    db.write(data);
    return res.json({ ...parsedLog, saved: true });
  } catch (err) {
    console.error('Create log error:', err);
    res.status(500).json({ message: 'Failed to save log entry.' });
  }
});

// -------------------------------------------------------------
// ALERTS
// -------------------------------------------------------------
app.get('/api/alerts', authenticateSession, (req, res) => {
  try {
    const data = db.read();
    const userAlerts = (data.alerts || [])
      .filter((a) => a.userId === req.user.id)
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    return res.json(userAlerts);
  } catch (err) {
    console.error('Get alerts error:', err);
    res.status(500).json({ message: 'Failed to fetch alerts.' });
  }
});

// -------------------------------------------------------------
// PRIVACY
// -------------------------------------------------------------
app.get('/api/privacy/export', authenticateSession, (req, res) => {
  try {
    const data = db.read();
    const user = data.users.find((u) => u.id === req.user.id);
    const logs = (data.logs || []).filter((l) => l.userId === req.user.id);
    const alerts = (data.alerts || []).filter((a) => a.userId === req.user.id);
    const analyses = (data.analyses || []).filter((a) => a.userId === req.user.id);

    return res.json({
      user: {
        name: user?.name,
        email: user?.email,
        category: user?.category || 'Other',
        wakeTime: user?.wakeTime || '07:00',
        sleepTime: user?.sleepTime || '22:30',
        personalGoal: user?.personalGoal || ''
      },
      logs,
      alerts,
      analyses,
      task_completions: (data.taskCompletions || []).filter((item) => item.userId === req.user.id),
      exported_at: new Date().toISOString()
    });
  } catch (err) {
    console.error('Export error:', err);
    res.status(500).json({ message: 'Failed to export data.' });
  }
});

app.delete('/api/privacy/data', authenticateSession, (req, res) => {
  try {
    const data = db.read();
    data.logs = (data.logs || []).filter((l) => l.userId !== req.user.id);
    data.alerts = (data.alerts || []).filter((a) => a.userId !== req.user.id);
    data.analyses = (data.analyses || []).filter((a) => a.userId !== req.user.id);
    data.taskCompletions = (data.taskCompletions || []).filter((item) => item.userId !== req.user.id);
    db.write(data);

    return res.json({ deleted: true });
  } catch (err) {
    console.error('Delete data error:', err);
    res.status(500).json({ message: 'Failed to delete data.' });
  }
});

// -------------------------------------------------------------
// ADMIN STATS
// -------------------------------------------------------------
app.post('/api/admin/seed-sample-data', authenticateSession, requireAdmin, (req, res) => {
  try {
    const data = db.read();
    const existingRows = [
      data.logs || [],
      data.analyses || [],
      data.taskCompletions || []
    ];
    const hasExistingData = existingRows.some((rows) =>
      rows.some((item) => item.userId === req.user.id)
    );
    if (hasExistingData) {
      return res.status(409).json({
        message: 'Sample data can only be added to an empty admin account. No existing records were changed.'
      });
    }

    const user = (data.users || []).find((item) => item.id === req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access is required to seed sample data.' });
    }

    const today = new Date();
    today.setUTCHours(12, 0, 0, 0);
    const dateForOffset = (daysAgo) => {
      const date = new Date(today);
      date.setUTCDate(date.getUTCDate() - daysAgo);
      return date.toISOString().slice(0, 10);
    };
    const logMetrics = [
      { sleep_hours: 7.5, steps: 7200, screen_time_hours: 4.1 },
      { sleep_hours: 8, steps: 8100, screen_time_hours: 3.8 },
      { sleep_hours: 6.5, steps: 5400, screen_time_hours: 5.2 },
      { sleep_hours: 7, steps: 9200, screen_time_hours: 4.5 },
      { sleep_hours: 7.5, steps: 7600, screen_time_hours: 4.2 },
      { sleep_hours: 8, steps: 6800, screen_time_hours: 4 },
      { sleep_hours: 7.5, steps: 8500, screen_time_hours: 3.5 }
    ];
    const sampleLogs = logMetrics.map((metrics, index) => {
      const date = dateForOffset(logMetrics.length - index - 1);
      return {
        id: randomUUID(),
        userId: req.user.id,
        date,
        ...metrics,
        isSample: true
      };
    });

    const sampleEntries = [
      {
        daysAgo: 6,
        text: '[SAMPLE DATA] I felt worried and stressed about a presentation, then practiced and felt more settled.'
      },
      {
        daysAgo: 3,
        text: '[SAMPLE DATA] I enjoyed a quiet walk, felt grateful for support, and made steady progress on my tasks.'
      },
      {
        daysAgo: 0,
        text: '[SAMPLE DATA] A busy week felt demanding, but I took a pause, planned one step, and felt hopeful.'
      }
    ];
    const sampleAnalyses = sampleEntries.map(({ daysAgo, text }) => {
      const date = dateForOffset(daysAgo);
      const prediction = getFallbackTextPrediction(text);
      return {
        id: randomUUID(),
        userId: req.user.id,
        text,
        label: `SAMPLE DATA: ${prediction.label}`,
        risk_level: prediction.risk_level,
        confidence: prediction.confidence,
        probability: prediction.probability,
        disclaimer: 'Synthetic demonstration data; not a personal screening result.',
        date,
        createdAt: new Date(`${date}T12:00:00.000Z`).toISOString(),
        isSample: true
      };
    });
    const todayKey = dateForOffset(0);
    const sampleTasks = getDailyTaskTemplates(user.category || 'Other', todayKey).map((task) => ({
      id: randomUUID(),
      userId: req.user.id,
      date: todayKey,
      taskId: task.id,
      points: task.points,
      completedAt: new Date().toISOString(),
      isSample: true
    }));

    data.logs = [...(data.logs || []), ...sampleLogs];
    data.analyses = [...(data.analyses || []), ...sampleAnalyses];
    data.taskCompletions = [...(data.taskCompletions || []), ...sampleTasks];
    db.write(data);

    return res.status(201).json({
      message: 'Synthetic sample data was added to the signed-in admin account.',
      counts: {
        logs: sampleLogs.length,
        analyses: sampleAnalyses.length,
        tasks: sampleTasks.length
      }
    });
  } catch (err) {
    console.error('Seed admin sample data error:', err);
    return res.status(500).json({ message: 'Failed to seed sample data.' });
  }
});

app.get('/api/admin/stats', authenticateSession, requireAdmin, async (req, res) => {
  try {
    const data = db.read();
    const totalUsers = (data.users || []).length;
    const totalAnalyses = (data.analyses || []).length;

    const riskDistribution = { Low: 0, Medium: 0, High: 0 };
    (data.analyses || []).forEach((a) => {
      if (riskDistribution[a.risk_level] !== undefined) {
        riskDistribution[a.risk_level]++;
      }
    });

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const weeklyAnalyses = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setUTCDate(date.getUTCDate() - (6 - index));
      const dateKey = date.toISOString().slice(0, 10);
      return {
        week: date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
        count: (data.analyses || []).filter((analysis) => (analysis.date || analysis.createdAt?.slice(0, 10)) === dateKey).length
      };
    });
    const weekStart = new Date(today);
    weekStart.setUTCDate(weekStart.getUTCDate() - 6);
    const todayDate = today.toISOString().slice(0, 10);
    const recentLogs = (data.logs || []).filter(
      (log) => log.date >= weekStart.toISOString().slice(0, 10) && log.date <= todayDate
    );

    let mlMetrics = {};
    try {
      const metricsResp = await axios.get(`${ML_SERVICE_URL}/metrics`, { timeout: 3000 });
      mlMetrics = metricsResp.data;
    } catch (e) {
      console.warn('Could not fetch mlMetrics:', e.message);
    }

    return res.json({
      total_users: totalUsers,
      total_analyses: totalAnalyses,
      risk_distribution: riskDistribution,
      avg_daily_logs: Math.round(recentLogs.length / 7 * 10) / 10,
      weekly_analyses: weeklyAnalyses,
      ml_metrics: mlMetrics
    });
  } catch (err) {
    console.error('Admin stats error:', err);
    res.status(500).json({ message: 'Failed to retrieve admin stats.' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'neuropulse-backend-api' });
});

async function provisionProductionAdmin() {
  if (process.env.NODE_ENV !== 'production') {
    return;
  }

  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 12) {
    throw new Error('Production requires ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters.');
  }

  const data = db.read();
  let admin = data.users.find((user) => user.email.toLowerCase() === email.toLowerCase());
  if (!admin) {
    admin = {
      id: randomUUID(),
      name: 'Administrator',
      email,
      role: 'admin',
      category: 'Other',
      wakeTime: '07:00',
      sleepTime: '22:30',
      personalGoal: '',
      createdAt: new Date().toISOString()
    };
    data.users.push(admin);
  }

  admin.role = 'admin';
  admin.passwordHash = await bcrypt.hash(password, 10);
  delete admin.plainPassword;
  db.write(data);
}

await provisionProductionAdmin();
app.listen(PORT, () => {
  console.log(`NeuroPulse Express Backend listening on port ${PORT}`);
  console.log(`Connected to ML Service at ${ML_SERVICE_URL}`);
});
