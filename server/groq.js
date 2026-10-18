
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
    return {
      insights: [
        "Consistent sleep between 7-8 hours is strongly tied to optimal daytime mood stability.",
        "Daily walking breaks of 6,000+ steps reduce physical signs of anxiety and mental fatigue.",
        "Limiting late-evening screen time below 4 hours promotes restorative REM sleep cycles."
      ],
      ai_summary: "Your daily logs provide a strong baseline for habit consistency. Maintaining steady rest cycles is your greatest lever for mental resilience."
    };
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

  return {
    insights: [
      "Consistent sleep between 7-8 hours is strongly tied to optimal daytime mood stability.",
      "Daily walking breaks of 6,000+ steps reduce physical signs of anxiety and mental fatigue.",
      "Limiting late-evening screen time below 4 hours promotes restorative REM sleep cycles."
    ],
    ai_summary: "Your daily logs provide a strong baseline for habit consistency. Maintaining steady rest cycles is your greatest lever for mental resilience."
  };
}

function getHeuristicAnalysis(text, riskLevel) {
  const lower = text.toLowerCase();
  const hasAlways = lower.includes('always') || lower.includes('never');
  const hasWorst = lower.includes('ruined') || lower.includes('terrible') || lower.includes('disaster') || lower.includes('worst');
  const hasShould = lower.includes('should') || lower.includes('must') || lower.includes('ought');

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

  const isHigh = riskLevel === 'High';
  const isMed = riskLevel === 'Medium';

  return {
    emotions: {
      anxiety: isHigh ? 82 : isMed ? 58 : 24,
      stress: isHigh ? 88 : isMed ? 64 : 32,
      sadness: isHigh ? 78 : isMed ? 45 : 18,
      resilience: isHigh ? 42 : isMed ? 65 : 86
    },
    cognitive_distortions: distortions,
    compassionate_summary: isHigh
      ? "You are carrying a tremendous amount of weight right now, and your pain is deeply acknowledged. Remember you do not have to navigate this alone."
      : isMed
        ? "You appear to be experiencing noticeable tension and cognitive fatigue. Taking gentle steps to ground your nervous system will make a difference."
        : "Your writing reflects healthy self-awareness and emotional equilibrium. Continue cultivating this mindful reflection.",
    recommended_actions: [
      "Practice 3 minutes of 4-7-8 rhythmic breathing to calm physiological tension.",
      "Write down one thing within your direct control right now and let go of the rest.",
      "Step outside for a 10-minute walk without your phone to reset your mental space."
    ]
  };
}
