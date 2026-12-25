import { useState, useEffect } from 'react';
import { Shield, Users, FileText, BarChart3, Calendar, TrendingUp, Database, Loader2 } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import toast from 'react-hot-toast';
import api from '../api';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { SkeletonCard, SkeletonChart } from '../components/Skeleton';
import { useTheme } from '../context/ThemeContext';
import { getApiErrorMessage } from '../utils/formatters';

const riskColors = {
  Low: '#22c55e',
  Medium: '#f59e0b',
  High: '#ef4444',
};

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [seedFormOpen, setSeedFormOpen] = useState(false);
  const [seedConfirmed, setSeedConfirmed] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const { dark } = useTheme();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.getAdminStats();
        setStats(res.data);
      } catch (err) {
        console.error('Admin stats error:', getApiErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const handleSeedSampleData = async (event) => {
    event.preventDefault();
    if (!seedConfirmed || seeding) return;

    setSeeding(true);
    try {
      const response = await api.seedAdminSampleData();
      toast.success(response.data.message);
      setSeedFormOpen(false);
      setSeedConfirmed(false);
      try {
        const statsResponse = await api.getAdminStats();
        setStats(statsResponse.data);
      } catch (error) {
        toast.error(`Sample data was added, but stats could not be refreshed: ${getApiErrorMessage(error)}`);
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setSeeding(false);
    }
  };

  const textColor = dark ? '#94a3b8' : '#64748b';
  const gridColor = dark ? '#2d2a3e' : '#e2e8f0';

  if (loading) {
    return (
      <div className="page-container animate-fade-in">
        <div className="skeleton h-10 w-48 mb-2 rounded-lg" />
        <div className="skeleton h-5 w-64 mb-8 rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
        <SkeletonChart />
      </div>
    );
  }

  if (!stats) return null;

  const riskData = Object.entries(stats.risk_distribution).map(([name, value]) => ({
    name,
    value,
    color: riskColors[name],
  }));

  const statCards = [
    { label: 'Total Users', value: stats.total_users.toLocaleString(), icon: Users, color: 'from-brand-500 to-purple-500' },
    { label: 'Total Analyses', value: stats.total_analyses.toLocaleString(), icon: FileText, color: 'from-emerald-500 to-teal-500' },
    { label: 'Avg Daily Logs', value: stats.avg_daily_logs.toLocaleString(), icon: Calendar, color: 'from-amber-500 to-orange-500' },
    { label: 'High Risk Cases', value: stats.risk_distribution.High.toLocaleString(), icon: Shield, color: 'from-rose-500 to-pink-500' },
  ];

  return (
    <div className="page-container animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-purple-600 flex items-center justify-center">
            <Shield size={20} className="text-white" />
          </div>
          <h1 className="section-title mb-0">Admin Dashboard</h1>
        </div>
        <p className="section-subtitle ml-[52px]">
          Anonymised aggregate statistics
        </p>
      </div>

      <Card className="mb-8 border border-brand-500/20">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-brand-500/10 text-brand-500 flex items-center justify-center">
              <Database size={20} />
            </div>
            <div>
              <h2 className="font-bold text-[var(--color-text)]">Seed this admin account</h2>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                Add 7 synthetic wellness logs, 3 sample screenings, and today&apos;s sample task rewards.
                This is limited to your signed-in admin account and won&apos;t overwrite existing records.
              </p>
            </div>
          </div>
          {!seedFormOpen && (
            <Button type="button" className="shrink-0" onClick={() => setSeedFormOpen(true)}>
              Prepare sample data
            </Button>
          )}
        </div>

        {seedFormOpen && (
          <form onSubmit={handleSeedSampleData} className="mt-5 border-t border-[var(--color-border)] pt-5">
            <p className="mb-4 text-sm text-[var(--color-text-secondary)]">
              These entries are labeled as synthetic sample data. Seeding is available only when this admin account has no existing logs, screenings, or task completions.
            </p>
            <label className="mb-5 flex items-start gap-3 text-sm text-[var(--color-text)]">
              <input
                type="checkbox"
                checked={seedConfirmed}
                onChange={(event) => setSeedConfirmed(event.target.checked)}
                className="mt-1 h-4 w-4 accent-brand-600"
              />
              <span>I understand this will add fictional sample records to the current admin account.</span>
            </label>
            <div className="flex flex-wrap gap-3">
              <Button
                type="submit"
                disabled={!seedConfirmed || seeding}
                className="inline-flex items-center gap-2"
              >
                {seeding ? <Loader2 size={16} className="animate-spin" /> : <Database size={16} />}
                {seeding ? 'Adding sample data…' : 'Add sample data'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={seeding}
                onClick={() => {
                  setSeedFormOpen(false);
                  setSeedConfirmed(false);
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
      </Card>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => (
          <Card key={stat.label} hover>
            <div className="flex items-start justify-between mb-3">
              <p className="text-sm font-medium text-[var(--color-text-secondary)]">{stat.label}</p>
              <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                <stat.icon size={16} className="text-white" />
              </div>
            </div>
            <p className="text-3xl font-bold text-[var(--color-text)]">{stat.value}</p>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Distribution */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 size={18} className="text-brand-500" />
            <h2 className="font-bold text-[var(--color-text)]">Risk Distribution</h2>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskData}>
                <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: textColor, fontSize: 12 }}
                  tickLine={false}
                  axisLine={{ stroke: gridColor }}
                />
                <YAxis
                  tick={{ fill: textColor, fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  width={50}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: dark ? '#1a1726' : '#ffffff',
                    borderColor: dark ? '#2d2a3e' : '#e2e8f0',
                    borderRadius: '12px',
                  }}
                  labelStyle={{ color: dark ? '#f1f5f9' : '#0f172a', fontWeight: 600 }}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={60}>
                  {riskData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Weekly Analyses */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={18} className="text-brand-500" />
            <h2 className="font-bold text-[var(--color-text)]">Daily Analyses · Last 7 Days</h2>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.weekly_analyses}>
                <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="week"
                  tick={{ fill: textColor, fontSize: 12 }}
                  tickLine={false}
                  axisLine={{ stroke: gridColor }}
                />
                <YAxis
                  tick={{ fill: textColor, fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  width={50}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: dark ? '#1a1726' : '#ffffff',
                    borderColor: dark ? '#2d2a3e' : '#e2e8f0',
                    borderRadius: '12px',
                  }}
                  labelStyle={{ color: dark ? '#f1f5f9' : '#0f172a', fontWeight: 600 }}
                />
                <Bar dataKey="count" fill="#818cf8" radius={[8, 8, 0, 0]} barSize={60} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
