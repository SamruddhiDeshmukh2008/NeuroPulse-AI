/**
 * Mock API layer for NeuroPulse Lite.
 * Simulates all backend endpoints with a 500 ms delay.
 * Activated when VITE_USE_MOCK=true.
 */

const delay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

const readStored = (key, fallback) => {
  if (typeof localStorage === 'undefined') return fallback;
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (error) {
    console.warn(`Could not read mock data "${key}" from localStorage:`, error);
    return fallback;
  }
};

const writeStored = (key, value) => {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Could not persist mock data "${key}" to localStorage:`, error);
  }
};

const mockUsers = readStored('neuropulse_mock_users', [
  {
    id: '1',
    name: 'Demo User',
    email: 'demo@neuropulse.com',
    password: 'Demo@1234',
    role: 'user',
    category: 'Other',
    wakeTime: '07:00',
    sleepTime: '22:30',
    personalGoal: ''
  },
  {
    id: '2',
    name: 'Admin User',
    email: 'admin@neuropulse.com',
    password: 'Admin@1234',
    role: 'admin',
    category: 'Other',
    wakeTime: '07:00',
    sleepTime: '22:30',
    personalGoal: ''
  },
]);
const mockLogs = readStored('neuropulse_mock_logs', []);
const mockAlerts = readStored('neuropulse_mock_alerts', []);
const mockAnalyses = readStored('neuropulse_mock_analyses', []);
const mockTaskCompletions = readStored('neuropulse_mock_task_completions', []);

function getMockUser() {
  const sessionUser = readStored('neuropulse_user', null);
  return mockUsers.find((user) => user.id === sessionUser?.id) || mockUsers[0];
}

const DISCLAIMER = '';

// Keyword-based mock sentiment analysis
function analyzeText(text) {
  const lower = text.toLowerCase();
  const highKeywords = ['hopeless', 'suicide', 'die', 'worthless', 'end it', 'no reason to live', 'kill myself'];
  const medKeywords = ['anxious', 'anxiety', 'worried', 'worry', 'stressed', 'stress', 'can\'t sleep', 'overwhelmed', 'lonely', 'sad', 'tired', 'exhausted', 'afraid', 'panic', 'nervous', 'pressure'];

  const highCount = highKeywords.filter((k) => lower.includes(k)).length;
  const medCount = medKeywords.filter((k) => lower.includes(k)).length;

  if (highCount > 0) {
    const confidence = Math.min(0.95, 0.75 + (highCount - 1) * 0.04);
    return { label: 'Depressive / Crisis Indicators Detected', risk_level: 'High', confidence, probability: confidence };
  }
  if (medCount >= 2) {
    const probability = Math.min(0.69, 0.5 + (medCount - 1) * 0.05);
    return {
      label: 'Mild to Moderate Anxiety / Stress Indicators',
      risk_level: 'Medium',
      confidence: Math.round((0.5 + Math.abs(probability - 0.5)) * 100) / 100,
      probability
    };
  }
  const positiveCount = ['calm', 'grateful', 'happy', 'hopeful', 'peaceful', 'supported', 'better']
    .filter((keyword) => lower.includes(keyword)).length;
  const probability = Math.max(0.05, 0.38 - positiveCount * 0.04);
  return {
    label: 'No Significant Indicators Detected',
    risk_level: 'Low',
    confidence: Math.round((1 - probability) * 100) / 100,
    probability
  };
}

function analyzeInsights(text, riskLevel) {
  const lower = text.toLowerCase();
  const hasAny = (terms) => terms.some((term) => lower.includes(term));
  const anxiety = hasAny(['anxious', 'anxiety', 'worried', 'worry', 'nervous', 'panic', 'afraid', 'fear', 'uneasy', 'restless']);
  const stress = hasAny(['stressed', 'stress', 'overwhelmed', 'pressure', 'tense', 'tension', 'exhausted', 'fatigue', 'tired', 'busy', 'deadline', 'workload', 'frustrated', 'drained']);
  const sadness = hasAny(['sad', 'sadness', 'lonely', 'alone', 'empty', 'grief', 'crying', 'hopeless', 'down', 'disappointed', 'numb']);
  const positive = hasAny(['calm', 'grateful', 'happy', 'hopeful', 'proud', 'peaceful', 'enjoyed', 'better', 'relieved', 'excited', 'content']);
  const base = riskLevel === 'High' ? 68 : riskLevel === 'Medium' ? 45 : 20;
  const boundedScore = (score) => Math.max(5, Math.min(95, score));
  const emotions = {
    anxiety: boundedScore(base + (anxiety ? 12 : 0) - (positive ? 5 : 0)),
    stress: boundedScore(base + (stress ? 12 : 0) - (positive ? 5 : 0)),
    sadness: boundedScore(base + (sadness ? 12 : 0) - (positive ? 8 : 0)),
    resilience: boundedScore((riskLevel === 'High' ? 42 : riskLevel === 'Medium' ? 65 : 82)
      + (positive ? 8 : 0) - (anxiety || sadness ? 4 : 0))
  };
  const emotion = anxiety ? 'anxiety' : stress ? 'stress' : sadness ? 'sadness' : positive ? 'hopefulness' : 'neutral';
  const reflections = {
    anxiety: 'Your entry suggests worry is taking up space right now. You deserve patience as you work through what feels uncertain.',
    stress: 'Your entry points to a demanding stretch. It may help to give yourself permission to take one thing at a time.',
    sadness: 'Your words suggest things may feel heavy. You deserve support and care while you move through this moment.',
    hopefulness: 'Your entry includes signs of hope or appreciation. Those moments matter, even when other parts feel difficult.',
    neutral: 'Your entry shows thoughtful self-reflection. Taking a moment to notice what you need can help you choose a gentle next step.'
  };
  const actions = {
    anxiety: ['Name one worry and separate what you know from what you are imagining.', 'Try slow breathing, making each exhale a little longer than the inhale.', 'Choose one small next step you can take today.'],
    stress: ['Take a short pause and relax your shoulders.', 'Write down what needs attention now and what can wait.', 'Step away from your screen for a few minutes if you can.'],
    sadness: ['Reach out to someone you trust and share how today feels.', 'Choose one comforting activity that feels manageable.', 'Be gentle with yourself; you do not have to solve everything today.'],
    hopefulness: ['Write down what helped you feel hopeful or grateful today.', 'Make room for an activity that feels meaningful.', 'Share a positive moment with someone you care about.'],
    neutral: ['Pause and notice what you need most right now.', 'Write down one thing within your control today.', 'Take a short walk or stretch to reset your attention.']
  };
  const distortions = [];
  if (/\b(always|never)\b/i.test(lower)) {
    distortions.push({
      name: 'Overgeneralization',
      explanation: 'A single difficult moment can feel like an unavoidable pattern.',
      reframe: "Try replacing 'always' or 'never' with 'right now' or 'in this moment'."
    });
  }
  if (/\b(worst|disaster|terrible|ruined)\b/i.test(lower)) {
    distortions.push({
      name: 'Catastrophizing',
      explanation: 'Anticipating the worst can make uncertainty feel overwhelming.',
      reframe: 'Ask yourself what the most realistic outcome might be and what could help you handle it.'
    });
  }
  if (!distortions.length) {
    distortions.push({
      name: 'Mild Cognitive Strain',
      explanation: 'Everyday stress can cloud perspective without an obvious cognitive trap.',
      reframe: 'Pause, breathe deeply, and remember that this moment is transient.'
    });
  }

  return {
    emotions,
    cognitive_distortions: distortions,
    compassionate_summary: riskLevel === 'High'
      ? `Your screening indicates elevated distress. ${reflections[emotion]} Please consider reaching out to someone you trust for support.`
      : reflections[emotion],
    recommended_actions: actions[emotion]
  };
}

const categories = ['Student', 'Working Professional', 'Entrepreneur', 'Homemaker', 'Currently Not Working', 'Retired', 'Other'];

function getTaskTemplates(category, date = new Date().toISOString().slice(0, 10)) {
  const day = Math.floor(Date.parse(`${date}T00:00:00.000Z`) / 86400000);
  const mindful = category === 'Student'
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
  const movement = category === 'Student'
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
    { id: 'mindful-pause', title: 'Mindful pause', description: mindful[day % mindful.length], points: 10 },
    { id: 'gentle-movement', title: 'Gentle movement', description: movement[day % movement.length], points: 10 },
    { id: 'daily-reflection', title: 'Daily reflection', description: reflections[day % reflections.length], points: 15 }
  ];
}

function buildDailyPlan(profile) {
  const toMinutes = (time, fallback) => {
    const [hours, minutes] = (time || fallback).split(':').map(Number);
    return hours * 60 + minutes;
  };
  const start = toMinutes(profile.wakeTime, '07:00');
  let end = toMinutes(profile.sleepTime, '22:30');
  if (end <= start) end += 1440;
  const activities = profile.category === 'Student'
    ? [
        ['Start gently', 'Drink some water and choose one realistic priority for your day.'],
        ['Study reset', 'Take a short screen-free break between study blocks.'],
        ['Move your body', 'Stretch or take a brief walk between activities.'],
        ['Wind down', 'Put study materials aside and make space for a restful evening.']
      ]
    : profile.category === 'Working Professional' || profile.category === 'Entrepreneur'
      ? [
          ['Start gently', 'Choose one priority and set a realistic boundary for your workday.'],
          ['Midday reset', 'Step away from your screen for a mindful break.'],
          ['Movement pause', 'Stretch or walk briefly between work sessions.'],
          ['Close the day', 'Note what is complete and transition away from work.']
        ]
      : profile.category === 'Homemaker'
        ? [
            ['Start gently', 'Choose one priority and one kind thing to do for yourself.'],
            ['A pause for you', 'Take a few minutes away from household tasks to reset.'],
            ['Gentle movement', 'Stretch or step outside for a short walk.'],
            ['Evening reset', 'Let one non-urgent task wait and prepare for rest.']
          ]
        : profile.category === 'Currently Not Working'
          ? [
              ['Start gently', 'Choose one small priority for today without judging your pace.'],
              ['Meaningful step', 'Spend a little time on a skill, connection, or task that matters to you.'],
              ['Gentle movement', 'Take a short walk or stretch at a comfortable pace.'],
              ['Reflect kindly', 'Notice one thing you handled today, however small.']
            ]
          : profile.category === 'Retired'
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
  const goal = (profile.personalGoal || '').trim();
  return activities.map(([title, description], index) => {
    const total = start + Math.round((end - start) * [0.05, 0.35, 0.65, 0.9][index]);
    const minutes = ((total % 1440) + 1440) % 1440;
    return {
      time: `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`,
      title,
      description: index === 0 && goal ? `${description} Keep your goal in mind: ${goal}` : description
    };
  });
}

function getMockWeeklyReport(userId) {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const dateKey = (date) => date.toISOString().slice(0, 10);
  const firstDay = new Date(today);
  firstDay.setUTCDate(firstDay.getUTCDate() - 6);
  const firstDate = dateKey(firstDay);
  const todayDate = dateKey(today);
  const previousFirstDay = new Date(firstDay);
  previousFirstDay.setUTCDate(previousFirstDay.getUTCDate() - 7);
  const previousFirstDate = dateKey(previousFirstDay);
  const logs = mockLogs.filter((log) => log.userId === userId && log.date >= firstDate && log.date <= todayDate);
  const previousLogs = mockLogs.filter((log) => log.userId === userId && log.date >= previousFirstDate && log.date < firstDate);
  const completions = mockTaskCompletions.filter((item) => item.userId === userId && item.date >= firstDate && item.date <= todayDate);
  const average = (items, key) => items.length
    ? Math.round(items.reduce((sum, item) => sum + Number(item[key] || 0), 0) / items.length * 10) / 10
    : null;
  const averages = {
    sleep_hours: average(logs, 'sleep_hours'),
    steps: average(logs, 'steps'),
    screen_time_hours: average(logs, 'screen_time_hours')
  };
  const previousAverages = {
    sleep_hours: average(previousLogs, 'sleep_hours'),
    steps: average(previousLogs, 'steps'),
    screen_time_hours: average(previousLogs, 'screen_time_hours')
  };
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(firstDay);
    date.setUTCDate(date.getUTCDate() + index);
    const key = dateKey(date);
    const dailyTasks = completions.filter((item) => item.date === key);
    return {
      date: key,
      label: date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
      tasksCompleted: dailyTasks.length,
      points: dailyTasks.reduce((sum, item) => sum + item.points, 0),
      logged: logs.some((item) => item.date === key)
    };
  });
  const suggestions = [];
  if (logs.length === 0) {
    suggestions.push('Add a daily wellness log to start receiving suggestions based on your own week.');
  } else {
    if (averages.sleep_hours < 7) suggestions.push(`Your average sleep was ${averages.sleep_hours} hours. Consider protecting a little more time for rest.`);
    if (averages.steps < 5000) suggestions.push(`Your average was ${Math.round(averages.steps)} steps. A brief walk may be a manageable goal.`);
    if (averages.screen_time_hours > 6) suggestions.push(`Your screen time averaged ${averages.screen_time_hours} hours. Try adding a screen-free pause.`);
    if (previousAverages.sleep_hours !== null && averages.sleep_hours < previousAverages.sleep_hours - 0.5) {
      suggestions.push(`Your sleep average is down from ${previousAverages.sleep_hours} hours last week. Consider what might make your wind-down easier.`);
    }
    if (previousAverages.steps !== null && averages.steps < previousAverages.steps - 1000) {
      suggestions.push('Your movement was lower than last week. A short, comfortable walk may help you ease back into your routine.');
    }
    if (logs.length < 4) suggestions.push(`You logged ${logs.length} of the last 7 days; a few more entries can make your patterns clearer.`);
  }
  if (completions.length < 3) suggestions.push('Choose one small daily task to complete consistently; progress matters more than a perfect streak.');
  const goal = getMockUser()?.personalGoal || '';
  if (goal) suggestions.push(`For your goal, “${goal},” choose one small step you can fit into the coming week.`);
  if (!suggestions.length) suggestions.push('Your logged habits are within the usual wellness targets. Keep noticing which routines feel supportive.');

  return {
    startDate: firstDate,
    endDate: todayDate,
    loggedDays: new Set(logs.map((item) => item.date)).size,
    completedTasks: completions.length,
    points: completions.reduce((sum, item) => sum + item.points, 0),
    averages,
    previousAverages,
    days,
    suggestions,
    goal
  };
}

function getMockDailyTaskData() {
  const user = getMockUser();
  const today = new Date().toISOString().slice(0, 10);
  const userCompletions = mockTaskCompletions.filter((item) => item.userId === user.id);
  const todayCompletions = userCompletions.filter((item) => item.date === today);
  const weekStart = new Date(`${today}T00:00:00.000Z`);
  weekStart.setUTCDate(weekStart.getUTCDate() - ((weekStart.getUTCDay() + 6) % 7));
  const startDate = weekStart.toISOString().slice(0, 10);
  const pointsByUser = new Map();
  mockTaskCompletions.forEach((item) => {
    if (item.date >= startDate && item.date <= today) {
      pointsByUser.set(item.userId, (pointsByUser.get(item.userId) || 0) + item.points);
    }
  });
  const leaderboard = [...pointsByUser.entries()]
    .map(([userId, points]) => ({ userId, points }))
    .sort((a, b) => b.points - a.points || a.userId.localeCompare(b.userId))
    .slice(0, 10)
    .map(({ userId, points }, index) => ({
      rank: index + 1,
      name: userId === user.id ? 'You' : `Participant ${index + 1}`,
      points,
      isCurrentUser: userId === user.id
    }));
  const completedDays = new Set(userCompletions.map((item) => item.date));
  const cursor = new Date(`${today}T00:00:00.000Z`);
  if (!completedDays.has(today)) cursor.setUTCDate(cursor.getUTCDate() - 1);
  let streakDays = 0;
  while (completedDays.has(cursor.toISOString().slice(0, 10))) {
    streakDays += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return {
    date: today,
    tasks: getTaskTemplates(user.category, today).map((task) => ({
      ...task,
      completed: todayCompletions.some((item) => item.taskId === task.id)
    })),
    pointsToday: todayCompletions.reduce((sum, item) => sum + item.points, 0),
    lifetimePoints: userCompletions.reduce((sum, item) => sum + item.points, 0),
    streakDays,
    leaderboard
  };
}

// Mock API methods
const mock = {
  // AUTH
  async register({ name, email, password, category }) {
    await delay();
    const exists = mockUsers.find((u) => u.email === email);
    if (exists) {
      throw { response: { status: 409, data: { message: 'An account with this email already exists.' } } };
    }
    if (!categories.includes(category)) {
      throw { response: { status: 400, data: { message: 'Please select a valid category.' } } };
    }
    const user = {
      id: String(Date.now()),
      name,
      email,
      role: 'user',
      category,
      wakeTime: '07:00',
      sleepTime: '22:30',
      personalGoal: ''
    };
    mockUsers.push({ ...user, password });
    writeStored('neuropulse_mock_users', mockUsers);
    writeStored('neuropulse_user', user);
    return {
      data: {
        user,
      },
    };
  },

  async login({ email, password }) {
    await delay();
    const user = mockUsers.find((u) => u.email === email && u.password === password);
    if (!user) {
      throw { response: { status: 401, data: { message: 'Invalid email or password.' } } };
    }
    const publicUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      category: user.category || 'Other',
      wakeTime: user.wakeTime || '07:00',
      sleepTime: user.sleepTime || '22:30',
      personalGoal: user.personalGoal || ''
    };
    writeStored('neuropulse_user', publicUser);
    return {
      data: {
        user: publicUser,
      },
    };
  },

  async getCurrentUser() {
    await delay();
    const savedUser = readStored('neuropulse_user', null);
    const user = mockUsers.find((item) => item.id === savedUser?.id);
    if (!user) {
      throw { response: { status: 401, data: { message: 'Please log in to continue.' } } };
    }

    return {
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          category: user.category || 'Other',
          wakeTime: user.wakeTime || '07:00',
          sleepTime: user.sleepTime || '22:30',
          personalGoal: user.personalGoal || ''
        }
      }
    };
  },

  async logout() {
    await delay();
    try {
      localStorage.removeItem('neuropulse_user');
    } catch (error) {
      console.warn('Could not clear mock session:', error);
    }
    return { data: { loggedOut: true } };
  },

  // TEXT ANALYSIS
  async analyze({ text }) {
    await delay(800);
    const result = analyzeText(text);
    const analysis = {
      id: String(Date.now()),
      userId: getMockUser().id,
      text: text.slice(0, 500),
      ...result,
      date: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString()
    };
    mockAnalyses.push(analysis);
    writeStored('neuropulse_mock_analyses', mockAnalyses);
    return {
      data: {
        ...result,
        ai_insights: analyzeInsights(text, result.risk_level),
        disclaimer: DISCLAIMER,
      },
    };
  },

  async getLatestAnalysis() {
    await delay();
    const latest = mockAnalyses
      .filter((item) => item.userId === getMockUser().id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0] || null;
    return { data: { analysis: latest } };
  },

  async getWellnessProfile() {
    await delay();
    const user = getMockUser();
    const profile = {
      category: user.category || 'Other',
      wakeTime: user.wakeTime || '07:00',
      sleepTime: user.sleepTime || '22:30',
      personalGoal: user.personalGoal || ''
    };
    return { data: { ...profile, dailyPlan: buildDailyPlan(profile) } };
  },

  async updateWellnessProfile(profile) {
    await delay();
    if (!categories.includes(profile.category) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(profile.wakeTime)
      || !/^([01]\d|2[0-3]):[0-5]\d$/.test(profile.sleepTime)
      || typeof profile.personalGoal !== 'string' || profile.personalGoal.length > 200) {
      throw { response: { status: 400, data: { message: 'Choose a valid category, schedule, and goal of 200 characters or fewer.' } } };
    }
    const user = getMockUser();
    Object.assign(user, { ...profile, personalGoal: profile.personalGoal.trim() });
    writeStored('neuropulse_mock_users', mockUsers);
    return { data: { ...profile, personalGoal: user.personalGoal, dailyPlan: buildDailyPlan(user) } };
  },

  async getDailyTasks() {
    await delay();
    return { data: getMockDailyTaskData() };
  },

  async completeDailyTask(taskId) {
    await delay();
    const task = getTaskTemplates(getMockUser().category).find((item) => item.id === taskId);
    if (!task) {
      throw { response: { status: 404, data: { message: 'Daily task not found.' } } };
    }
    const today = new Date().toISOString().slice(0, 10);
    const alreadyCompleted = mockTaskCompletions.some(
      (item) => item.userId === getMockUser().id && item.date === today && item.taskId === task.id
    );
    if (!alreadyCompleted) {
      mockTaskCompletions.push({
        userId: getMockUser().id,
        date: today,
        taskId: task.id,
        points: task.points,
        completedAt: new Date().toISOString()
      });
      writeStored('neuropulse_mock_task_completions', mockTaskCompletions);
    }
    return { data: { completed: true, alreadyCompleted } };
  },

  async getWeeklyReport() {
    await delay();
    return { data: getMockWeeklyReport(getMockUser().id) };
  },

  // DAILY LOGS
  async getLogs() {
    await delay();
    return {
      data: mockLogs.filter((log) => log.userId === getMockUser().id)
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(-14)
    };
  },

  async createLog(logData) {
    await delay();
    const userId = getMockUser().id;
    const existing = mockLogs.findIndex((l) => l.userId === userId && l.date === logData.date);
    if (existing >= 0) {
      mockLogs[existing] = { ...mockLogs[existing], ...logData };
    } else {
      mockLogs.push({ ...logData, userId });
    }
    if (Number(logData.sleep_hours) < 5 || Number(logData.steps) < 2000 || Number(logData.screen_time_hours) > 10) {
      mockAlerts.push({
        id: String(Date.now()),
        userId,
        date: logData.date,
        reason: 'One of today’s wellness measures is outside your usual range; consider a gentle check-in.',
        status: 'active'
      });
      writeStored('neuropulse_mock_alerts', mockAlerts);
    }
    writeStored('neuropulse_mock_logs', mockLogs);
    return { data: { ...logData, userId, saved: true } };
  },

  // ALERTS
  async getAlerts() {
    await delay();
    return {
      data: mockAlerts.filter((alert) => alert.userId === getMockUser().id)
        .sort((a, b) => new Date(b.date) - new Date(a.date))
    };
  },

  // PRIVACY
  async exportData() {
    await delay();
    const user = getMockUser();
    return {
      data: {
        user: { name: user.name, email: user.email, category: user.category },
        logs: mockLogs.filter((item) => item.userId === user.id),
        alerts: mockAlerts.filter((item) => item.userId === user.id),
        analyses: mockAnalyses.filter((item) => item.userId === user.id),
        exported_at: new Date().toISOString(),
      },
    };
  },

  async deleteData() {
    await delay();
    const userId = getMockUser().id;
    const removeUserRows = (rows) => rows.filter((item) => item.userId !== userId);
    mockLogs.splice(0, mockLogs.length, ...removeUserRows(mockLogs));
    mockAlerts.splice(0, mockAlerts.length, ...removeUserRows(mockAlerts));
    mockAnalyses.splice(0, mockAnalyses.length, ...removeUserRows(mockAnalyses));
    mockTaskCompletions.splice(0, mockTaskCompletions.length, ...removeUserRows(mockTaskCompletions));
    writeStored('neuropulse_mock_logs', mockLogs);
    writeStored('neuropulse_mock_alerts', mockAlerts);
    writeStored('neuropulse_mock_analyses', mockAnalyses);
    writeStored('neuropulse_mock_task_completions', mockTaskCompletions);
    return { data: { deleted: true } };
  },

  // ADMIN
  async getAdminStats() {
    await delay();
    const riskDistribution = { Low: 0, Medium: 0, High: 0 };
    mockAnalyses.forEach((analysis) => {
      if (riskDistribution[analysis.risk_level] !== undefined) riskDistribution[analysis.risk_level] += 1;
    });
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const weekStart = new Date(today);
    weekStart.setUTCDate(weekStart.getUTCDate() - 6);
    const weekStartKey = weekStart.toISOString().slice(0, 10);
    const todayKey = today.toISOString().slice(0, 10);
    const recentLogs = mockLogs.filter((log) => log.date >= weekStartKey && log.date <= todayKey);
    const weeklyAnalyses = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(weekStart);
      date.setUTCDate(date.getUTCDate() + index);
      const dateKey = date.toISOString().slice(0, 10);
      return {
        week: date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
        count: mockAnalyses.filter((analysis) => analysis.date === dateKey).length
      };
    });
    return {
      data: {
        total_users: mockUsers.length,
        total_analyses: mockAnalyses.length,
        risk_distribution: riskDistribution,
        avg_daily_logs: Math.round(recentLogs.length / 7 * 10) / 10,
        weekly_analyses: weeklyAnalyses,
      },
    };
  },

  async seedAdminSampleData() {
    await delay();
    const user = getMockUser();
    if (user.role !== 'admin') {
      throw { response: { status: 403, data: { message: 'Admin access is required to seed sample data.' } } };
    }

    const userHasData = [mockLogs, mockAnalyses, mockTaskCompletions].some((rows) =>
      rows.some((item) => item.userId === user.id)
    );
    if (userHasData) {
      throw {
        response: {
          status: 409,
          data: { message: 'Sample data can only be added to an empty admin account. No existing records were changed.' }
        }
      };
    }

    const today = new Date();
    today.setUTCHours(12, 0, 0, 0);
    const dateForOffset = (daysAgo) => {
      const date = new Date(today);
      date.setUTCDate(date.getUTCDate() - daysAgo);
      return date.toISOString().slice(0, 10);
    };
    const metrics = [
      { sleep_hours: 7.5, steps: 7200, screen_time_hours: 4.1 },
      { sleep_hours: 8, steps: 8100, screen_time_hours: 3.8 },
      { sleep_hours: 6.5, steps: 5400, screen_time_hours: 5.2 },
      { sleep_hours: 7, steps: 9200, screen_time_hours: 4.5 },
      { sleep_hours: 7.5, steps: 7600, screen_time_hours: 4.2 },
      { sleep_hours: 8, steps: 6800, screen_time_hours: 4 },
      { sleep_hours: 7.5, steps: 8500, screen_time_hours: 3.5 }
    ];
    const logs = metrics.map((values, index) => ({
      id: `sample-log-${Date.now()}-${index}`,
      userId: user.id,
      date: dateForOffset(metrics.length - index - 1),
      ...values,
      isSample: true
    }));
    const entries = [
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
    const analyses = entries.map(({ daysAgo, text }, index) => {
      const date = dateForOffset(daysAgo);
      const result = analyzeText(text);
      return {
        id: `sample-analysis-${Date.now()}-${index}`,
        userId: user.id,
        text,
        ...result,
        label: `SAMPLE DATA: ${result.label}`,
        ai_insights: analyzeInsights(text, result.risk_level),
        disclaimer: 'Synthetic demonstration data; not a personal screening result.',
        date,
        createdAt: new Date(`${date}T12:00:00.000Z`).toISOString(),
        isSample: true
      };
    });
    const tasks = getTaskTemplates(user.category || 'Other', dateForOffset(0)).map((task, index) => ({
      id: `sample-task-${Date.now()}-${index}`,
      userId: user.id,
      date: dateForOffset(0),
      taskId: task.id,
      points: task.points,
      completedAt: new Date().toISOString(),
      isSample: true
    }));

    mockLogs.push(...logs);
    mockAnalyses.push(...analyses);
    mockTaskCompletions.push(...tasks);
    writeStored('neuropulse_mock_logs', mockLogs);
    writeStored('neuropulse_mock_analyses', mockAnalyses);
    writeStored('neuropulse_mock_task_completions', mockTaskCompletions);
    return {
      data: {
        message: 'Synthetic sample data was added to the signed-in admin account.',
        counts: { logs: logs.length, analyses: analyses.length, tasks: tasks.length }
      }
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
    const report = getMockWeeklyReport(getMockUser().id);
    const insights = report.suggestions;
    return {
      data: {
        insights,
        ai_summary: report.loggedDays
          ? `This week you logged wellness data on ${report.loggedDays} days and completed ${report.completedTasks} daily tasks, earning ${report.points} points.`
          : 'Your personal weekly report will become more useful as you add wellness logs and complete daily tasks.'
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
