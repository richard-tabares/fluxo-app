import { StatsCards } from '../components/StatsCards';
import { RecentCampaigns } from '../components/RecentCampaigns';
import { useDashboard } from '../hooks/useDashboard';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';

export function DashboardPage() {
  const { stats, campaigns, loading } = useDashboard();

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
      <StatsCards stats={stats} />
      <RecentCampaigns campaigns={campaigns} />

      {stats?.bySource && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <h3 className="font-semibold text-slate-900 mb-3">Leads por fuente</h3>
          <div className="space-y-2">
            {Object.entries(stats.bySource).map(([source, count]) => (
              <div key={source} className="flex items-center justify-between py-1.5">
                <span className="text-sm text-slate-600 capitalize">{source.replace('_', ' ')}</span>
                <span className="text-sm font-medium text-slate-900">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
