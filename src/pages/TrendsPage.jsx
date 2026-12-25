import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, Moon, Footprints, Smartphone, Sparkles, Brain, Lightbulb } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import api from '../api';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { SkeletonChart } from '../components/Skeleton';
import { useTheme } from '../context/ThemeContext';
import { formatShortDate, getApiErrorMessage } from '../utils/formatters';

const charts = [
  {
    key: 'sleep_hours',
    label: 'Sleep (hours)',
    icon: Moon,
    color: '#818cf8',
    gradientId: 'sleepGrad',
    yDomain: [0, 12],
  },
  {
    key: 'steps',
    label: 'Steps',
    icon: Footprints,
    color: '#34d399',
    gradientId: 'stepsGrad',
    yDomain: [0, 'auto'],
  },
  {
    key: 'screen_time_hours',
    label: 'Screen Time (hours)',
    icon: Smartphone,
    color: '#fb923c',
    gradientId: 'screenGrad',
    yDomain: [0, 12],
  },
];

export default function TrendsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [aiInsights, setAiInsights] = useState(null);
  const { dark } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [logsRes, insightsRes] = await Promise.allSettled([
          api.getLogs(),
          api.getWellnessInsights(),
        ]);

        if (logsRes.status === 'fulfilled') {
          const sorted = logsRes.value.data.sort((a, b) => new Date(a.date) - new Date(b.date));
          setLogs(sorted);
        }
        if (insightsRes.status === 'fulfilled') {
          setAiInsights(insightsRes.value.data);
        }
      } catch (err) {
        console.error('Trends fetch error:', getApiErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const chartData = logs.map((log) => ({
    ...log,
    dateLabel: formatShortDate(log.date),
  }));

  const textColor = dark ? '#94a3b8' : '#64748b';
  const gridColor = dark ? '#2d2a3e' : '#e2e8f0';

  if (loading) {
    return (
      <div className="page-container animate-fade-in">
        <div className="skeleton h-10 w-48 mb-2 rounded-lg" />
        <div className="skeleton h-5 w-64 mb-8 rounded-lg" />
        <div className="space-y-6">
          <SkeletonChart />
          <SkeletonChart />
          <SkeletonChart />
        </div>
      </div>
    );
  }

  return (
    <div className="page-container animate-fade-in max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white">
            <TrendingUp size={20} />
          </div>
          <h1 className="section-title mb-0">14-Day Trends &amp; Intelligence</h1>
        </div>
        <p className="section-subtitle ml-[52px]">
          Track wellness metrics and examine AI-detected lifestyle patterns
        </p>
      </div>

      {logs.some((log) => log.isSample) && (
        <div className="rounded-xl border border-amber-300/50 bg-amber-50/70 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
          Charts include synthetic sample data. These entries are for demonstration and are not personal wellness records.
        </div>
      )}

      {/* Groq AI Wellness Intelligence Card */}
      {aiInsights && (
        <Card className="p-6 gradient-bg-subtle border border-brand-200 dark:border-brand-800">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center text-white">
              <Sparkles size={16} />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--color-text)]">
                NeuroPulse AI Habit Intelligence
              </h2>
              <span className="text-[11px] text-[var(--color-text-secondary)] font-medium">
                Correlations between sleep, physical movement, and mental endurance
              </span>
            </div>
          </div>

          <p className="text-sm text-[var(--color-text)] mb-4 leading-relaxed italic bg-white/70 dark:bg-gray-800/60 p-3.5 rounded-xl border border-[var(--color-border)]">
            &ldquo;{aiInsights.ai_summary}&rdquo;
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {aiInsights.insights?.map((ins, i) => (
              <div
                key={i}
                className="p-3.5 rounded-xl bg-white dark:bg-gray-900/60 border border-[var(--color-border)] text-xs text-[var(--color-text)] flex items-start gap-2.5"
              >
                <Lightbulb size={16} className="text-amber-500 flex-shrink-0 mt-0.5" />
                <span className="leading-relaxed">{ins}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {logs.length === 0 ? (
        <EmptyState
          icon={TrendingUp}
          title="No trend data yet"
          description="Start logging your daily wellness to see trends appear here."
          actionLabel="Log Today"
          onAction={() => navigate('/log')}
        />
      ) : (
        <div className="space-y-6">
          {charts.map((chart) => (
            <Card key={chart.key}>
              <div className="flex items-center gap-2 mb-4">
                <chart.icon size={18} style={{ color: chart.color }} />
                <h2 className="font-bold text-[var(--color-text)]">{chart.label}</h2>
              </div>
              <div className="h-64 -ml-2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <defs>
                      <linearGradient id={chart.gradientId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={chart.color} stopOpacity={0.3} />
                        <stop offset="100%" stopColor={chart.color} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="dateLabel"
                      tick={{ fill: textColor, fontSize: 12 }}
                      tickLine={false}
                      axisLine={{ stroke: gridColor }}
                    />
                    <YAxis
                      domain={chart.yDomain}
                      tick={{ fill: textColor, fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                      width={40}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: dark ? '#1a1726' : '#ffffff',
                        borderColor: dark ? '#2d2a3e' : '#e2e8f0',
                        borderRadius: '12px',
                        boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                      }}
                      labelStyle={{ color: dark ? '#f1f5f9' : '#0f172a', fontWeight: 600 }}
                      itemStyle={{ color: chart.color }}
                    />
                    <Line
                      type="monotone"
                      dataKey={chart.key}
                      stroke={chart.color}
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: chart.color, strokeWidth: 2, stroke: dark ? '#1a1726' : '#ffffff' }}
                      activeDot={{ r: 6, strokeWidth: 0 }}
                      fill={`url(#${chart.gradientId})`}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
