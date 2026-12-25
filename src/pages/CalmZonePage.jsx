import { useState, useEffect, useRef } from 'react';
import { Wind, Play, Pause, RotateCcw, CheckCircle2, Sparkles, HeartHandshake, Eye, Hand, Ear, Coffee, Smile } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { HelplineCard } from '../components/HelplineCard';
import { AmbientSoundPlayer } from '../components/AmbientSoundPlayer';
import { GuidedMeditation } from '../components/GuidedMeditation';
import { MindfulnessGames } from '../components/MindfulnessGames';

function playPhaseTone(context, phaseIndex) {
  if (!context || context.state !== 'running') return;

  const notesByPhase = [
    [{ frequency: 440, offset: 0 }, { frequency: 587, offset: 0.2 }],
    [{ frequency: 784, offset: 0 }],
    [{ frequency: 587, offset: 0 }, { frequency: 392, offset: 0.2 }],
    [{ frequency: 330, offset: 0 }]
  ];

  notesByPhase[phaseIndex].forEach(({ frequency, offset }) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const startAt = context.currentTime + offset;
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, startAt);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(0.08, startAt + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.34);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(startAt);
    oscillator.stop(startAt + 0.36);
  });
}

function speakPhase(phrase) {
  const Utterance = window.SpeechSynthesisUtterance;
  if (!window.speechSynthesis || !Utterance) return false;

  window.speechSynthesis.cancel();
  const utterance = new Utterance(phrase);
  utterance.rate = 0.85;
  utterance.volume = 0.7;
  window.speechSynthesis.speak(utterance);
  return true;
}

const breathingPhases = [
  { name: 'Inhale deeply', voiceCue: 'Inhale', tip: 'Fill your chest and abdomen comfortably', scale: 'scale-125 bg-brand-500/30' },
  { name: 'Hold gently', voiceCue: 'Hold', tip: 'Keep the air resting comfortably inside', scale: 'scale-125 bg-purple-500/30' },
  { name: 'Exhale slowly', voiceCue: 'Exhale', tip: 'Release tension gently through your mouth', scale: 'scale-90 bg-emerald-500/20' },
  { name: 'Hold calm', voiceCue: 'Rest', tip: 'Relax before the next breath', scale: 'scale-90 bg-blue-500/20' },
];

