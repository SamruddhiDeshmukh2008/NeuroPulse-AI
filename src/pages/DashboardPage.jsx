import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Calendar,
  TrendingUp,
  Bell,
  ArrowRight,
  Moon,
  Footprints,
  Smartphone,
  Wind,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { Card } from '../components/Card';
import { RiskBadge } from '../components/RiskBadge';
import { SkeletonCard } from '../components/Skeleton';
import { getApiErrorMessage, averageOf } from '../utils/formatters';

const quickLinks = [
  { to: '/analyze', label: 'Analyse Text', icon: FileText, color: 'from-brand-500 to-purple-500' },
  { to: '/calm', label: 'The Calm Zone', icon: Wind, color: 'from-cyan-500 to-blue-500' },
  { to: '/log', label: 'Log Today', icon: Calendar, color: 'from-emerald-500 to-teal-500' },
  { to: '/trends', label: 'View Trends', icon: TrendingUp, color: 'from-amber-500 to-orange-500' },
  { to: '/growth', label: 'Tasks & Plan', icon: Sparkles, color: 'from-fuchsia-500 to-pink-500' },
  { to: '/alerts', label: 'Alerts', icon: Bell, color: 'from-rose-500 to-pink-500' },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [latestAnalysis, setLatestAnalysis] = useState(null);
  const [taskSummary, setTaskSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [logsRes, alertsRes, analysisRes, tasksRes] = await Promise.all([
          api.getLogs(),
          api.getAlerts(),
          api.getLatestAnalysis(),
          api.getDailyTasks()
        ]);
        setLogs(logsRes.data);
        setAlerts(alertsRes.data);
        setLatestAnalysis(analysisRes.data.analysis);
        setTaskSummary(tasksRes.data);
      } catch (err) {
        console.error('Dashboard fetch error:', getApiErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const recentLogs = logs.slice(-7);
  const avgSleep = averageOf(recentLogs, 'sleep_hours');
  const activeAlerts = alerts.filter((a) => a.status === 'active');

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) {
    return (
      <div className="page-container animate-fade-in">
        <div className="skeleton h-10 w-64 mb-2 rounded-lg" />
        <div className="skeleton h-5 w-48 mb-8 rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  return (
    <div className="page-container animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="section-title">
          {greeting()}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="section-subtitle">Here&apos;s your wellness overview</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {/* Latest Risk */}
        <Card hover>
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm font-medium text-[var(--color-text-secondary)]">Latest Screening</p>
              <p className="text-xs text-[var(--color-text-secondary)] mt-1">From your last analysis</p>
            </div>
            <FileText size={20} className="text-brand-500" />
          </div>
          {latestAnalysis ? (
            <>
              <RiskBadge level={latestAnalysis.risk_level} />
              <p className="text-xs text-[var(--color-text-secondary)] mt-2">
                {latestAnalysis.label} · {latestAnalysis.date}
              </p>
            </>
          ) : (
            <p className="text-sm text-[var(--color-text-secondary)]">No screening completed yet.</p>
          )}
          <Link
            to="/analyze"
            className="mt-4 text-sm text-brand-500 hover:text-brand-600 font-medium flex items-center gap-1 transition-colors"
          >
            Run new analysis <ArrowRight size={14} />
          </Link>
        </Card>

        <Card hover>
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm font-medium text-[var(--color-text-secondary)]">Daily Rewards</p>
              <p className="text-xs text-[var(--color-text-secondary)] mt-1">Points earned today</p>
            </div>
            <Sparkles size={20} className="text-amber-500" />
          </div>
          <p className="text-3xl font-bold text-[var(--color-text)]">{taskSummary?.pointsToday ?? 0}</p>
          <p className="text-xs text-[var(--color-text-secondary)] mt-1">
            {taskSummary?.streakDays ?? 0} day consistency streak
          </p>
          <Link to="/growth" className="mt-4 text-sm text-brand-500 hover:text-brand-600 font-medium flex items-center gap-1">
            View your plan <ArrowRight size={14} />
          </Link>
        </Card>

        {/* Average Sleep */}
        <Card hover>
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm font-medium text-[var(--color-text-secondary)]">Avg Sleep (7 days)</p>
              <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                {recentLogs.some((log) => log.isSample) ? 'Synthetic sample data' : 'Hours per night'}
              </p>
            </div>
            <Moon size={20} className="text-indigo-500" />
          </div>
          <p className="text-3xl font-bold text-[var(--color-text)]">
            {recentLogs.length ? avgSleep : '—'} <span className="text-base font-normal text-[var(--color-text-secondary)]">{recentLogs.length ? 'hrs' : 'no logs yet'}</span>
          </p>
          <div className="flex items-center gap-3 mt-3 text-xs text-[var(--color-text-secondary)]">
            <span className="flex items-center gap-1"><Footprints size={12} /> {recentLogs.length ? `${averageOf(recentLogs, 'steps')} steps avg` : 'Steps —'}</span>
            <span className="flex items-center gap-1"><Smartphone size={12} /> {recentLogs.length ? `${averageOf(recentLogs, 'screen_time_hours')}h screen` : 'Screen —'}</span>
          </div>
        </Card>

        {/* Active Alerts */}
        <Card hover>
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm font-medium text-[var(--color-text-secondary)]">Active Alerts</p>
              <p className="text-xs text-[var(--color-text-secondary)] mt-1">Requiring attention</p>
            </div>
            <Bell size={20} className="text-amber-500" />
          </div>
          <p className="text-3xl font-bold text-[var(--color-text)]">{activeAlerts.length}</p>
          {activeAlerts.length > 0 && (
            <Link
              to="/alerts"
              className="mt-4 text-sm text-amber-500 hover:text-amber-600 font-medium flex items-center gap-1 transition-colors"
            >
              View alerts <ArrowRight size={14} />
            </Link>
          )}
        </Card>
      </div>

      {/* Quick Links */}
      <div>
        <h2 className="text-lg font-bold text-[var(--color-text)] mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickLinks.map((link) => (
            <Link key={link.to} to={link.to}>
              <Card hover className="text-center py-6 group">
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${link.color} flex items-center justify-center mx-auto mb-3 shadow-lg group-hover:scale-110 transition-transform duration-300`}
                >
                  <link.icon size={22} className="text-white" />
                </div>
                <p className="font-semibold text-sm text-[var(--color-text)]">{link.label}</p>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
