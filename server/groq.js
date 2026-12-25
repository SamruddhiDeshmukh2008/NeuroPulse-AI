
import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL_NAME = 'llama-3.1-8b-instant'; // Ultra-fast, universally available on all Groq tiers

export async function callGroqChat(messages, systemPrompt = '') {
  const apiKey = process.env.GROQ_API_KEY || '';

  if (!apiKey || apiKey.trim() === '') {
    return null; // Signals fallback to heuristic intelligence
  }

  try {
    const fullMessages = [];
    if (systemPrompt) {
      fullMessages.push({ role: 'system', content: systemPrompt });
    }
    fullMessages.push(...messages);

    const response = await axios.post(
      GROQ_API_URL,
      {
        model: MODEL_NAME,
        messages: fullMessages,
        temperature: 0.7,
        max_tokens: 1024,
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey.trim()}`,
          'Content-Type': 'application/json',
        },
        timeout: 15000,
      }
    );

    return response.data?.choices?.[0]?.message?.content || null;
  } catch (error) {
    console.warn('Groq API call failed:', error.response?.data || error.message);
    return null;
  }
}

export async function analyzeCognitiveDistortions(text, riskLevel) {
  const apiKey = process.env.GROQ_API_KEY || '';

  if (!apiKey || apiKey.trim() === '') {
    // Intelligent heuristic fallback
    return getHeuristicAnalysis(text, riskLevel);
  }

  const prompt = `You are a compassionate, clinical AI assistant for mental health awareness.
Analyze the following user journal entry:
"""${text}"""

Provide a strict valid JSON response (no markdown fences, just pure JSON) with this exact schema:
{
  "emotions": {
    "anxiety": number (0-100),
    "stress": number (0-100),
    "sadness": number (0-100),
    "resilience": number (0-100)
  },
  "cognitive_distortions": [
    {
      "name": "e.g. Catastrophizing, Overgeneralization, All-or-Nothing, Mind Reading, or None Detected",
      "explanation": "Brief 1-sentence explanation of what this distortion means",
      "reframe": "A compassionate cognitive reframe for this thought"
    }
  ],
  "compassionate_summary": "A 2-sentence warm, validating and supportive reflection on their emotional state.",
  "recommended_actions": [
    "Actionable micro-step 1",
    "Actionable micro-step 2",
    "Actionable micro-step 3"
  ]
}`;

  try {
    const content = await callGroqChat(
      [{ role: 'user', content: prompt }],
      'You are a mental health analysis assistant that only outputs valid JSON.'
    );

    if (content) {
      // Clean possible markdown code fences
      const cleanJson = content.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleanJson);
    }
  } catch (e) {
    console.warn('Groq JSON parse error, falling back to heuristic:', e.message);
  }

  return getHeuristicAnalysis(text, riskLevel);
}

export async function generateWellnessCorrelation(logs) {
  const apiKey = process.env.GROQ_API_KEY || '';

  if (!apiKey || !logs || logs.length === 0) {
    return getWellnessFallback(logs || []);
  }

  const prompt = `Analyze this user's recent 14-day wellness metrics (sleep hours, step counts, and screen time):
${JSON.stringify(logs.slice(-14))}

Provide a strict valid JSON response:
{
  "insights": [
    "Insight 1 discussing sleep vs mood connection",
    "Insight 2 discussing movement/steps impact",
    "Insight 3 discussing screen time impact"
  ],
  "ai_summary": "A 2-3 sentence personalized health summary and encouraging recommendation."
}`;

  try {
    const content = await callGroqChat(
      [{ role: 'user', content: prompt }],
      'You are a wellness data scientist assistant. Output only valid JSON.'
    );
    if (content) {
      const cleanJson = content.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleanJson);
    }
  } catch (e) {
    console.warn('Groq wellness insights fallback:', e.message);
  }

  return getWellnessFallback(logs);
}

function getWellnessFallback(logs) {
  if (!logs.length) {
    return {
      insights: ['Add a wellness log to start seeing patterns from your own data.'],
      ai_summary: 'Your personal wellness summary will be available as you add daily logs.'
    };
  }

  const average = (key) => logs.reduce((sum, item) => sum + Number(item[key] || 0), 0) / logs.length;
  const sleep = Math.round(average('sleep_hours') * 10) / 10;
  const steps = Math.round(average('steps'));
  const screen = Math.round(average('screen_time_hours') * 10) / 10;
  const insights = [
    sleep < 7
      ? `Your average sleep across ${logs.length} logged days was ${sleep} hours; consider protecting a little more time for rest.`
      : `Your average sleep across ${logs.length} logged days was ${sleep} hours. Notice whether this amount leaves you feeling rested.`,
    steps < 5000
      ? `Your average activity was ${steps} steps per logged day; a short walk or movement break may be a manageable next step.`
      : `Your average activity was ${steps} steps per logged day. Keep choosing movement that feels sustainable.`,
    screen > 6
      ? `Your screen time averaged ${screen} hours per logged day; try adding one short screen-free pause.`
      : `Your screen time averaged ${screen} hours per logged day. Notice how breaks affect your focus and rest.`
  ];

  return {
    insights,
    ai_summary: `This summary is based on ${logs.length} of your recent daily logs: ${sleep} hours of sleep, ${steps} steps, and ${screen} hours of screen time on average. Use these as observations, not judgments, and choose one small adjustment that feels realistic.`
  };
}

function getHeuristicAnalysis(text, riskLevel) {
  const lower = text.toLowerCase();
  const hasAlways = lower.includes('always') || lower.includes('never');
  const hasWorst = lower.includes('ruined') || lower.includes('terrible') || lower.includes('disaster') || lower.includes('worst');
  const hasShould = lower.includes('should') || lower.includes('must') || lower.includes('ought');
  const countMatches = (terms) => terms.reduce((count, term) => {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return count + (new RegExp(`\\b${escaped}\\b`, 'i').test(lower) ? 1 : 0);
  }, 0);
  const anxietyCount = countMatches(['anxious', 'anxiety', 'worried', 'worry', 'nervous', 'panic', 'afraid', 'fear', 'uneasy', 'restless']);
  const stressCount = countMatches(['stressed', 'stress', 'overwhelmed', 'pressure', 'tense', 'tension', 'exhausted', 'fatigue', 'tired', 'busy', 'deadline', 'workload', 'frustrated', 'drained']);
  const sadnessCount = countMatches(['sad', 'sadness', 'lonely', 'alone', 'empty', 'grief', 'crying', 'hopeless', 'down', 'disappointed', 'numb']);
  const positiveCount = countMatches(['calm', 'grateful', 'happy', 'hopeful', 'proud', 'peaceful', 'enjoyed', 'better', 'relieved', 'excited', 'content']);
  const base = riskLevel === 'High' ? 68 : riskLevel === 'Medium' ? 45 : 20;
  const boundedScore = (score) => Math.max(5, Math.min(95, score));

  const emotions = {
    anxiety: boundedScore(base + anxietyCount * 12 - positiveCount * 5),
    stress: boundedScore(base + stressCount * 12 - positiveCount * 5),
    sadness: boundedScore(base + sadnessCount * 12 - positiveCount * 8),
    resilience: boundedScore((riskLevel === 'High' ? 42 : riskLevel === 'Medium' ? 65 : 82)
      + positiveCount * 8 - (anxietyCount + sadnessCount) * 4)
  };

  const distortions = [];
  if (hasAlways) {
    distortions.push({
      name: "Overgeneralization",
      explanation: "Believing that a single negative occurrence defines an eternal, unavoidable pattern.",
      reframe: "Notice words like 'always' or 'never'. Replace them with 'right now' or 'in this particular moment'."
    });
  }
  if (hasWorst) {
    distortions.push({
      name: "Catastrophizing",
      explanation: "Anticipating the worst-case scenario and feeling that it will be unbearable.",
      reframe: "Ask yourself: What is the most realistic outcome, and what inner strengths do I have to handle it?"
    });
  }
  if (hasShould) {
    distortions.push({
      name: "'Should' Statements",
      explanation: "Imposing rigid rules on oneself or others, which often fuels guilt and self-blame.",
      reframe: "Shift 'I should' into 'I choose to' or 'I would prefer to', honoring your human limits."
    });
  }

  if (distortions.length === 0) {
    distortions.push({
      name: "Mild Cognitive Strain",
      explanation: "Everyday stress can cloud objective perspective without an overt cognitive trap.",
      reframe: "Allow yourself to take a pause, breathe deeply, and view this moment as transient."
    });
  }

  const dominantEmotion = [
    ['anxiety', anxietyCount],
    ['stress', stressCount],
    ['sadness', sadnessCount],
    ['hopefulness', positiveCount]
  ].sort((a, b) => b[1] - a[1])[0][0];
  const reflectionByEmotion = {
    anxiety: 'Your entry suggests worry is taking up a lot of space right now. You deserve patience as you work through what feels uncertain.',
    stress: 'Your entry points to a demanding stretch and some real pressure. It may help to give yourself permission to take one thing at a time.',
    sadness: 'Your words suggest things may feel heavy or lonely. You deserve support and care while you move through this moment.',
    hopefulness: 'Your entry includes signs of hope or appreciation. Those moments matter, even when other parts of life feel difficult.',
    neutral: 'Your entry shows thoughtful self-reflection. Taking a moment to notice what you need can help you choose a gentle next step.'
  };
  const emotion = anxietyCount + stressCount + sadnessCount + positiveCount > 0
    ? dominantEmotion
    : 'neutral';
  const actionsByEmotion = {
    anxiety: [
      'Name one worry and separate what you know from what you are imagining.',
      'Try a slow breathing exercise, making each exhale a little longer than the inhale.',
      'Choose one small next step you can take today.'
    ],
    stress: [
      'Take a short pause and relax your shoulders before returning to the next task.',
      'Write down what needs attention now and what can wait.',
      'Step away from your screen for a few minutes if you can.'
    ],
    sadness: [
      'Reach out to someone you trust and let them know how today feels.',
      'Choose one comforting activity that feels manageable right now.',
      'Be gentle with yourself; you do not have to solve everything today.'
    ],
    hopefulness: [
      'Write down what helped you feel hopeful or grateful today.',
      'Make a little room for an activity that has felt meaningful to you.',
      'Share a positive moment with someone you care about.'
    ],
    neutral: [
      'Pause for a moment and notice what you need most right now.',
      'Write down one thing within your control today.',
      'Take a short walk or stretch to reset your attention.'
    ]
  };

  return {
    emotions,
    cognitive_distortions: distortions,
    compassionate_summary: riskLevel === 'High'
      ? `Your screening indicates elevated distress. ${reflectionByEmotion[emotion]} Please consider reaching out to someone you trust for support.`
      : reflectionByEmotion[emotion],
    recommended_actions: actionsByEmotion[emotion]
  };
}