export default function CalmZonePage() {
  // Box Breathing State (Inhale 4s -> Hold 4s -> Exhale 4s -> Hold 4s)
  const [breathingActive, setBreathingActive] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0); // 0: Inhale, 1: Hold, 2: Exhale, 3: Hold
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [completedCycles, setCompletedCycles] = useState(0);
  const [soundCuesEnabled, setSoundCuesEnabled] = useState(true);
  const [voiceCuesEnabled, setVoiceCuesEnabled] = useState(true);
  const [audioNotice, setAudioNotice] = useState('');
  const audioContextRef = useRef(null);

  useEffect(() => {
    let timer = null;
    if (breathingActive) {
      timer = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            setPhaseIndex((p) => {
              const nextPhase = (p + 1) % 4;
              if (nextPhase === 0) {
                setCompletedCycles((c) => c + 1);
              }
              return nextPhase;
            });
            return 4;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [breathingActive]);

  useEffect(() => {
    if (!breathingActive) return;
    if (soundCuesEnabled) playPhaseTone(audioContextRef.current, phaseIndex);
    if (voiceCuesEnabled && !speakPhase(breathingPhases[phaseIndex].voiceCue)) {
      setAudioNotice((current) => current || 'Spoken cues are not supported in this browser.');
    }
  }, [breathingActive, phaseIndex, soundCuesEnabled, voiceCuesEnabled]);

  useEffect(() => () => {
    window.speechSynthesis?.cancel();
    if (audioContextRef.current) audioContextRef.current.close();
  }, []);

  const startBreathing = async () => {
    const notices = [];
    if (soundCuesEnabled) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) {
        notices.push('Tone cues are not supported in this browser.');
      } else {
        try {
          if (!audioContextRef.current) audioContextRef.current = new AudioContext();
          if (audioContextRef.current.state === 'suspended') await audioContextRef.current.resume();
        } catch {
          notices.push('Tone cues could not start; visual guidance is still available.');
        }
      }
    }
    if (voiceCuesEnabled && (!window.speechSynthesis || !window.SpeechSynthesisUtterance)) {
      notices.push('Spoken cues are not supported in this browser.');
    }
    setAudioNotice(notices.join(' '));
    setBreathingActive(true);
  };

  const pauseBreathing = () => {
    setBreathingActive(false);
    window.speechSynthesis?.cancel();
  };

  const resetBreathing = () => {
    setBreathingActive(false);
    setPhaseIndex(0);
    setSecondsLeft(4);
    setCompletedCycles(0);
    window.speechSynthesis?.cancel();
  };

  // 5-4-3-2-1 Sensory Grounding Steps
  const [groundingChecks, setGroundingChecks] = useState({});
  const groundingSteps = [
    { id: 'step5', count: 5, icon: Eye, title: 'See', desc: 'Look around and notice 5 distinct objects or colors near you.' },
    { id: 'step4', count: 4, icon: Hand, title: 'Touch', desc: 'Physically feel 4 textures (e.g. fabric of your clothing, desk surface, cool breeze).' },
    { id: 'step3', count: 3, icon: Ear, title: 'Hear', desc: 'Listen carefully for 3 subtle sounds in your environment.' },
    { id: 'step2', count: 2, icon: Coffee, title: 'Smell', desc: 'Notice 2 distinct scents or take two intentional soothing breaths.' },
    { id: 'step1', count: 1, icon: Smile, title: 'Gratitude', desc: 'Acknowledge 1 thing you are thankful for right now.' },
  ];

  const toggleGrounding = (id) => {
    setGroundingChecks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Affirmations
  const affirmations = [
    "I am safe in this present moment, and my feelings are temporary waves.",
    "I do not have to figure out everything all at once; one breath is enough.",
    "My worth is not defined by my productivity or how difficult today felt.",
    "I choose to treat myself with the same kindness I would offer a dear friend.",
    "I have survived 100% of my hardest days so far, and I hold quiet resilience."
  ];
  const [affirmationIdx, setAffirmationIdx] = useState(0);

  const nextAffirmation = () => {
    setAffirmationIdx((prev) => (prev + 1) % affirmations.length);
  };

  return (
    <div className="page-container animate-fade-in max-w-5xl mx-auto space-y-10">
      {/* Page Title */}
      <div className="text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-50 dark:bg-brand-950/40 border border-brand-200 dark:border-brand-800 text-brand-600 dark:text-brand-400 text-sm font-medium mb-4">
          <Wind size={16} />
          Sensory Grounding & Nervous System Reset
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-text)] mb-3">
          The Calm Zone
        </h1>
        <p className="text-[var(--color-text-secondary)] text-base">
          Take a restorative pause. Engage in evidence-based box breathing and grounding techniques to regulate emotional tension.
        </p>
      </div>

      {/* Grid: Box Breathing and Daily Affirmation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {/* Interactive Box Breathing */}
        <Card className="flex flex-col items-center justify-between text-center p-8 relative overflow-hidden">
          <div className="mb-4">
            <h2 className="text-xl font-bold text-[var(--color-text)]">Box Breathing Visualizer</h2>
            <p className="text-xs text-[var(--color-text-secondary)] mt-1">4-4-4-4 Navy SEAL regulation technique</p>
          </div>

          {/* Visual Breathing Circle */}
          <div className="relative my-8 flex items-center justify-center w-64 h-64">
            {/* Outer ambient glow */}
            <div
              className={`absolute inset-0 rounded-full blur-2xl transition-all duration-1000 ${
                breathingActive ? breathingPhases[phaseIndex].scale : 'scale-100 bg-brand-500/10'
              }`}
            />
            {/* Animated Ring */}
            <div
              className={`w-52 h-52 rounded-full border-4 border-brand-500/40 flex flex-col items-center justify-center transition-all duration-1000 transform ${
                breathingActive ? breathingPhases[phaseIndex].scale : 'scale-100'
              }`}
            >
              <span className="text-4xl font-black gradient-text mb-1">
                {breathingActive ? secondsLeft : '4s'}
              </span>
              <span className="text-sm font-bold text-[var(--color-text)]">
                {breathingActive ? breathingPhases[phaseIndex].name : 'Ready'}
              </span>
              <span className="text-[11px] text-[var(--color-text-secondary)] px-4 mt-1">
                {breathingActive ? breathingPhases[phaseIndex].tip : 'Press Start to begin cycle'}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3">
            <Button
              onClick={breathingActive ? pauseBreathing : startBreathing}
              className="flex items-center gap-2 px-6 py-2.5"
            >
              {breathingActive ? (
                <>
                  <Pause size={18} /> Pause
                </>
              ) : (
                <>
                  <Play size={18} /> Start Breathing
                </>
              )}
            </Button>
            <Button variant="ghost" onClick={resetBreathing} className="flex items-center gap-1.5">
              <RotateCcw size={16} /> Reset
            </Button>
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-[var(--color-text-secondary)]">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={soundCuesEnabled}
                disabled={breathingActive}
                onChange={(event) => setSoundCuesEnabled(event.target.checked)}
                className="h-4 w-4 accent-brand-600"
              />
              Gentle phase tones
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={voiceCuesEnabled}
                disabled={breathingActive}
                onChange={(event) => setVoiceCuesEnabled(event.target.checked)}
                className="h-4 w-4 accent-brand-600"
              />
              Spoken phase names
            </label>
          </div>
          <p className="mt-3 max-w-md text-xs text-[var(--color-text-secondary)]">
            Each 4-second phase has its own tone; spoken cues say “inhale,” “hold,” “exhale,” and “rest” so you can keep your eyes closed.
            Breathe comfortably and pause if any hold feels uncomfortable.
          </p>
          {audioNotice && (
            <p role="status" className="mt-2 text-xs text-amber-600 dark:text-amber-400">
              {audioNotice}
            </p>
          )}

          {completedCycles > 0 && (
            <p className="text-xs text-brand-600 dark:text-brand-400 mt-4 font-semibold">
              ✨ Completed {completedCycles} full breath {completedCycles === 1 ? 'cycle' : 'cycles'}
            </p>
          )}
        </Card>

        {/* Daily Mindful Affirmation & Reflection */}
        <div className="flex flex-col gap-6">
          <Card className="p-8 flex flex-col justify-between flex-1 relative overflow-hidden">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-500 flex items-center gap-1.5">
                  <Sparkles size={14} /> Cognitive Reframe
                </span>
                <button
                  onClick={nextAffirmation}
                  className="text-xs font-semibold text-[var(--color-text-secondary)] hover:text-brand-500 flex items-center gap-1 transition-colors"
                >
                  <RotateCcw size={12} /> Next Affirmation
                </button>
              </div>

              <blockquote className="text-xl sm:text-2xl font-semibold text-[var(--color-text)] leading-snug my-6">
                &ldquo;{affirmations[affirmationIdx]}&rdquo;
              </blockquote>
            </div>

            <div className="p-4 rounded-2xl bg-brand-50/60 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800">
              <p className="text-xs text-brand-800 dark:text-brand-300 leading-relaxed">
                <strong>Mindful Prompt:</strong> Read this affirmation slowly twice. Place your hand over your heart and let your nervous system register this comfort.
              </p>
            </div>
          </Card>

          {/* Quick Helpline Support */}
          <HelplineCard />
        </div>
      </div>

      <section className="space-y-6" aria-labelledby="calm-activities-heading">
        <div>
          <h2 id="calm-activities-heading" className="text-2xl font-bold text-[var(--color-text)]">Choose a calming activity</h2>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">Pick what feels supportive right now; you can stop or switch at any time.</p>
        </div>
        <AmbientSoundPlayer />
        <GuidedMeditation />
        <MindfulnessGames />
      </section>

      {/* 5-4-3-2-1 Sensory Grounding Section */}
      <Card className="p-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-[var(--color-text)] mb-2 flex items-center gap-2">
            <HeartHandshake className="text-brand-500" size={24} />
            5-4-3-2-1 Somatic Grounding Checklist
          </h2>
          <p className="text-sm text-[var(--color-text-secondary)]">
            When overwhelming anxiety spikes, sensory grounding pulls mental focus away from distressing internal loops back into physical safety.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {groundingSteps.map((step) => {
            const isChecked = !!groundingChecks[step.id];
            const StepIcon = step.icon;
            return (
              <div
                key={step.id}
                onClick={() => toggleGrounding(step.id)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isChecked
                    ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800'
                    : 'bg-white/60 dark:bg-gray-800/40 border-[var(--color-border)] hover:border-brand-400'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl gradient-bg-subtle flex items-center justify-center text-brand-500">
                      <StepIcon size={20} />
                    </div>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        isChecked
                          ? 'bg-emerald-200 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200'
                          : 'bg-gray-200 dark:bg-gray-700 text-[var(--color-text-secondary)]'
                      }`}
                    >
                      Step {step.count}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-[var(--color-text)] mb-1">
                    {step.count} Things You {step.title}
                  </h3>
                  <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                    {step.desc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--color-border)] flex items-center gap-2 text-xs font-semibold">
                  <CheckCircle2
                    size={16}
                    className={isChecked ? 'text-emerald-500' : 'text-gray-400'}
                  />
                  <span className={isChecked ? 'text-emerald-700 dark:text-emerald-400' : 'text-[var(--color-text-secondary)]'}>
                    {isChecked ? 'Completed' : 'Tap when completed'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
