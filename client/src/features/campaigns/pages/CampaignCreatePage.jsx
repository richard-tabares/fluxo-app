import { CampaignForm } from '../components/CampaignForm';

export function CampaignCreatePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Nueva campaña</h1>
      <CampaignForm />
    </div>
  );
}
