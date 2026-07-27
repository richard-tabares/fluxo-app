import { useState, useRef, useEffect, memo } from 'react';
import { Button } from '../../../shared/components/Button';
import { MESSAGE_STATUS_LABELS } from '../../../shared/utils/constants';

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

export const ChatView = memo(function ChatView({ messages, onSend, prospectName }) {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  async function handleSend(e) {
    e.preventDefault();
    if (!input.trim()) return;
    setSending(true);
    try {
      await onSend(input);
      setInput('');
    } catch (err) {
      alert('Error al enviar: ' + err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-xl shadow-sm border border-gray-200">
      {prospectName && (
        <div className="px-5 py-3 border-b border-gray-200 font-medium text-gray-900">
          {prospectName}
        </div>
      )}

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-3">
        {messages.length === 0 && (
          <p className="text-sm text-gray-400 text-center mt-10">No hay mensajes aún. Envía el primero.</p>
        )}
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.direction === 'outbound' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[70%] px-4 py-2 rounded-2xl text-sm ${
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

      <form onSubmit={handleSend} className="border-t border-gray-200 p-4 flex gap-3">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
          placeholder="Escribe un mensaje..."
          disabled={sending}
        />
        <Button type="submit" size="sm" disabled={sending || !input.trim()}>
          {sending ? 'Enviando...' : 'Enviar'}
        </Button>
      </form>
    </div>
  );
});
