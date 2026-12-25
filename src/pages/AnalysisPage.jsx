import { useState, useEffect } from 'react';
import { Brain, Loader2, RotateCcw, Mic, MicOff, Sparkles, Compass, ShieldAlert, Heart, Activity } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import { Textarea } from '../components/Textarea';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { RiskBadge } from '../components/RiskBadge';
import { ConfidenceBar } from '../components/ConfidenceBar';
import { HelplineCard } from '../components/HelplineCard';
import { validateAnalysisText } from '../utils/validators';
import { getApiErrorMessage } from '../utils/formatters';

function getTextAdjustedInsights(text, modelInsights, riskLevel) {
  const cues = {
    anxiety: ['anxious', 'anxiety', 'worried', 'worry', 'nervous', 'panic', 'afraid', 'fear', 'uneasy', 'restless', 'scared', 'dread', 'overthinking'],
    stress: ['stressed', 'stress', 'overwhelmed', 'pressure', 'tense', 'tension', 'exhausted', 'fatigue', 'tired', 'busy', 'deadline', 'workload', 'frustrated', 'drained', 'burned out'],
    sadness: ['sad', 'sadness', 'lonely', 'alone', 'empty', 'grief', 'crying', 'hopeless', 'down', 'disappointed', 'numb', 'heartbroken'],
    positive: ['calm', 'grateful', 'happy', 'hopeful', 'proud', 'peaceful', 'enjoyed', 'better', 'relieved', 'excited', 'content', 'supported']
  };
  const count = (terms) => terms.reduce((total, term) => {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const matches = text.match(new RegExp(`\\b${escaped}\\b`, 'gi'));
    return total + (matches ? matches.length : 0);
  }, 0);
  const anxiety = count(cues.anxiety);
  const stress = count(cues.stress);
  const sadness = count(cues.sadness);
  const positive = count(cues.positive);
  const score = (key, adjustment) => Math.max(0, Math.min(100, (modelInsights?.emotions?.[key] ?? 50) + adjustment));
  const emotions = {
    anxiety: score('anxiety', anxiety * 6 - positive * 3),
    stress: score('stress', stress * 6 - positive * 3),
    sadness: score('sadness', sadness * 6 - positive * 4),
    resilience: score('resilience', positive * 5 - (anxiety + stress + sadness) * 2)
  };
  const emotion = [
    ['anxiety', anxiety],
    ['stress', stress],
    ['sadness', sadness],
    ['hopefulness', positive]
  ].sort((a, b) => b[1] - a[1])[0];
  const dominant = emotion[1] > 0 ? emotion[0] : 'neutral';

  const patternByEmotion = {
    anxiety: {
      name: 'Worry-focused thinking',
      explanation: 'Uncertainty can make possible outcomes feel more certain or immediate than they are.',
      reframe: 'Try separating what you know right now from what you are worried might happen.'
    },
    stress: {
      name: 'Stress-amplified thinking',
      explanation: 'When demands pile up, it can be harder to see that tasks can be handled one at a time.',
      reframe: 'You do not have to solve everything at once; choose the next manageable step.'
    },
    sadness: {
      name: 'Low-mood perspective',
      explanation: 'Feeling low can make it harder to notice support or possibilities around you.',
      reframe: 'This feeling is real, and it may not tell the whole story of what is possible.'
    },
    hopefulness: {
      name: 'Noticing your strengths',
      explanation: 'Your entry includes positive feelings or moments of appreciation.',
      reframe: 'Take a moment to notice what helped create this feeling and how you can make room for more of it.'
    },
    neutral: {
      name: 'Reflective thinking',
      explanation: 'Your entry does not point to a clear thinking trap; reflection can still help clarify what matters.',
      reframe: 'Pause and ask yourself what you need most in this moment.'
    }
  };
  const distortions = [];
  if (/\b(always|never|everyone|nobody|nothing)\b/i.test(text)) {
    distortions.push({
      name: 'Overgeneralization',
      explanation: 'Words like “always” or “never” can turn one difficult moment into a rule about everything.',
      reframe: 'Try describing what is happening right now, rather than assuming it will always be this way.'
    });
  }
  if (/\b(worst|disaster|terrible|ruined|unbearable|everything is falling apart)\b/i.test(text)) {
    distortions.push({
      name: 'Catastrophizing',
      explanation: 'Focusing on the worst possible outcome can make uncertainty feel overwhelming.',
      reframe: 'Consider what is most likely to happen, and what support you could use if things are difficult.'
    });
  }
  if (/\b(should|must|ought to)\b/i.test(text)) {
    distortions.push({
      name: 'Rigid expectations',
      explanation: 'Strict expectations can add guilt or pressure when you are already having a hard time.',
      reframe: 'Try changing “I should” to “I would like to” or “I can choose to,” while respecting your limits.'
    });
  }
  if (/\b(my fault|blame myself|i caused|i ruined)\b/i.test(text)) {
    distortions.push({
      name: 'Self-blame',
      explanation: 'Taking all the blame can overlook other circumstances and the limits of your control.',
      reframe: 'Try looking at the situation with the same fairness and compassion you would offer someone else.'
    });
  }
  if (!distortions.length) distortions.push(patternByEmotion[dominant]);

  const reflections = {
    anxiety: 'Your entry suggests uncertainty or worry is weighing on you. You can take this one moment at a time and focus on what is within reach.',
    stress: 'Your entry points to pressure or fatigue. You deserve a pause, and it is okay to handle one thing at a time.',
    sadness: 'Your words suggest things may feel heavy right now. You deserve care and support as you move through this moment.',
    hopefulness: 'Your entry includes hope or appreciation. Those moments matter, and you can let them remind you of what supports you.',
    neutral: 'Your entry shows thoughtful self-reflection. Taking a moment to notice what you need can help you choose a gentle next step.'
  };
  const actions = {
    anxiety: [
      'Write down one worry and separate what you know from what you are imagining.',
      'Take a few slow breaths, making each exhale a little longer.',
      'Choose one small next step you can take today.'
    ],
    stress: [
      'Pause briefly and relax your shoulders before choosing what to do next.',
      'Write down what needs attention now and what can wait.',
      'Take a short screen-free break if you can.'
    ],
    sadness: [
      'Reach out to someone you trust and share how today feels.',
      'Choose one comforting activity that feels manageable.',
      'Be gentle with yourself; you do not have to solve everything today.'
    ],
    hopefulness: [
      'Note what helped you feel hopeful or grateful today.',
      'Make a little room for an activity that feels meaningful.',
      'Share a positive moment with someone you care about.'
    ],
    neutral: [
      'Pause and notice what you need most right now.',
      'Write down one thing within your control today.',
      'Take a short walk or stretch to reset your attention.'
    ]
  };

  return {
    ...modelInsights,
    emotions,
    cognitive_distortions: distortions,
    compassionate_summary: riskLevel === 'High'
      ? `Your screening indicates elevated distress. ${reflections[dominant]} Please consider reaching out to someone you trust for support.`
      : reflections[dominant],
    recommended_actions: actions[dominant]
  };
}

