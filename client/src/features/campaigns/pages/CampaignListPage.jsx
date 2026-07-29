import { CampaignList } from '../components/CampaignList';
import { useCampaigns } from '../hooks/useCampaigns';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';

export function CampaignListPage() {
  const { campaigns, loading, refresh } = useCampaigns();

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Campañas</h1>
      <CampaignList campaigns={campaigns} onRefresh={refresh} />
    </div>
  );
}
