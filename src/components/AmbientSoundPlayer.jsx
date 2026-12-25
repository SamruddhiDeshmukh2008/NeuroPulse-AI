import { useEffect, useRef, useState } from 'react';
import { Music2, Pause, Play, Volume2 } from 'lucide-react';
import { Card } from './Card';

const soundOptions = [
  { id: 'piano', label: 'Soft piano' },
  { id: 'rain', label: 'Gentle rainfall' },
  { id: 'birds', label: 'Birdsong' }
];

export function AmbientSoundPlayer() {
  const [sound, setSound] = useState('rain');
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState('');
  const audioRef = useRef(null);

  const stopSound = () => {
    const audio = audioRef.current;
    if (!audio) return;
    window.clearInterval(audio.interval);
    audio.sources.forEach((source) => {
      try {
        source.stop();
      } catch {
        // Sources may have ended naturally.
      }
    });
    audio.context.close().catch((closeError) => {
      console.warn('Could not close ambient audio context:', closeError);
    });
    audioRef.current = null;
    setPlaying(false);
  };

  useEffect(() => () => {
    const audio = audioRef.current;
    if (!audio) return;
    window.clearInterval(audio.interval);
    audio.context.close().catch((closeError) => {
      console.warn('Could not close ambient audio context:', closeError);
    });
  }, []);

  const playSound = async () => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
      setError('Ambient audio is not supported in this browser.');
      return;
    }

    try {
      const context = new AudioContext();
      await context.resume();
      const sources = [];
      let interval;

      if (sound === 'rain') {
        const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
        const channel = buffer.getChannelData(0);
        for (let index = 0; index < channel.length; index += 1) {
          channel[index] = (Math.random() * 2 - 1) * 0.3;
        }
        const noise = context.createBufferSource();
        const filter = context.createBiquadFilter();
        const volume = context.createGain();
        noise.buffer = buffer;
        noise.loop = true;
        filter.type = 'lowpass';
        filter.frequency.value = 1100;
        volume.gain.value = 0.11;
        noise.connect(filter);
        filter.connect(volume);
        volume.connect(context.destination);
        noise.start();
        sources.push(noise);
      } else {
        const playTone = (frequency, duration, waveform, volume) => {
          const oscillator = context.createOscillator();
          const gain = context.createGain();
          const now = context.currentTime;
          oscillator.type = waveform;
          oscillator.frequency.setValueAtTime(frequency, now);
          if (sound === 'birds') {
            oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.35, now + duration * 0.45);
            oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.9, now + duration);
          }
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(volume, now + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
          oscillator.connect(gain);
          gain.connect(context.destination);
          oscillator.start(now);
          oscillator.stop(now + duration + 0.05);
          sources.push(oscillator);
          oscillator.onended = () => {
            oscillator.disconnect();
            gain.disconnect();
          };
        };

        if (sound === 'birds') {
          const chirp = () => playTone(1500 + Math.random() * 900, 0.3, 'sine', 0.035);
          chirp();
          interval = window.setInterval(chirp, 1700 + Math.random() * 900);
        } else {
          const notes = [261.63, 293.66, 349.23, 392, 440, 523.25];
          const playNote = () => {
            const note = notes[Math.floor(Math.random() * notes.length)];
            playTone(note, 1.7, 'sine', 0.035);
            playTone(note * 2, 1.2, 'sine', 0.009);
          };
          playNote();
          interval = window.setInterval(playNote, 1900);
        }
      }

      audioRef.current = { context, sources, interval };
      setError('');
      setPlaying(true);
    } catch (audioError) {
      console.error('Could not start ambient audio:', audioError);
      setError('Could not start audio. Check your browser audio permissions and try again.');
    }
  };

  const toggleSound = () => {
    if (playing) {
      stopSound();
      return;
    }
    playSound();
  };

  const changeSound = (event) => {
    if (playing) stopSound();
    setSound(event.target.value);
  };

  return (
    <Card className="p-6">
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-cyan-100 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300 flex items-center justify-center">
          <Music2 size={20} />
        </div>
        <div>
          <h2 className="font-bold text-[var(--color-text)]">Ambient sounds</h2>
          <p className="text-xs text-[var(--color-text-secondary)]">Locally generated audio; no external stream or tracking.</p>
        </div>
      </div>
      <div className="flex flex-col sm:flex-row gap-3">
        <label className="sr-only" htmlFor="ambient-sound">Choose an ambient sound</label>
        <select id="ambient-sound" value={sound} onChange={changeSound} className="input-base flex-1">
          {soundOptions.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
        </select>
        <button type="button" onClick={toggleSound} className="btn-secondary inline-flex items-center justify-center gap-2">
          {playing ? <Pause size={17} /> : <Play size={17} />}
          {playing ? 'Pause sound' : 'Play sound'}
          <Volume2 size={17} className="text-brand-500" />
        </button>
      </div>
      {error && <p className="text-sm text-red-500 mt-3" role="status">{error}</p>}
      {playing && <p className="text-xs text-brand-600 dark:text-brand-400 mt-3" aria-live="polite">Playing {soundOptions.find((option) => option.id === sound)?.label.toLowerCase()}.</p>}
    </Card>
  );
}
