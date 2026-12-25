import { useState, useEffect } from 'react';
import { Shield, Users, FileText, BarChart3, Calendar, TrendingUp } from 'lucide-react';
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
import api from '../api';
import { Card } from '../components/Card';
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
