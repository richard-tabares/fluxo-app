import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChatView } from '../components/ChatView';
import { AIMessageModal } from '../components/AIMessageModal';
import { useConversation } from '../hooks/useConversation';
import { Button } from '../../../shared/components/Button';
import { getLeads } from '../../leads/services/leadService';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';

export function ConversationPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const prospectId = searchParams.get('prospect');
  const { messages, loading, send } = useConversation(prospectId);
  const [leads, setLeads] = useState([]);
  const [selectedLead, setSelectedLead] = useState(null);
  const [showAIModal, setShowAIModal] = useState(false);

  useEffect(() => {
    getLeads().then(res => setLeads(res.data)).catch(console.error);
  }, []);

  const handleSend = useCallback(async (content, aiGenerated) => {
    await send(content, aiGenerated);
  }, [send]);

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

      <AIMessageModal
        open={showAIModal}
        onClose={() => { setShowAIModal(false); setSelectedLead(null); }}
        selectedLead={selectedLead}
        onSend={handleSend}
      />
    </div>
  );
}
