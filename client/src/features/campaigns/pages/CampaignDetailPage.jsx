import { useParams, useNavigate } from 'react-router-dom';
import { useCampaignStore } from '../stores/campaignStore';
import { useUIStore } from '../../../shared/stores/uiStore';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { Button } from '../../../shared/components/Button';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { Modal } from '../../../shared/components/Modal';
import { CAMPAIGN_STATUS_LABELS, CAMPAIGN_STATUS } from '../../../shared/utils/constants';
import { formatDate } from '../../../shared/utils/formatters';
import { useState } from 'react';

export function CampaignDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const campaignDetail = useCampaignStore((s) => s.campaignDetail);
  const loading = useCampaignStore((s) => s.loading);
  const updateStatus = useCampaignStore((s) => s.updateStatus);
  const removeCampaign = useCampaignStore((s) => s.remove);
  const runScrapingAction = useCampaignStore((s) => s.runScraping);
  const addToast = useUIStore((s) => s.addToast);

  const [scraping, setScraping] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (loading) return <LoadingSpinner />;
  if (!campaignDetail) return <p className="text-gray-500">Campaña no encontrada</p>;

  async function handleRunScraping() {
    setScraping(true);
    try {
      await runScrapingAction(id);
      addToast('Búsqueda completada. Los prospectos se han importado.', 'success');
    } catch (err) {
      addToast('Error al ejecutar la búsqueda: ' + err.message, 'error');
    } finally {
      setScraping(false);
    }
  }

  async function handleToggleStatus() {
    const newStatus = campaignDetail.status === CAMPAIGN_STATUS.ACTIVE ? CAMPAIGN_STATUS.PAUSED : CAMPAIGN_STATUS.ACTIVE;
    try {
      await updateStatus(id, newStatus);
      addToast(`Campaña ${newStatus === 'active' ? 'activada' : 'pausada'}`, 'success');
    } catch (err) {
      addToast('Error: ' + err.message, 'error');
    }
  }

  async function handleDelete() {
    try {
      await removeCampaign(id);
      navigate('/campaigns');
    } catch (err) {
      addToast('Error al eliminar la campaña: ' + err.message, 'error');
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <button onClick={() => navigate('/campaigns')} className="text-sm text-gray-500 hover:text-gray-700 mb-1">
            ← Volver a campañas
          </button>
          <h1 className="text-2xl font-bold text-gray-900">{campaignDetail.name}</h1>
        </div>
        <StatusBadge status={campaignDetail.status} labels={CAMPAIGN_STATUS_LABELS} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-3">Configuración de búsqueda</h3>
          <div className="space-y-2 text-sm">
            <p><span className="text-gray-500">Palabras clave:</span> {campaignDetail.search_config?.searchStrings?.join(', ') || '—'}</p>
            <p><span className="text-gray-500">Ubicación:</span> {campaignDetail.search_config?.location || '—'}</p>
            <p><span className="text-gray-500">Máx. resultados:</span> {campaignDetail.search_config?.maxResults || 50}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-3">Información</h3>
          <div className="space-y-2 text-sm">
            <p><span className="text-gray-500">Creada:</span> {formatDate(campaignDetail.created_at)}</p>
            <p><span className="text-gray-500">Estado:</span> {CAMPAIGN_STATUS_LABELS[campaignDetail.status]?.label}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
        <h3 className="font-semibold text-gray-900 mb-3">Template de mensaje</h3>
        <p className="text-sm text-gray-600 whitespace-pre-wrap">{campaignDetail.message_template || 'Sin template definido'}</p>
      </div>

      <div className="flex gap-3">
        <Button onClick={handleRunScraping} disabled={scraping}>
          {scraping ? 'Buscando...' : 'Ejecutar búsqueda en Google Maps'}
        </Button>
        <Button variant="secondary" onClick={handleToggleStatus}>
          {campaignDetail.status === CAMPAIGN_STATUS.ACTIVE ? 'Pausar campaña' : 'Activar campaña'}
        </Button>
        <Button variant="secondary" onClick={() => navigate(`/campaigns/${id}/edit`)}>
          Editar
        </Button>
        <Button variant="danger" onClick={() => setShowDeleteConfirm(true)}>
          Eliminar
        </Button>
      </div>

      <Modal open={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} title="Eliminar campaña">
        <p className="text-gray-600 mb-4">
          ¿Estás seguro de que deseas eliminar la campaña <strong>{campaignDetail.name}</strong>?
          Esta acción no se puede deshacer.
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => setShowDeleteConfirm(false)}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Eliminar
          </Button>
        </div>
      </Modal>
    </div>
  );
}
