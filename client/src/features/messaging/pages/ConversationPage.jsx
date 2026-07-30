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
  const { messages, loading, send, remove } = useConversation(prospectId);
  const [leads, setLeads] = useState([]);

  useEffect(() => {
    getLeadsWithMessages().then(setLeads).catch(console.error);
  }, []);

  const prospect = leads.find(l => l.id === prospectId);

  return (
    <div className="-mx-6 lg:-mx-8 h-full flex flex-col">
      <div className="flex-1 flex min-h-0">
        <div className="w-80 shrink-0 bg-white border-r border-slate-200 flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            <h3 className="font-semibold text-slate-900">Prospectos</h3>
            <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{leads.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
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

        <div className="flex-1 flex min-h-0">
          {prospectId ? (
            loading ? (
              <LoadingSpinner />
            ) : (
              <ChatView
                messages={messages}
                onSend={send}
                onDelete={remove}
                prospectName={prospect?.business_name || prospect?.name}
                prospectId={prospectId}
                prospectCampaignName={prospect?.campaigns?.name}
              />
            )
          ) : (
            <div className="flex-1 bg-white flex items-center justify-center">
              <div className="text-center">
                <MessageCircle className="w-14 h-14 mx-auto mb-4 text-slate-300" />
                <p className="text-slate-500">Selecciona un prospecto de la lista para ver su conversación</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
