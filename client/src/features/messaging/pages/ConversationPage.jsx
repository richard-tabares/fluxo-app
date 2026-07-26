import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChatView } from '../components/ChatView';
import { useConversation } from '../hooks/useConversation';
import { Button } from '../../../shared/components/Button';
import { Modal } from '../../../shared/components/Modal';
import { getLeads } from '../../leads/services/leadService';
import { generateAIMessage } from '../services/messageService';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { useUIStore } from '../../../shared/stores/uiStore';

export function ConversationPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const prospectId = searchParams.get('prospect');
  const { messages, loading, send } = useConversation(prospectId);
  const [leads, setLeads] = useState([]);
  const [selectedLead, setSelectedLead] = useState(null);
  const [showAIModal, setShowAIModal] = useState(false);
  const [aiMessage, setAiMessage] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [template, setTemplate] = useState('');
  const [tone, setTone] = useState('professional');
  const addToast = useUIStore((s) => s.addToast);

  useEffect(() => {
    getLeads().then(setLeads).catch(console.error);
  }, []);

  async function handleGenerateAI() {
    if (!selectedLead) return;
    setAiLoading(true);
    setAiMessage('');
    try {
      const result = await generateAIMessage(
        selectedLead.id,
        template || 'Hola {{name}}, queremos ofrecerte nuestros servicios...',
        tone
      );
      if (!result?.message) {
        addToast('La IA no generó ningún mensaje. Intenta con otro template o tono.', 'warning');
      } else {
        setAiMessage(result.message);
      }
    } catch (err) {
      addToast('Error generando mensaje: ' + (err.response?.data?.message || err.message), 'error');
    } finally {
      setAiLoading(false);
    }
  }

  const prospect = leads.find(l => l.id === prospectId);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Mensajes</h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <h3 className="font-semibold text-gray-900 mb-3">Prospectos</h3>
          <div className="space-y-1 max-h-[500px] overflow-y-auto">
            {leads.map(lead => (
              <button
                key={lead.id}
                onClick={() => navigate(`/messages?prospect=${lead.id}`)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                  lead.id === prospectId ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <p className="font-medium truncate">{lead.name || 'Sin nombre'}</p>
                <p className="text-xs text-gray-400 truncate">{lead.business_name || lead.phone}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3">
          {prospectId ? (
            <div className="space-y-4">
              {loading ? (
                <LoadingSpinner />
              ) : (
                <ChatView
                  messages={messages}
                  onSend={send}
                  prospectName={prospect?.name}
                />
              )}

              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => {
                  setSelectedLead(prospect);
                  setShowAIModal(true);
                }}>
                  ✨ AI sugerir mensaje
                </Button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
              <p className="text-gray-500">Selecciona un prospecto de la lista para ver su conversación</p>
            </div>
          )}
        </div>
      </div>

      <Modal open={showAIModal} onClose={() => { setShowAIModal(false); setAiMessage(''); }} title="Generar mensaje con IA">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Template base</label>
            <textarea
              value={template}
              onChange={e => setTemplate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              rows={3}
              placeholder="Hola {{name}}, en {{business_name}}..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tono</label>
            <select
              value={tone}
              onChange={e => setTone(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="professional">Profesional</option>
              <option value="casual">Casual</option>
              <option value="formal">Formal</option>
            </select>
          </div>
          <Button onClick={handleGenerateAI} disabled={aiLoading} size="sm">
            {aiLoading ? 'Generando...' : 'Generar mensaje'}
          </Button>
          {aiMessage && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mensaje generado</label>
              <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-800">{aiMessage}</div>
              <Button size="sm" className="mt-2" onClick={async () => {
                try {
                  await send(aiMessage, true);
                  setShowAIModal(false);
                  setAiMessage('');
                } catch (err) {
                  addToast(err.response?.data?.message || 'Error al enviar mensaje', 'error');
                }
              }}>
                Usar este mensaje
              </Button>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
