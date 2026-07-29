import { useNavigate } from 'react-router-dom';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { CAMPAIGN_STATUS_LABELS } from '../../../shared/utils/constants';
import { formatDate } from '../../../shared/utils/formatters';

export function RecentCampaigns({ campaigns }) {
  const navigate = useNavigate();
  const recent = campaigns.slice(0, 5);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
        <h3 className="font-semibold text-slate-900">Campañas recientes</h3>
        <span className="text-xs text-slate-400">{campaigns.length} total</span>
      </div>
      <div className="divide-y divide-slate-100">
        {recent.map(c => (
          <div
            key={c.id}
            className="px-5 py-3.5 flex items-center justify-between hover:bg-slate-50 cursor-pointer transition-colors"
            onClick={() => navigate(`/campaigns/${c.id}`)}
          >
            <div>
              <p className="text-sm font-medium text-slate-900">{c.name}</p>
              <p className="text-xs text-slate-500 mt-0.5">{formatDate(c.created_at)}</p>
            </div>
            <StatusBadge status={c.status} labels={CAMPAIGN_STATUS_LABELS} />
          </div>
        ))}
        {recent.length === 0 && (
          <p className="px-5 py-8 text-sm text-slate-500 text-center">No hay campañas aún</p>
        )}
      </div>
    </div>
  );
}
