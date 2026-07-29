import { useNavigate, useParams } from 'react-router-dom';
import { useCampaignDetail } from '../hooks/useCampaigns';
import { useCampaignStore } from '../stores/campaignStore';
import { CampaignForm } from '../components/CampaignForm';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { ArrowLeft } from 'lucide-react';

export function CampaignEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { campaign, loading } = useCampaignDetail(id);
  const storeUpdate = useCampaignStore((s) => s.update);

  if (loading) return <LoadingSpinner />;
  if (!campaign) return <p className="text-slate-500">Campaña no encontrada</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(`/campaigns/${id}`)} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Volver
        </button>
        <h1 className="text-2xl font-bold text-slate-900">Editar campaña</h1>
      </div>
      <CampaignForm initial={campaign} onSave={(data) => storeUpdate(id, data)} />
    </div>
  );
}
