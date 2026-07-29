import { useState, useRef, useEffect, memo } from 'react';
import { Button } from '../../../shared/components/Button';
import { MESSAGE_STATUS_LABELS } from '../../../shared/utils/constants';
import { generateAIMessage } from '../services/messageService';
import { useUIStore } from '../../../shared/stores/uiStore';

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

export const ChatView = memo(function ChatView({ messages, onSend, prospectName, prospectId }) {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [tone, setTone] = useState('professional');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiGenerated, setAiGenerated] = useState(false);
  const scrollRef = useRef(null);
  const addToast = useUIStore((s) => s.addToast);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  async function handleImprove() {
    if (!prospectId) return;
    const template = input.trim() || 'Escribe un mensaje personalizado y natural para este prospecto';
    setAiLoading(true);
    try {
      const data = await generateAIMessage(prospectId, template, tone);
      if (data?.message) {
        setInput(data.message);
        setAiGenerated(true);
        addToast('Mensaje generado con IA', 'success');
      } else {
        addToast('La IA no generó un mensaje. Intenta de nuevo.', 'warning');
      }
    } catch (err) {
      addToast('Error: ' + (err.response?.data?.error || err.message), 'error');
    } finally {
      setAiLoading(false);
    }
  }

  function handleInputChange(e) {
    setInput(e.target.value);
    if (aiGenerated) setAiGenerated(false);
  }

  async function handleSend(e) {
    e.preventDefault();
    if (!input.trim()) return;
    setSending(true);
    try {
      await onSend(input, aiGenerated);
      setInput('');
      setAiGenerated(false);
    } catch (err) {
      addToast('Error al enviar: ' + (err.response?.data?.error || err.message), 'error');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-xl shadow-sm border border-slate-200">
      {prospectName && (
        <div className="px-5 py-3.5 border-b border-slate-200 font-medium text-slate-900 bg-slate-50/50 rounded-t-xl flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          {prospectName}
        </div>
      )}

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-3">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <svg className="w-12 h-12 text-slate-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <p className="text-sm text-slate-400">No hay mensajes aún. Envía el primero.</p>
          </div>
        )}
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.direction === 'outbound' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[70%] px-4 py-2.5 text-sm leading-relaxed ${
                msg.direction === 'outbound'
                  ? 'bg-gradient-to-br from-violet-600 to-violet-700 text-white rounded-2xl rounded-br-sm'
                  : 'bg-slate-100 text-slate-900 rounded-2xl rounded-bl-sm'
              }`}
            >
              <p>{msg.content}</p>
              <p className={`text-xs mt-1.5 flex items-center gap-1.5 ${msg.direction === 'outbound' ? 'text-violet-200' : 'text-slate-400'}`}>
                <span>{formatTime(msg)}</span>
                {msg.direction === 'outbound' && msg.status && (
                  <span className={`inline-flex items-center gap-0.5 ${MESSAGE_STATUS_LABELS[msg.status]?.color || ''}`}>
                    <span className="text-[8px]">●</span>
                    {MESSAGE_STATUS_LABELS[msg.status]?.label || msg.status}
                  </span>
                )}
              </p>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSend} className="border-t border-slate-200 p-4 space-y-2 bg-slate-50/50 rounded-b-xl">
        <textarea
          value={input}
          onChange={handleInputChange}
          className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none text-sm resize-none transition-shadow"
          rows={2}
          placeholder="Escribe un mensaje..."
          disabled={sending}
        />
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={handleImprove} disabled={aiLoading || !prospectId} type="button">
            {aiLoading ? 'Mejorando...' : '✨ Mejorar'}
          </Button>
          <select
            value={tone}
            onChange={e => setTone(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-violet-500 transition-shadow"
          >
            <option value="professional">Profesional</option>
            <option value="casual">Casual</option>
            <option value="formal">Formal</option>
          </select>
          <div className="flex-1" />
          <Button type="submit" size="sm" disabled={sending || !input.trim()}>
            {sending ? 'Enviando...' : 'Enviar'}
          </Button>
        </div>
      </form>
    </div>
  );
});
