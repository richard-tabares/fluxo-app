import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useCampaignDetail } from '../hooks/useCampaigns';
import { useCampaignStore } from '../stores/campaignStore';
import { useUIStore } from '../../../shared/stores/uiStore';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { Button } from '../../../shared/components/Button';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { Modal } from '../../../shared/components/Modal';
import { CampaignStatsCards } from '../components/CampaignStatsCards';
import { LeadTable } from '../../leads/components/LeadTable';
import { CAMPAIGN_STATUS_LABELS, CAMPAIGN_STATUS } from '../../../shared/utils/constants';
import { formatDate } from '../../../shared/utils/formatters';
import { useState, useEffect, useCallback } from 'react';
import { Trash2, ArrowLeft, Plus, Info, Users, Search, Send, PauseCircle, PlayCircle, X } from 'lucide-react';
import { AddLeadModal } from '../../leads/components/AddLeadModal';
import { createLead } from '../../leads/services/leadService';
import { getLeads } from '../../leads/services/leadService';

const TABS = [
  { key: 'info', label: 'Información', icon: Info },
  { key: 'leads', label: 'Leads', icon: Users },
];

export function CampaignDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { campaign: campaignDetail, loading } = useCampaignDetail(id);
  const updateStatus = useCampaignStore((s) => s.updateStatus);
  const removeCampaign = useCampaignStore((s) => s.remove);
  const runScrapingAction = useCampaignStore((s) => s.runScraping);
  const sendMessagesAction = useCampaignStore((s) => s.sendMessages);
  const removeLeadsAction = useCampaignStore((s) => s.removeLeads);
  const addToast = useUIStore((s) => s.addToast);

  const [activeTab, setActiveTab] = useState(location.state?.activeTab || 'info');
  const [scraping, setScraping] = useState(false);
  const [sending, setSending] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showDeleteLeadsConfirm, setShowDeleteLeadsConfirm] = useState(false);
  const [showSendConfirm, setShowSendConfirm] = useState(false);
  const [showAddLeadModal, setShowAddLeadModal] = useState(false);

  const [leads, setLeads] = useState([]);
  const [leadsTotal, setLeadsTotal] = useState(0);
  const [leadsPage, setLeadsPage] = useState(1);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [leadsLoadingMore, setLeadsLoadingMore] = useState(false);

  const fetchLeads = useCallback(async (page = 1, append = false) => {
    if (append) {
      setLeadsLoadingMore(true);
    } else {
      setLeadsLoading(true);
    }
    try {
      const result = await getLeads({ campaign_id: id, page, limit: 50 });
      setLeads((prev) => (append ? [...prev, ...result.data] : result.data));
      setLeadsTotal(result.total);
      setLeadsPage(page);
    } catch (err) {
      console.error(err);
    } finally {
      setLeadsLoading(false);
      setLeadsLoadingMore(false);
    }
  }, [id]);

  useEffect(() => {
    if (activeTab === 'leads') {
      fetchLeads(1);
    }
  }, [activeTab, fetchLeads]);

  if (loading) return <LoadingSpinner />;
  if (!campaignDetail) return <p className="text-slate-500">Campaña no encontrada</p>;

  async function handleRunScraping() {
    setScraping(true);
    try {
      await runScrapingAction(id);
      addToast('Búsqueda completada. Los prospectos se han importado.', 'success');
    } catch (err) {
      addToast('Error al ejecutar la búsqueda: ' + (err.response?.data?.error || err.message), 'error');
    } finally {
      setScraping(false);
    }
  }

  async function handleToggleStatus() {
    const newStatus = campaignDetail.status === CAMPAIGN_STATUS.ACTIVE ? CAMPAIGN_STATUS.PAUSED : CAMPAIGN_STATUS.ACTIVE;
    try {
      await updateStatus(id, newStatus);
      addToast(`Campaña ${newStatus === 'active' ? 'activada' : 'pausada'}`, 'success');
      if (newStatus === 'active') {
        await handleSendMessages();
      }
    } catch (err) {
      addToast('Error: ' + (err.response?.data?.error || err.message), 'error');
    }
  }

  async function handleSendMessages() {
    setSending(true);
    try {
      const result = await sendMessagesAction(id);
      addToast(`Se encolaron mensajes para ${result.toSend} de ${result.totalNew} prospectos nuevos`, 'success');
    } catch (err) {
      addToast(err.response?.data?.error || err.message, 'error');
    } finally {
      setSending(false);
    }
  }

  async function handleDelete() {
    try {
      await removeCampaign(id);
      navigate('/campaigns');
    } catch (err) {
      addToast('Error al eliminar la campaña: ' + (err.response?.data?.error || err.message), 'error');
    }
  }

  async function handleDeleteLeads() {
    try {
      const result = await removeLeadsAction(id);
      addToast(`Se eliminaron ${result.deleted} leads de la campaña`, 'success');
      if (activeTab === 'leads') fetchLeads(1);
    } catch (err) {
      addToast('Error al eliminar leads: ' + (err.response?.data?.error || err.message), 'error');
    }
  }

  function handleLoadMore() {
    fetchLeads(leadsPage + 1, true);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <button onClick={() => navigate('/campaigns')} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-1 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Volver a campañas
          </button>
          <h1 className="text-2xl font-bold text-slate-900">{campaignDetail.name}</h1>
        </div>
        <StatusBadge status={campaignDetail.status} labels={CAMPAIGN_STATUS_LABELS} />
      </div>

      <CampaignStatsCards stats={campaignDetail.prospectStats} />

      <div className="flex gap-1 border-b border-slate-200">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
                activeTab === tab.key
                  ? 'border-violet-600 text-violet-700'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              <tab.icon className="w-4 h-4" /> {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'info' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
              <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                Configuración de búsqueda
              </h3>
              <div className="space-y-2.5 text-sm">
                <p><span className="text-slate-500">Palabras clave:</span> <span className="text-slate-700">{campaignDetail.search_config?.searchStrings?.join(', ') || '—'}</span></p>
                <p><span className="text-slate-500">Ubicación:</span> <span className="text-slate-700">{campaignDetail.search_config?.location || '—'}</span></p>
                <p><span className="text-slate-500">Máx. resultados:</span> <span className="text-slate-700">{campaignDetail.search_config?.maxResults || 50}</span></p>
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
              <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                Información
              </h3>
              <div className="space-y-2.5 text-sm">
                <p><span className="text-slate-500">Creada:</span> <span className="text-slate-700">{formatDate(campaignDetail.created_at)}</span></p>
                <p><span className="text-slate-500">Estado:</span> <span className="text-slate-700">{CAMPAIGN_STATUS_LABELS[campaignDetail.status]?.label}</span></p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
            <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
              Template de mensaje
            </h3>
            <p className="text-sm text-slate-600 whitespace-pre-wrap bg-slate-50 rounded-lg p-4">{campaignDetail.message_template || 'Sin template definido'}</p>
          </div>

          {campaignDetail.message_config && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
              <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                Configuración de envío
              </h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <p><span className="text-slate-500">Límite diario:</span> <span className="text-slate-700">{campaignDetail.message_config.dailyLimit ?? 100} mensajes</span></p>
                <p><span className="text-slate-500">Tiempo entre mensajes:</span> <span className="text-slate-700">{campaignDetail.message_config.delayMinMinutes ?? 3} a {campaignDetail.message_config.delayMaxMinutes ?? 6} minutos</span></p>
                <p><span className="text-slate-500">Tiempo entre mensajes (mismo lead):</span> <span className="text-slate-700">{campaignDetail.message_config.delayBetweenSameLead ?? 60} minutos</span></p>
                <p><span className="text-slate-500">Cambio de estado por IA:</span> <span className="text-slate-700">{campaignDetail.message_config.aiAutoStatusChange !== false ? 'Activado' : 'Desactivado'}</span></p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <Button onClick={handleRunScraping} disabled={scraping}>
              {scraping ? 'Buscando...' : <><Search className="w-4 h-4" /> Ejecutar búsqueda en Google Maps</>}
            </Button>
            {campaignDetail.status === CAMPAIGN_STATUS.ACTIVE && (
              <Button onClick={() => setShowSendConfirm(true)} disabled={sending}>
                {sending ? 'Enviando...' : <><Send className="w-4 h-4" /> Enviar mensajes a prospectos</>}
              </Button>
            )}
            <Button variant="secondary" onClick={handleToggleStatus}>
              {campaignDetail.status === CAMPAIGN_STATUS.ACTIVE ? <><PauseCircle className="w-4 h-4" /> Pausar campaña</> : <><PlayCircle className="w-4 h-4" /> Activar campaña</>}
            </Button>
            <Button variant="secondary" onClick={() => navigate(`/campaigns/${id}/edit`)}>
              Editar
            </Button>
            <Button variant="danger" onClick={() => setShowDeleteConfirm(true)}>
              <Trash2 className="w-4 h-4" /> Eliminar
            </Button>
          </div>
        </div>
      )}

      {activeTab === 'leads' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">{leadsTotal} leads en total</p>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => setShowAddLeadModal(true)}>
                <Plus className="w-4 h-4" />
                Agregar lead
              </Button>
              <Button variant="danger" size="sm" onClick={() => setShowDeleteLeadsConfirm(true)}>
                <Trash2 className="w-4 h-4" />
                Eliminar todos
              </Button>
            </div>
          </div>
          {leadsLoading ? (
            <LoadingSpinner />
          ) : (
            <LeadTable
              leads={leads}
              total={leadsTotal}
              loadingMore={leadsLoadingMore}
              hasMore={leadsPage * 50 < leadsTotal}
              onLoadMore={handleLoadMore}
            />
          )}
        </div>
      )}

      <AddLeadModal
        open={showAddLeadModal}
        onClose={() => setShowAddLeadModal(false)}
        defaultCampaignId={id}
        onCreated={async (data) => {
          try {
            await createLead(data);
            addToast('Lead creado correctamente', 'success');
            setShowAddLeadModal(false);
            fetchLeads(1);
          } catch (err) {
            addToast('Error al crear lead: ' + (err.response?.data?.error || err.message), 'error');
          }
        }}
      />

      <Modal open={showSendConfirm} onClose={() => setShowSendConfirm(false)} title="Enviar mensajes a prospectos">
        <p className="text-slate-600 mb-4 text-sm">
          ¿Estás seguro de que deseas enviar mensajes a todos los prospectos de la campaña <strong className="text-slate-900">{campaignDetail.name}</strong>?
          Esta acción no se puede deshacer.
        </p>
        <div className="flex gap-3 justify-end">
              <Button variant="secondary" onClick={() => setShowSendConfirm(false)}>
                <X className="w-4 h-4" /> Cancelar
              </Button>
              <Button onClick={() => { setShowSendConfirm(false); handleSendMessages(); }}>
                <Send className="w-4 h-4" /> Enviar
              </Button>
        </div>
      </Modal>

      <Modal open={showDeleteLeadsConfirm} onClose={() => setShowDeleteLeadsConfirm(false)} title="Eliminar todos los leads">
        <p className="text-slate-600 mb-4 text-sm">
          ¿Estás seguro de que deseas eliminar todos los leads de la campaña <strong className="text-slate-900">{campaignDetail.name}</strong>?
          Esta acción no se puede deshacer.
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => setShowDeleteLeadsConfirm(false)}>
            <X className="w-4 h-4" /> Cancelar
          </Button>
          <Button variant="danger" onClick={() => { setShowDeleteLeadsConfirm(false); handleDeleteLeads(); }}>
            <Trash2 className="w-4 h-4" /> Eliminar todos
          </Button>
        </div>
      </Modal>

      <Modal open={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} title="Eliminar campaña">
        <p className="text-slate-600 mb-4 text-sm">
          ¿Estás seguro de que deseas eliminar la campaña <strong className="text-slate-900">{campaignDetail.name}</strong>?
          También se eliminarán todos los leads asociados. Esta acción no se puede deshacer.
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => setShowDeleteConfirm(false)}>
            <X className="w-4 h-4" /> Cancelar
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            <Trash2 className="w-4 h-4" /> Eliminar
          </Button>
        </div>
      </Modal>
    </div>
  );
}
