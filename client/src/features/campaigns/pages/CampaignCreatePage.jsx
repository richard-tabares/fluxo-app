import { useNavigate } from 'react-router-dom';
import { CampaignForm } from '../components/CampaignForm';
import { ArrowLeft } from 'lucide-react';

export function CampaignCreatePage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/campaigns')} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Volver
        </button>
        <h1 className="text-2xl font-bold text-slate-900">Nueva campaña</h1>
      </div>
      <CampaignForm />
    </div>
  );
}
