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
      navigate('/leads');
    } catch (err) {
      addToast('Error al eliminar: ' + err.message, 'error');
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  }

  if (loading) return <LoadingSpinner />;
  if (!lead) return <p className="text-gray-500">Lead no encontrado</p>;

  const recentMessages = messages.slice(-5);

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
        <h3 className="font-semibold text-gray-900 mb-3">Conversación reciente</h3>
        {messagesLoading ? (
          <p className="text-sm text-gray-400">Cargando mensajes...</p>
        ) : recentMessages.length === 0 ? (
          <p className="text-sm text-gray-400">No hay mensajes aún.</p>
        ) : (
          <div className="space-y-3 max-h-72 overflow-y-auto">
            {recentMessages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.direction === 'outbound' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm ${
                    msg.direction === 'outbound'
                      ? 'bg-indigo-600 text-white rounded-br-sm'
                      : 'bg-gray-100 text-gray-900 rounded-bl-sm'
                  }`}
                >
                  <p>{msg.content}</p>
                  <p className={`text-xs mt-1 ${msg.direction === 'outbound' ? 'text-indigo-200' : 'text-gray-400'}`}>
                    <span>{formatTime(msg)}</span>
                    {msg.direction === 'outbound' && msg.status && (
                      <span className={`ml-2 ${MESSAGE_STATUS_LABELS[msg.status]?.color || ''}`}>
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
            className="mt-3 text-sm text-indigo-600 hover:text-indigo-500 font-medium"
          >
            Ver conversación completa →
          </button>
        )}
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

      {lead.scraped_data && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-3">Datos originales (scraping)</h3>
          <pre className="text-xs text-gray-600 bg-gray-50 p-3 rounded-lg max-h-60 overflow-y-auto">
            {JSON.stringify(lead.scraped_data, null, 2)}
          </pre>
        </div>
      )}

      <div className="flex gap-3">
        <Button onClick={() => navigate(`/messages?prospect=${lead.id}`)}>
          Enviar mensaje
        </Button>
        <Button variant="danger" onClick={() => setShowDeleteModal(true)}>
          Eliminar lead
        </Button>
      </div>

      <Modal open={showDeleteModal} onClose={() => setShowDeleteModal(false)} title="Eliminar lead">
        <p className="text-sm text-gray-600 mb-4">
          ¿Estás seguro de eliminar este lead? También se eliminarán todos sus mensajes y análisis.
          Esta acción no se puede deshacer.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Eliminando...' : 'Eliminar'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
