import { CampaignList } from '../components/CampaignList';
import { CampaignStatsCards } from '../components/CampaignStatsCards';
import { useCampaigns } from '../hooks/useCampaigns';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { useMemo } from 'react';

function aggregateStats(campaigns) {
  const total = { total: 0, byStatus: { new: 0, contacted: 0, responded: 0, qualified: 0, lost: 0 } };
  campaigns.forEach((c) => {
    if (!c.prospectStats) return;
    total.total += c.prospectStats.total || 0;
    total.byStatus.new += c.prospectStats.byStatus?.new || 0;
    total.byStatus.contacted += c.prospectStats.byStatus?.contacted || 0;
    total.byStatus.responded += c.prospectStats.byStatus?.responded || 0;
    total.byStatus.qualified += c.prospectStats.byStatus?.qualified || 0;
    total.byStatus.lost += c.prospectStats.byStatus?.lost || 0;
  });
  return total;
}

export function CampaignListPage() {
  const { campaigns, loading, refresh } = useCampaigns();

  const aggregatedStats = useMemo(() => aggregateStats(campaigns), [campaigns]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Campañas</h1>
      <CampaignStatsCards stats={aggregatedStats} />
      <CampaignList campaigns={campaigns} onRefresh={refresh} />
    </div>
  );
}
