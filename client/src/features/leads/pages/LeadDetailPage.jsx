import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLeadDetail } from '../hooks/useLeads';
import { useLeadStore } from '../stores/leadStore';
import { useUIStore } from '../../../shared/stores/uiStore';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { Button } from '../../../shared/components/Button';
import { Modal } from '../../../shared/components/Modal';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { PROSPECT_STATUS_LABELS, SOURCE_LABELS, MESSAGE_STATUS_LABELS } from '../../../shared/utils/constants';
import { formatDate } from '../../../shared/utils/formatters';
import { getConversation } from '../../../features/messaging/services/messageService';
import { EditLeadModal } from '../components/EditLeadModal';
import { MessageCircle, ArrowLeft, ArrowRight, Pencil, Circle, Phone, MessageSquare, Star, XCircle, Send, Trash2, X } from 'lucide-react';

function formatTime(msg) {
  const date = new Date(msg.direction === 'outbound' ? (msg.sent_at || msg.created_at) : msg.created_at);
  if (isNaN(date.getTime())) return '';
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday = date.toDateString() === yesterday.toDateString();
  const time = date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  if (isToday) return time;
  if (isYesterday) return `Ayer ${time}`;
  return `${date.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' })} ${time}`;
}

export function LeadDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lead, loading, setLead } = useLeadDetail(id);
  const updateStatus = useLeadStore((s) => s.updateStatus);
  const deleteLead = useLeadStore((s) => s.deleteLead);
  const addToast = useUIStore((s) => s.addToast);

  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    setMessagesLoading(true);
    getConversation(id)
      .then(setMessages)
      .catch(() => {})
      .finally(() => setMessagesLoading(false));
  }, [id]);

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

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteLead(id);
      addToast('Lead eliminado', 'success');
      navigate('/campaigns');
    } catch (err) {
      addToast('Error al eliminar: ' + err.message, 'error');
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  }

  if (loading) return <LoadingSpinner />;
  if (!lead) return <p className="text-slate-500">Lead no encontrado</p>;

  const recentMessages = messages.slice(-5);

  const STATUS_ICONS = {
    new: Circle,
    contacted: Phone,
    responded: MessageSquare,
    qualified: Star,
    lost: XCircle,
  };

  return (
    <div className="space-y-6">
      <div>
        <button onClick={() => {
          if (lead.campaign_id) {
            navigate('/campaigns/' + lead.campaign_id, { state: { activeTab: 'leads' } });
          } else {
            navigate(-1);
          }
        }} className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-1 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Volver
        </button>
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">{lead.name || 'Sin nombre'}</h1>
          <StatusBadge status={lead.status} labels={PROSPECT_STATUS_LABELS} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
            Información de contacto
          </h3>
          <div className="space-y-2.5 text-sm">
            <p><span className="text-slate-500">Teléfono:</span> <span className="text-slate-700">{lead.phone || '—'}</span></p>
            <p><span className="text-slate-500">Email:</span> <span className="text-slate-700">{lead.email || '—'}</span></p>
            <p><span className="text-slate-500">Negocio:</span> <span className="text-slate-700">{lead.business_name || '—'}</span></p>
            <p><span className="text-slate-500">Dirección:</span> <span className="text-slate-700">{lead.address || '—'}</span></p>
            <p><span className="text-slate-500">Sitio web:</span> {lead.website ? <a href={lead.website} target="_blank" className="text-violet-600 hover:text-violet-700 font-medium">Visitar</a> : <span className="text-slate-700">—</span>}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
            Prospección
          </h3>
          <div className="space-y-2.5 text-sm">
            <p><span className="text-slate-500">Fuente:</span> <span className="text-slate-700">{SOURCE_LABELS[lead.source] || lead.source}</span></p>
            <p><span className="text-slate-500">Score:</span> <span className="text-slate-700">{lead.score || 0}/100</span></p>
            <p><span className="text-slate-500">Creado:</span> <span className="text-slate-700">{formatDate(lead.created_at)}</span></p>
            <p><span className="text-slate-500">Último contacto:</span> <span className="text-slate-700">{formatDate(lead.last_contacted_at) || 'Nunca'}</span></p>
            {lead.tags?.length > 0 && (
              <p>
                <span className="text-slate-500">Tags:</span>{' '}
                {lead.tags.map(t => (
                  <span key={t} className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700 mr-1">{t}</span>
                ))}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
        <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
          Conversación reciente
        </h3>
        {messagesLoading ? (
          <p className="text-sm text-slate-400">Cargando mensajes...</p>
        ) : recentMessages.length === 0 ? (
          <div className="text-center py-8">
            <MessageCircle className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            <p className="text-sm text-slate-400">No hay mensajes aún.</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-72 overflow-y-auto px-1">
            {recentMessages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.direction === 'outbound' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    msg.direction === 'outbound'
                      ? 'bg-gradient-to-br from-violet-600 to-violet-700 text-white rounded-br-sm'
                      : 'bg-slate-100 text-slate-900 rounded-bl-sm'
                  }`}
                >
                  <p>{msg.content}</p>
                  <p className={`text-xs mt-1.5 flex items-center gap-1.5 ${msg.direction === 'outbound' ? 'text-violet-200' : 'text-slate-400'}`}>
                    <span>{formatTime(msg)}</span>
                    {msg.direction === 'outbound' && msg.status && (
                      <span className={`inline-flex items-center gap-0.5 ${MESSAGE_STATUS_LABELS[msg.status]?.color || ''}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current inline-block" />
                        {MESSAGE_STATUS_LABELS[msg.status]?.label || msg.status}
                      </span>
                    )}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
        {messages.length > 5 && (
          <button
            onClick={() => navigate(`/messages?prospect=${lead.id}`)}
            className="mt-3 text-sm text-violet-600 hover:text-violet-700 font-medium transition-colors"
          >
            Ver conversación completa <ArrowRight className="w-4 h-4 inline" />
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
        <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
          Cambiar estado
        </h3>
        <div className="flex flex-wrap gap-2">
          {Object.entries(PROSPECT_STATUS_LABELS).map(([status, config]) => (
            <Button
              key={status}
              size="sm"
              variant={lead.status === status ? 'primary' : 'secondary'}
              onClick={() => handleStatusChange(status)}
            >
              {(() => { const Icon = STATUS_ICONS[status] || Circle; return <Icon className="w-3.5 h-3.5" />; })()} {config.label}
            </Button>
          ))}
        </div>
      </div>

      {lead.scraped_data && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
            Datos originales (scraping)
          </h3>
          <pre className="text-xs text-slate-600 bg-slate-50 p-4 rounded-xl max-h-60 overflow-y-auto border border-slate-100">
            {JSON.stringify(lead.scraped_data, null, 2)}
          </pre>
        </div>
      )}

      <div className="flex gap-3">
        <Button onClick={() => navigate(`/messages?prospect=${lead.id}`)}>
          <Send className="w-4 h-4" /> Enviar mensaje
        </Button>
        <Button variant="secondary" onClick={() => setShowEditModal(true)}>
          <Pencil className="w-4 h-4" /> Editar
        </Button>
        <Button variant="danger" onClick={() => setShowDeleteModal(true)}>
          <Trash2 className="w-4 h-4" /> Eliminar lead
        </Button>
      </div>

      <EditLeadModal
        open={showEditModal}
        onClose={() => setShowEditModal(false)}
        lead={lead}
        onUpdate={(updated) => setLead(updated)}
      />

      <Modal open={showDeleteModal} onClose={() => setShowDeleteModal(false)} title="Eliminar lead">
        <p className="text-sm text-slate-600 mb-4">
          ¿Estás seguro de eliminar este lead? También se eliminarán todos sus mensajes y análisis.
          Esta acción no se puede deshacer.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            <X className="w-4 h-4" /> Cancelar
          </Button>
          <Button variant="danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Eliminando...' : <><Trash2 className="w-4 h-4" /> Eliminar</>}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
