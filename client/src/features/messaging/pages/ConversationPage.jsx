import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChatView } from '../components/ChatView';
import { useConversation } from '../hooks/useConversation';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { MessageCircle } from 'lucide-react';
import { getLeadsWithMessages } from '../services/messageService';

export function ConversationPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const prospectId = searchParams.get('prospect');
  const { messages, loading, send } = useConversation(prospectId);
  const [leads, setLeads] = useState([]);

  useEffect(() => {
    getLeadsWithMessages().then(setLeads).catch(console.error);
  }, []);

  const prospect = leads.find(l => l.id === prospectId);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Mensajes</h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-900">Prospectos</h3>
            <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{leads.length}</span>
          </div>
          <div className="space-y-1 max-h-[500px] overflow-y-auto">
            {leads.map(lead => (
              <button
                key={lead.id}
                onClick={() => navigate(`/messages?prospect=${lead.id}`)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all duration-200 ${
                  lead.id === prospectId
                    ? 'bg-violet-50 text-violet-700 border border-violet-200'
                    : 'text-slate-600 hover:bg-slate-50 border border-transparent'
                }`}
              >
                <p className="font-medium truncate">{lead.business_name || lead.name || 'Sin nombre'}</p>
                <p className="text-xs text-slate-400 truncate mt-0.5">{lead.phone}</p>
                {lead.campaigns?.name && (
                  <span className="text-[10px] text-violet-600 bg-violet-50 px-1.5 py-0.5 rounded-full mt-1 inline-block">
                    {lead.campaigns.name}
                  </span>
                )}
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
                  prospectName={prospect?.business_name || prospect?.name}
                  prospectId={prospectId}
                  prospectCampaignName={prospect?.campaigns?.name}
                />
              )}
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
              <MessageCircle className="w-14 h-14 mx-auto mb-4 text-slate-300" />
              <p className="text-slate-500">Selecciona un prospecto de la lista para ver su conversación</p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
