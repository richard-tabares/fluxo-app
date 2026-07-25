import { useNavigate, useParams } from 'react-router-dom';
import { useCampaignDetail, updateCampaign } from '../hooks/useCampaigns';
import { CampaignForm } from '../components/CampaignForm';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';

export function CampaignEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { campaign, loading } = useCampaignDetail(id);

  if (loading) return <LoadingSpinner />;
  if (!campaign) return <p className="text-gray-500">Campaña no encontrada</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Editar campaña</h1>
      <CampaignForm initial={campaign} onSave={(data) => updateCampaign(id, data)} />
    </div>
  );
}
