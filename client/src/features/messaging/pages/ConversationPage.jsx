import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChatView } from '../components/ChatView';
import { useConversation } from '../hooks/useConversation';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { MessageCircle, Search, X } from 'lucide-react';
import { getLeadsWithMessages } from '../services/messageService';

export function ConversationPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const prospectId = searchParams.get('prospect');
  const { messages, loading, send, remove } = useConversation(prospectId);
  const [leads, setLeads] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCampaign, setSelectedCampaign] = useState(null);

  useEffect(() => {
    getLeadsWithMessages().then(setLeads).catch(console.error);
  }, []);

  const campaigns = useMemo(() => {
    const names = new Set(leads.map(l => l.campaigns?.name).filter(Boolean));
    return Array.from(names).sort();
  }, [leads]);

  const filteredLeads = useMemo(() => {
    let result = leads;
    if (selectedCampaign) {
      result = result.filter(l => l.campaigns?.name === selectedCampaign);
    }
    if (searchTerm.trim()) {
      const term = searchTerm.trim().toLowerCase();
      result = result.filter(l =>
        (l.business_name || '').toLowerCase().includes(term) ||
        (l.name || '').toLowerCase().includes(term) ||
        (l.phone || '').includes(term)
      );
    }
    return result;
  }, [leads, searchTerm, selectedCampaign]);

  const prospect = filteredLeads.find(l => l.id === prospectId);

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 flex min-h-0">
        <div className="w-80 shrink-0 bg-white border-r border-slate-200 flex flex-col">
          <div className="px-3 pt-3 pb-2 border-b border-slate-100 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">Prospectos</h3>
              <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{filteredLeads.length}</span>
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Buscar prospecto..."
                className="w-full pl-8 pr-8 py-1.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none transition-shadow"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {campaigns.length > 0 && (
              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                <button
                  type="button"
                  onClick={() => setSelectedCampaign(null)}
                  className={`shrink-0 px-2.5 py-1 text-xs rounded-full transition-colors ${
                    !selectedCampaign
                      ? 'bg-violet-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Todas
                </button>
                {campaigns.map(name => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setSelectedCampaign(name)}
                    className={`shrink-0 px-2.5 py-1 text-xs rounded-full transition-colors ${
                      selectedCampaign === name
                        ? 'bg-violet-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
            {filteredLeads.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center px-3">
                <p className="text-sm text-slate-400">No se encontraron prospectos</p>
              </div>
            ) : (
              filteredLeads.map(lead => (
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
              ))
            )}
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
