import { useState, useEffect } from 'react';
import { Bell, AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../api';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { SkeletonCard } from '../components/Skeleton';
import { formatDate, getApiErrorMessage } from '../utils/formatters';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const res = await api.getAlerts();
        setAlerts(res.data);
      } catch (err) {
        console.error('Alerts fetch error:', getApiErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    fetchAlerts();
  }, []);

  if (loading) {
    return (
      <div className="page-container animate-fade-in">
        <div className="skeleton h-10 w-48 mb-2 rounded-lg" />
        <div className="skeleton h-5 w-64 mb-8 rounded-lg" />
        <div className="space-y-4">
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
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center">
            <Bell size={20} className="text-white" />
          </div>
          <h1 className="section-title mb-0">Alerts</h1>
        </div>
        <p className="section-subtitle ml-[52px]">
          Automated alerts based on your wellness patterns
        </p>
      </div>

      {alerts.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No alerts"
          description="You're all clear! Alerts will appear here when your wellness patterns show concerning trends."
        />
      ) : (
        <div className="space-y-4 max-w-3xl">
          {alerts.map((alert) => {
            const isActive = alert.status === 'active';
            return (
              <Card
                key={alert.id}
                className={`flex items-start gap-4 ${
                  isActive
                    ? 'border-l-4 border-l-amber-500'
                    : 'border-l-4 border-l-green-500 opacity-75'
                }`}
              >
                <div
                  className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${
                    isActive
                      ? 'bg-amber-50 dark:bg-amber-950/30'
                      : 'bg-green-50 dark:bg-green-950/30'
                  }`}
                >
                  {isActive ? (
                    <AlertCircle size={20} className="text-amber-500" />
                  ) : (
                    <CheckCircle2 size={20} className="text-green-500" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-[var(--color-text)] text-sm">
                      {alert.reason}
                    </p>
                    <span
                      className={`flex-shrink-0 text-xs font-medium px-2.5 py-1 rounded-full ${
                        isActive
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
                          : 'bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400'
                      }`}
                    >
                      {isActive ? 'Active' : 'Resolved'}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                    {formatDate(alert.date)}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
