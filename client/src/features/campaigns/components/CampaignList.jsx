import { StatusBadge } from '../../../shared/components/StatusBadge';
import { CAMPAIGN_STATUS_LABELS } from '../../../shared/utils/constants';
import { formatDate } from '../../../shared/utils/formatters';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../../shared/components/Button';

export function CampaignList({ campaigns, onRefresh }) {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Todas las campañas</h3>
        <Button size="sm" onClick={() => navigate('/campaigns/new')}>
          Nueva campaña
        </Button>
      </div>
      <div className="divide-y divide-gray-100">
        {campaigns.map(c => (
          <div
            key={c.id}
            className="px-5 py-4 flex items-center justify-between hover:bg-gray-50 cursor-pointer"
            onClick={() => navigate(`/campaigns/${c.id}`)}
          >
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">{c.name}</p>
              <p className="text-xs text-gray-500 mt-1">
                {formatDate(c.created_at)} — {c.search_config?.searchStrings?.join(', ') || 'Sin configuración'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-400">{c._count?.prospects || 0} leads</span>
              <StatusBadge status={c.status} labels={CAMPAIGN_STATUS_LABELS} />
            </div>
          </div>
        ))}
        {campaigns.length === 0 && (
          <div className="px-5 py-8 text-center">
            <p className="text-sm text-gray-500">No hay campañas todavía</p>
            <Button size="sm" className="mt-3" onClick={() => navigate('/campaigns/new')}>
              Crear primera campaña
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
