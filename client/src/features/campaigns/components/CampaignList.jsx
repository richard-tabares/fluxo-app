import { useState } from 'react';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { CAMPAIGN_STATUS_LABELS } from '../../../shared/utils/constants';
import { formatDate } from '../../../shared/utils/formatters';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../../shared/components/Button';
import { ImportCampaignModal } from './ImportCampaignModal';

export function CampaignList({ campaigns, onRefresh }) {
  const navigate = useNavigate();
  const [showImportModal, setShowImportModal] = useState(false);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Todas las campañas</h3>
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => setShowImportModal(true)}>
            Importar JSON
          </Button>
          <Button size="sm" onClick={() => navigate('/campaigns/new')}>
            Nueva campaña
          </Button>
        </div>
      </div>
      <ImportCampaignModal open={showImportModal} onClose={() => setShowImportModal(false)} />
      <div className="divide-y divide-slate-100">
        {campaigns.map(c => (
          <div
            key={c.id}
            className="px-5 py-4 flex items-center justify-between hover:bg-slate-50 cursor-pointer transition-colors"
            onClick={() => navigate(`/campaigns/${c.id}`)}
          >
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 truncate">{c.name}</p>
              <p className="text-xs text-slate-500 mt-1 truncate">
                {formatDate(c.created_at)} — {c.search_config?.searchStrings?.join(', ') || 'Sin configuración'}
              </p>
            </div>
            <div className="flex items-center gap-3 ml-4 shrink-0">
              <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{c.prospectStats?.total || 0} leads</span>
              <StatusBadge status={c.status} labels={CAMPAIGN_STATUS_LABELS} />
            </div>
          </div>
        ))}
        {campaigns.length === 0 && (
          <div className="px-5 py-12 text-center">
            <svg className="w-10 h-10 mx-auto mb-3 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <p className="text-sm text-slate-500">No hay campañas todavía</p>
            <Button size="sm" className="mt-3" onClick={() => navigate('/campaigns/new')}>
              Crear primera campaña
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
