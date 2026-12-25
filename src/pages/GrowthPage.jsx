import { useEffect, useState } from 'react';
import { Award, CalendarDays, CheckCircle2, Clock3, Flame, Loader2, Save, Sparkles, Target, Trophy } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { getApiErrorMessage } from '../utils/formatters';

const categories = [
  'Student',
  'Working Professional',
  'Entrepreneur',
  'Homemaker',
  'Currently Not Working',
  'Retired',
  'Other'
];

export default function GrowthPage() {
  const [tasks, setTasks] = useState(null);
  const [report, setReport] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [completingTask, setCompletingTask] = useState('');

  const loadData = async () => {
    const [tasksResponse, reportResponse, profileResponse] = await Promise.all([
      api.getDailyTasks(),
      api.getWeeklyReport(),
      api.getWellnessProfile()
    ]);
    setTasks(tasksResponse.data);
    setReport(reportResponse.data);
    setProfile(profileResponse.data);
  };

  useEffect(() => {
    loadData()
      .catch((error) => toast.error(getApiErrorMessage(error)))
      .finally(() => setLoading(false));
  }, []);

  const completeTask = async (taskId) => {
    setCompletingTask(taskId);
    try {
      await api.completeDailyTask(taskId);
      await loadData();
      toast.success('Task completed. Your reward points have been added!');
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setCompletingTask('');
    }
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    try {
      const response = await api.updateWellnessProfile(profile);
      setProfile(response.data);
      toast.success('Your routine preferences have been saved.');
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setSavingProfile(false);
    }
  };

  const updateProfile = (event) => {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="skeleton h-10 w-64 mb-2" />
        <div className="skeleton h-5 w-80 mb-8" />
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="skeleton h-72" />
          <div className="skeleton h-72" />
        </div>
      </div>
    );
  }

  if (!tasks || !report || !profile) {
    return (
      <div className="page-container">
        <Card className="text-center p-8">
          <p className="font-semibold text-[var(--color-text)]">Your wellness plan could not be loaded.</p>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">Please refresh the page to try again.</p>
        </Card>
      </div>
    );
  }

  const maxTasks = Math.max(1, ...report.days.map((day) => day.tasksCompleted));

  return (
    <div className="page-container animate-fade-in space-y-8">
      <header className="max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold mb-3">
          <Sparkles size={14} /> Your progress, shaped around your routine
        </div>
        <h1 className="section-title">Daily Growth &amp; Planner</h1>
        <p className="section-subtitle">
          Small, repeatable actions matter. Your points, weekly report, and routine update from your saved activity.
        </p>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4" aria-label="Your progress summary">
        {[
          { label: 'Points today', value: tasks.pointsToday, icon: Award, color: 'text-amber-500' },
          { label: 'All-time points', value: tasks.lifetimePoints, icon: Sparkles, color: 'text-violet-500' },
          { label: 'Current streak', value: `${tasks.streakDays} days`, icon: Flame, color: 'text-rose-500' }
        ].map((item) => (
          <Card key={item.label} className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[var(--color-bg)] flex items-center justify-center">
              <item.icon size={22} className={item.color} />
            </div>
            <div>
              <p className="text-xs text-[var(--color-text-secondary)]">{item.label}</p>
              <p className="text-2xl font-bold text-[var(--color-text)]">{item.value}</p>
            </div>
          </Card>
        ))}
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <Card className="xl:col-span-3">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <h2 className="text-lg font-bold text-[var(--color-text)] flex items-center gap-2">
                <CheckCircle2 size={19} className="text-emerald-500" /> Today&apos;s small steps
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                {profile.category} · {tasks.date}
              </p>
            </div>
            <span className="px-3 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 text-xs font-bold">
              {tasks.pointsToday} points today
            </span>
          </div>
          <div className="space-y-3">
            {tasks.tasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)]/60">
                <div>
                  <h3 className="font-semibold text-sm text-[var(--color-text)]">{task.title}</h3>
                  <p className="text-xs text-[var(--color-text-secondary)] mt-1">{task.description}</p>
                  <span className="inline-flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400 font-semibold mt-2">
                    <Sparkles size={12} /> +{task.points} points
                  </span>
                </div>
                <Button
                  onClick={() => completeTask(task.id)}
                  disabled={task.completed || completingTask === task.id}
                  variant={task.completed ? 'secondary' : 'primary'}
                  className="flex-shrink-0 flex items-center gap-2 px-3 py-2 text-xs"
                >
                  {completingTask === task.id ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle2 size={15} />}
                  {task.completed ? 'Done' : 'Complete'}
                </Button>
              </div>
            ))}
          </div>
        </Card>

        <Card className="xl:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <Trophy size={19} className="text-amber-500" />
            <h2 className="text-lg font-bold text-[var(--color-text)]">This week&apos;s leaderboard</h2>
          </div>
          {tasks.leaderboard.length ? (
            <ol className="space-y-2">
              {tasks.leaderboard.map((entry) => (
                <li key={entry.rank} className={`flex items-center justify-between p-3 rounded-xl ${entry.isCurrentUser ? 'bg-brand-50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800' : 'bg-[var(--color-bg)]'}`}>
                  <span className="flex items-center gap-3 text-sm text-[var(--color-text)]">
                    <span className="w-7 h-7 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center text-xs font-bold">{entry.rank}</span>
                    <span className="font-semibold">{entry.name}</span>
                  </span>
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400">{entry.points} pts</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-[var(--color-text-secondary)] p-4 rounded-xl bg-[var(--color-bg)]">
              No points have been earned this week yet. Complete a daily task to join the board.
            </p>
          )}
          <p className="text-[11px] text-[var(--color-text-secondary)] mt-4">Other participants are shown with anonymized names.</p>
        </Card>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <Card className="xl:col-span-3">
          <div className="flex items-center gap-2 mb-1">
            <CalendarDays size={19} className="text-brand-500" />
            <h2 className="text-lg font-bold text-[var(--color-text)]">Weekly progress</h2>
          </div>
          <p className="text-xs text-[var(--color-text-secondary)] mb-5">
            {report.loggedDays} logged days · {report.completedTasks} completed tasks · {report.points} points
          </p>
          <div className="h-48 flex items-end justify-around gap-2 border-b border-[var(--color-border)] pb-2" aria-label="Daily completed tasks this week">
            {report.days.map((day) => (
              <div key={day.date} className="h-full flex-1 flex flex-col items-center justify-end gap-2 group" title={`${day.label}: ${day.tasksCompleted} completed tasks, ${day.points} points`}>
                <span className="text-[10px] font-semibold text-[var(--color-text-secondary)]">{day.tasksCompleted || ''}</span>
                <div className="w-full max-w-10 rounded-t-lg bg-gradient-to-t from-brand-600 to-emerald-400 transition-all duration-500" style={{ height: `${day.tasksCompleted ? Math.max(12, day.tasksCompleted / maxTasks * 100) : 3}%` }} />
                <span className="text-[10px] text-[var(--color-text-secondary)]">{day.label}</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2 mt-4 text-center">
            {[
              ['Sleep', 'sleep_hours', report.averages.sleep_hours === null ? '—' : `${report.averages.sleep_hours}h`],
              ['Steps', 'steps', report.averages.steps === null ? '—' : Math.round(report.averages.steps).toLocaleString()],
              ['Screen time', 'screen_time_hours', report.averages.screen_time_hours === null ? '—' : `${report.averages.screen_time_hours}h`]
            ].map(([label, key, value]) => {
              const previous = report.previousAverages[key];
              const current = report.averages[key];
              const difference = current !== null && previous !== null
                ? `${current - previous > 0 ? '+' : ''}${Math.round((current - previous) * 10) / 10} vs last week`
                : 'No prior-week comparison yet';
              return (
              <div key={label} className="p-3 rounded-xl bg-[var(--color-bg)]">
                <p className="text-[10px] text-[var(--color-text-secondary)]">{label} average</p>
                <p className="text-sm font-bold text-[var(--color-text)] mt-1">{value}</p>
                <p className="text-[10px] text-[var(--color-text-secondary)] mt-1">{difference}</p>
              </div>
              );
            })}
          </div>
        </Card>

        <Card className="xl:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <Target size={19} className="text-emerald-500" />
            <h2 className="text-lg font-bold text-[var(--color-text)]">Suggestions for your week</h2>
          </div>
          <ul className="space-y-3">
            {report.suggestions.map((suggestion, index) => (
              <li key={`${index}-${suggestion}`} className="flex items-start gap-2.5 text-sm text-[var(--color-text-secondary)]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                {suggestion}
              </li>
            ))}
          </ul>
          {report.goal && (
            <div className="mt-5 p-3 rounded-xl bg-brand-50 dark:bg-brand-950/30 border border-brand-100 dark:border-brand-900">
              <p className="text-[10px] uppercase tracking-wide text-brand-600 dark:text-brand-400 font-bold">Your personal goal</p>
              <p className="text-sm text-[var(--color-text)] mt-1">{report.goal}</p>
            </div>
          )}
        </Card>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center gap-2 mb-5">
            <Clock3 size={19} className="text-cyan-500" />
            <h2 className="text-lg font-bold text-[var(--color-text)]">Personalized daily routine</h2>
          </div>
          <ol className="space-y-4">
            {profile.dailyPlan.map((item, index) => (
              <li key={`${item.time}-${item.title}`} className="flex gap-3">
                <span className="min-w-[3.5rem] text-xs font-bold text-brand-600 dark:text-brand-400 pt-0.5">{item.time}</span>
                <div className="border-l-2 border-brand-200 dark:border-brand-800 pl-3 pb-1">
                  <h3 className="text-sm font-semibold text-[var(--color-text)]">{item.title}</h3>
                  <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">{item.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-[var(--color-text)] mb-1">Tune your plan</h2>
          <p className="text-xs text-[var(--color-text-secondary)] mb-5">Your routine uses your category, waking hours, and personal goal.</p>
          <form onSubmit={saveProfile} className="space-y-4">
            <div>
              <label htmlFor="planner-category" className="block text-sm font-medium text-[var(--color-text)] mb-1.5">Category</label>
              <select id="planner-category" name="category" value={profile.category} onChange={updateProfile} className="input-base">
                {categories.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="planner-wake" className="block text-sm font-medium text-[var(--color-text)] mb-1.5">Wake time</label>
                <input id="planner-wake" name="wakeTime" type="time" value={profile.wakeTime} onChange={updateProfile} className="input-base" required />
              </div>
              <div>
                <label htmlFor="planner-sleep" className="block text-sm font-medium text-[var(--color-text)] mb-1.5">Bedtime</label>
                <input id="planner-sleep" name="sleepTime" type="time" value={profile.sleepTime} onChange={updateProfile} className="input-base" required />
              </div>
            </div>
            <div>
              <label htmlFor="planner-goal" className="block text-sm font-medium text-[var(--color-text)] mb-1.5">Personal goal</label>
              <input id="planner-goal" name="personalGoal" maxLength={200} value={profile.personalGoal} onChange={updateProfile} placeholder="e.g. Make time for a short walk" className="input-base" />
              <p className="text-[11px] text-[var(--color-text-secondary)] mt-1">{profile.personalGoal.length}/200 characters</p>
            </div>
            <Button type="submit" disabled={savingProfile} className="flex items-center gap-2">
              {savingProfile ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              Save preferences
            </Button>
          </form>
        </Card>
      </section>
    </div>
  );
}