export default function AnalysisPage() {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [prompts, setPrompts] = useState([]);
  const [isRecording, setIsRecording] = useState(false);

  // Fetch daily reflection prompts on mount
  useEffect(() => {
    (async () => {
      try {
        const res = await api.getDailyPrompts();
        if (res.data) setPrompts(res.data);
      } catch {
        // fallback prompts
        setPrompts([
          { id: 1, title: 'Unburdening', prompt: "What is one heavy expectation you placed on yourself today that you can consciously let go of?" },
          { id: 2, title: 'Quiet Strength', prompt: "Describe a moment this week when you showed resilience, even in a small or quiet way." },
          { id: 3, title: 'Physical Check-in', prompt: "How does your body feel right now? Where are you holding tension, and what would ease it?" }
        ]);
      }
    })();
  }, []);

  // Voice to text using SpeechRecognition API
  const handleVoiceToggle = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error('Voice dictation is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsRecording(true);
        toast.success('Listening... Speak your journal thoughts freely.');
      };

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setText((prev) => (prev ? prev + ' ' + transcript : transcript));
      };

      recognition.onerror = () => {
        setIsRecording(false);
        toast.error('Microphone error or permission denied.');
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognition.start();
    } catch {
      setIsRecording(false);
      toast.error('Could not initialize microphone.');
    }
  };

  const handleChange = (e) => {
    setText(e.target.value);
    if (error) setError('');
  };

  const handleApplyPrompt = (promptText) => {
    setText((prev) => (prev ? prev + '\n\n' + promptText + ': ' : promptText + ': '));
  };

  const handleAnalyze = async () => {
    const err = validateAnalysisText(text);
    if (err) {
      setError(err);
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await api.analyze({ text });
      setResult({
        ...res.data,
        ai_insights: res.data.ai_insights
          ? getTextAdjustedInsights(text, res.data.ai_insights, res.data.risk_level)
          : res.data.ai_insights
      });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setText('');
    setResult(null);
    setError('');
    setIsRecording(false);
  };

  return (
    <div className="page-container animate-fade-in">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl gradient-bg flex items-center justify-center shadow-lg shadow-brand-500/20 text-white">
              <Brain size={24} />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-text)]">
                AI Journal &amp; Screening
              </h1>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Trained scikit-learn ML pipeline + Groq cognitive distortion insights
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleVoiceToggle}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                isRecording
                  ? 'bg-red-500 text-white border-red-600 animate-pulse'
                  : 'bg-[var(--color-card)] text-[var(--color-text-secondary)] hover:text-[var(--color-text)] border-[var(--color-border)]'
              }`}
            >
              {isRecording ? <MicOff size={16} /> : <Mic size={16} />}
              {isRecording ? 'Listening...' : 'Voice Dictate'}
            </button>
          </div>
        </div>

        {/* Daily Guided Prompts */}
        {prompts.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)] flex items-center gap-1.5">
              <Sparkles size={14} className="text-brand-500" /> Reflection Prompts (Click to add)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {prompts.slice(0, 3).map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleApplyPrompt(p.prompt)}
                  className="text-left p-3 rounded-xl bg-brand-50/50 dark:bg-brand-950/20 border border-brand-200/60 dark:border-brand-800/60 hover:border-brand-500 text-xs transition-colors"
                >
                  <span className="font-semibold text-brand-600 dark:text-brand-400 block mb-0.5">
                    {p.title}
                  </span>
                  <span className="text-[var(--color-text-secondary)] line-clamp-2">
                    {p.prompt}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Area */}
        <Card className="p-6">
          <Textarea
            label="Your Journal Entry"
            id="analysis-text"
            placeholder="Share how you have been feeling lately. What's been on your mind? What emotions came up during the day? The more detail you share, the deeper the screening analysis."
            value={text}
            onChange={handleChange}
            maxLength={2000}
            error={error}
          />
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-3">
              <Button
                onClick={handleAnalyze}
                disabled={loading || text.trim().length < 20}
                className="flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Screening with AI…
                  </>
                ) : (
                  <>
                    <Brain size={18} />
                    Run AI Screening
                  </>
                )}
              </Button>
              {(text || result) && (
                <Button variant="ghost" onClick={handleReset} className="flex items-center gap-1.5">
                  <RotateCcw size={16} />
                  Reset
                </Button>
              )}
            </div>

            <span className="text-xs text-[var(--color-text-secondary)] hidden sm:block">
              Minimum 20 characters
            </span>
          </div>
        </Card>

        {/* Loading Indicator */}
        {loading && (
          <Card className="text-center py-12 space-y-3">
            <div className="w-16 h-16 rounded-2xl gradient-bg-subtle flex items-center justify-center mx-auto">
              <Loader2 size={30} className="text-brand-500 animate-spin" />
            </div>
            <h3 className="font-bold text-lg text-[var(--color-text)]">Evaluating Emotional Indicators…</h3>
            <p className="text-xs text-[var(--color-text-secondary)] max-w-sm mx-auto">
              Running text through trained scikit-learn models and Groq cognitive pattern recognition.
            </p>
          </Card>
        )}

        {/* Results Presentation */}
        {result && !loading && (
          <div className="space-y-6 animate-slide-up">
            {/* Primary Model Score */}
            <Card className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-brand-500">
                      Trained Scikit-Learn Model
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-[var(--color-text)]">{result.label}</h2>
                </div>
                <RiskBadge level={result.risk_level} size="lg" />
              </div>

              <ConfidenceBar confidence={result.confidence} />
            </Card>

            {/* Groq AI Cognitive Distortions & Emotional Breakdown */}
            {result.ai_insights && (
              <div className="space-y-6">
                {/* Emotional Dimensions Breakdown */}
                {result.ai_insights.emotions && (
                  <Card className="p-6">
                    <h3 className="text-base font-bold text-[var(--color-text)] mb-4 flex items-center gap-2">
                      <Activity size={18} className="text-brand-500" />
                      Emotional Dimensions Spectrum
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {Object.entries(result.ai_insights.emotions).map(([key, val]) => {
                        const colors = {
                          anxiety: 'from-amber-400 to-amber-500',
                          stress: 'from-rose-400 to-rose-500',
                          sadness: 'from-indigo-400 to-indigo-500',
                          resilience: 'from-emerald-400 to-emerald-500'
                        };
                        return (
                          <div key={key} className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-[var(--color-border)]">
                            <div className="flex justify-between text-xs font-semibold capitalize mb-1.5 text-[var(--color-text)]">
                              <span>{key}</span>
                              <span>{val}%</span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                              <div
                                className={`h-full rounded-full bg-gradient-to-r ${colors[key] || 'from-brand-400 to-brand-500'} transition-all duration-700`}
                                style={{ width: `${val}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                )}

                {/* Cognitive Distortions & Reframes */}
                {result.ai_insights.cognitive_distortions?.length > 0 && (
                  <Card className="p-6">
                    <h3 className="text-base font-bold text-[var(--color-text)] mb-4 flex items-center gap-2">
                      <Compass size={18} className="text-purple-500" />
                      Cognitive Patterns &amp; Compassionate Reframes
                    </h3>

                    <div className="space-y-4">
                      {result.ai_insights.cognitive_distortions.map((d, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200/70 dark:border-purple-900/60"
                        >
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className="font-bold text-sm text-purple-700 dark:text-purple-300">
                              {d.name}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--color-text-secondary)] mb-3">
                            {d.explanation}
                          </p>
                          <div className="p-3 rounded-xl bg-white dark:bg-gray-900/80 border border-purple-200/50 dark:border-purple-800/40">
                            <p className="text-xs font-medium text-purple-900 dark:text-purple-200">
                              <span className="font-bold">✨ Helpful Reframe:</span> {d.reframe}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                )}

                {/* Compassionate Summary & Recommended Micro-Actions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {result.ai_insights.compassionate_summary && (
                    <Card className="p-6 flex flex-col justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-[var(--color-text)] mb-2 flex items-center gap-2">
                          <Heart size={16} className="text-rose-500" />
                          Empathetic AI Reflection
                        </h4>
                        <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed italic">
                          &ldquo;{result.ai_insights.compassionate_summary}&rdquo;
                        </p>
                      </div>
                    </Card>
                  )}

                  {result.ai_insights.recommended_actions?.length > 0 && (
                    <Card className="p-6">
                      <h4 className="text-sm font-bold text-[var(--color-text)] mb-2 flex items-center gap-2">
                        <Sparkles size={16} className="text-amber-500" />
                        Gentle Micro-Steps
                      </h4>
                      <ul className="space-y-2">
                        {result.ai_insights.recommended_actions.map((act, i) => (
                          <li key={i} className="text-xs text-[var(--color-text-secondary)] flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-1.5 flex-shrink-0" />
                            <span>{act}</span>
                          </li>
                        ))}
                      </ul>
                    </Card>
                  )}
                </div>
              </div>
            )}

            {/* Helpline (Shown for High Risk) */}
            {result.risk_level === 'High' && <HelplineCard />}
          </div>
        )}
      </div>
    </div>
  );
}
