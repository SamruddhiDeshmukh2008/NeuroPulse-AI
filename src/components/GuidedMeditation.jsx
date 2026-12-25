import { useEffect, useMemo, useState } from 'react';
import { Brain, Pause, Play, RotateCcw } from 'lucide-react';
import { Card } from './Card';

const meditationModes = {
  relaxation: {
    label: 'Relaxation',
    steps: [
      'Settle into a comfortable position and let your shoulders soften.',
      'Notice where your body is supported by the chair or floor.',
      'With each exhale, allow one small area of tension to release.',
      'Let your breathing return to its natural rhythm before you finish.'
    ]
  },
  mindfulness: {
    label: 'Mindfulness',
    steps: [
      'Bring your attention gently to the feeling of your breath.',
      'Notice a sound, a sensation, or a thought without needing to change it.',
      'When your attention wanders, kindly guide it back to this moment.',
      'Take in one final breath and notice how you feel right now.'
    ]
  },
  stress: {
    label: 'Stress relief',
    steps: [
      'Pause and feel both feet resting on the ground.',
      'Breathe in comfortably, then let the exhale become a little slower.',
      'Name one thing you can set down for just these few minutes.',
      'Choose one small, kind next step for when you are ready.'
    ]
  }
};

export function GuidedMeditation() {
  const [mode, setMode] = useState('relaxation');
  const [duration, setDuration] = useState(3);
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [active, setActive] = useState(false);
  const [completed, setCompleted] = useState(false);
  const totalSeconds = duration * 60;

  useEffect(() => {
    if (!active) return undefined;
    const timer = window.setInterval(() => {
      setSecondsLeft((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [active]);

  useEffect(() => {
    if (active && secondsLeft === 0) {
      setActive(false);
      setCompleted(true);
    }
  }, [active, secondsLeft]);

  const currentStep = useMemo(() => {
    const elapsed = totalSeconds - secondsLeft;
    const index = Math.min(3, Math.floor((elapsed / totalSeconds) * 4));
    return meditationModes[mode].steps[index];
  }, [mode, secondsLeft, totalSeconds]);

  const reset = () => {
    setActive(false);
    setSecondsLeft(totalSeconds);
    setCompleted(false);
  };

  const selectMode = (nextMode) => {
    setMode(nextMode);
    reset();
  };

  const selectDuration = (event) => {
    const minutes = Number(event.target.value);
    setDuration(minutes);
    setSecondsLeft(minutes * 60);
    setActive(false);
    setCompleted(false);
  };

  const toggleSession = () => {
    if (active) {
      setActive(false);
      return;
    }
    if (secondsLeft === 0) {
      setSecondsLeft(totalSeconds);
      setCompleted(false);
    }
    setActive(true);
  };

  const displayTime = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`;

  return (
    <Card className="p-6">
      <div className="flex items-start gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 flex items-center justify-center">
          <Brain size={20} />
        </div>
        <div>
          <h2 className="font-bold text-[var(--color-text)]">Guided meditation</h2>
          <p className="text-xs text-[var(--color-text-secondary)]">A gentle, self-paced prompt sequence. Stop whenever you need.</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="Meditation focus">
        {Object.entries(meditationModes).map(([id, item]) => (
          <button key={id} type="button" onClick={() => selectMode(id)} aria-pressed={mode === id} className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors ${mode === id ? 'bg-violet-600 text-white' : 'bg-[var(--color-bg)] text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'}`}>
            {item.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-violet-50 to-cyan-50 dark:from-violet-950/30 dark:to-cyan-950/20 border border-violet-100 dark:border-violet-900/50 p-5 text-center">
        <p className="text-4xl font-semibold tabular-nums text-[var(--color-text)]" aria-live="polite">{displayTime}</p>
        <p className="min-h-12 flex items-center justify-center text-sm text-[var(--color-text-secondary)] mt-3">{completed ? 'Session complete. Take a moment before returning to your day.' : currentStep}</p>
        <div className="flex justify-center gap-2 mt-4">
          <label className="sr-only" htmlFor="meditation-duration">Session length</label>
          <select id="meditation-duration" value={duration} onChange={selectDuration} className="input-base w-auto py-2">
            {[2, 3, 5, 8].map((minutes) => <option key={minutes} value={minutes}>{minutes} minutes</option>)}
          </select>
          <button type="button" onClick={toggleSession} className="btn-primary inline-flex items-center gap-2">
            {active ? <Pause size={17} /> : <Play size={17} />}
            {active ? 'Pause' : completed ? 'Begin again' : secondsLeft === totalSeconds ? 'Begin' : 'Continue'}
          </button>
          <button type="button" onClick={reset} className="btn-secondary inline-flex items-center gap-2" aria-label="Reset meditation">
            <RotateCcw size={16} /> Reset
          </button>
        </div>
      </div>
    </Card>
  );
}
