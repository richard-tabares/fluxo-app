import { useParams, useNavigate } from 'react-router-dom';
import { useLeadDetail } from '../hooks/useLeads';
import { useLeadStore } from '../stores/leadStore';
import { useUIStore } from '../../../shared/stores/uiStore';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { Button } from '../../../shared/components/Button';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { PROSPECT_STATUS_LABELS, SOURCE_LABELS } from '../../../shared/utils/constants';
import { formatDate } from '../../../shared/utils/formatters';

export function LeadDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lead, loading, setLead } = useLeadDetail(id);
  const updateStatus = useLeadStore((s) => s.updateStatus);
  const addToast = useUIStore((s) => s.addToast);

  if (loading) return <LoadingSpinner />;
  if (!lead) return <p className="text-gray-500">Lead no encontrado</p>;

  async function handleStatusChange(status) {
    try {
      setLead({ ...lead, status });
      await updateStatus(id, status);
      addToast(`Estado cambiado a "${status}"`, 'success');
    } catch (err) {
      setLead({ ...lead, status: lead.status });
      addToast('Error al cambiar estado: ' + err.message, 'error');
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <button onClick={() => navigate('/leads')} className="text-sm text-gray-500 hover:text-gray-700 mb-1">
          ← Volver a leads
        </button>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">{lead.name || 'Sin nombre'}</h1>
          <StatusBadge status={lead.status} labels={PROSPECT_STATUS_LABELS} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-3">Información de contacto</h3>
          <div className="space-y-2 text-sm">
            <p><span className="text-gray-500">Teléfono:</span> {lead.phone || '—'}</p>
            <p><span className="text-gray-500">Email:</span> {lead.email || '—'}</p>
            <p><span className="text-gray-500">Negocio:</span> {lead.business_name || '—'}</p>
            <p><span className="text-gray-500">Dirección:</span> {lead.address || '—'}</p>
            <p><span className="text-gray-500">Sitio web:</span> {lead.website ? <a href={lead.website} target="_blank" className="text-indigo-600 hover:text-indigo-500">Visitar</a> : '—'}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-3">Prospección</h3>
          <div className="space-y-2 text-sm">
            <p><span className="text-gray-500">Fuente:</span> {SOURCE_LABELS[lead.source] || lead.source}</p>
            <p><span className="text-gray-500">Score:</span> {lead.score || 0}/100</p>
            <p><span className="text-gray-500">Creado:</span> {formatDate(lead.created_at)}</p>
            <p><span className="text-gray-500">Último contacto:</span> {formatDate(lead.last_contacted_at) || 'Nunca'}</p>
            {lead.tags?.length > 0 && (
              <p><span className="text-gray-500">Tags:</span> {lead.tags.join(', ')}</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
        <h3 className="font-semibold text-gray-900 mb-3">Cambiar estado</h3>
        <div className="flex flex-wrap gap-2">
          {Object.entries(PROSPECT_STATUS_LABELS).map(([status, config]) => (
            <Button
              key={status}
              size="sm"
              variant={lead.status === status ? 'primary' : 'secondary'}
              onClick={() => handleStatusChange(status)}
            >
              {config.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
        <h3 className="font-semibold text-gray-900 mb-3">Datos originales (scraping)</h3>
        <pre className="text-xs text-gray-600 bg-gray-50 p-3 rounded-lg max-h-60 overflow-y-auto">
          {JSON.stringify(lead.scraped_data, null, 2)}
        </pre>
      </div>

      <Button onClick={() => navigate(`/messages?prospect=${lead.id}`)}>
        Enviar mensaje
      </Button>
    </div>
  );
}
