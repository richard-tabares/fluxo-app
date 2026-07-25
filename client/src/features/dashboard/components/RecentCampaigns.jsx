import { useNavigate } from 'react-router-dom';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { CAMPAIGN_STATUS_LABELS } from '../../../shared/utils/constants';
import { formatDate } from '../../../shared/utils/formatters';

export function RecentCampaigns({ campaigns }) {
  const navigate = useNavigate();
  const recent = campaigns.slice(0, 5);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="px-5 py-4 border-b border-gray-200">
        <h3 className="font-semibold text-gray-900">Campañas recientes</h3>
      </div>
      <div className="divide-y divide-gray-100">
        {recent.map(c => (
          <div
            key={c.id}
            className="px-5 py-3 flex items-center justify-between hover:bg-gray-50 cursor-pointer"
            onClick={() => navigate(`/campaigns/${c.id}`)}
          >
            <div>
              <p className="text-sm font-medium text-gray-900">{c.name}</p>
              <p className="text-xs text-gray-500">{formatDate(c.created_at)}</p>
            </div>
            <StatusBadge status={c.status} labels={CAMPAIGN_STATUS_LABELS} />
          </div>
        ))}
        {recent.length === 0 && (
          <p className="px-5 py-4 text-sm text-gray-500">No hay campañas aún</p>
        )}
      </div>
    </div>
  );
}
