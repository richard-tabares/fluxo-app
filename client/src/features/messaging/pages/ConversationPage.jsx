import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChatView } from '../components/ChatView';
import { useConversation } from '../hooks/useConversation';
import { getLeads } from '../../leads/services/leadService';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';

export function ConversationPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const prospectId = searchParams.get('prospect');
  const { messages, loading, send } = useConversation(prospectId);
  const [leads, setLeads] = useState([]);

  useEffect(() => {
    getLeads().then(res => setLeads(res.data)).catch(console.error);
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
                <p className="font-medium truncate">{lead.name || 'Sin nombre'}</p>
                <p className="text-xs text-slate-400 truncate mt-0.5">{lead.business_name || lead.phone}</p>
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
                  prospectId={prospectId}
                />
              )}
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
              <svg className="w-14 h-14 mx-auto mb-4 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <p className="text-slate-500">Selecciona un prospecto de la lista para ver su conversación</p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
