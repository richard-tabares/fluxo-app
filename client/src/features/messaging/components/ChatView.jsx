import { useState, useRef, useEffect, memo } from 'react';
import { Button } from '../../../shared/components/Button';
import { MESSAGE_STATUS_LABELS } from '../../../shared/utils/constants';
import { generateAIMessage, uploadImage } from '../services/messageService';
import { useUIStore } from '../../../shared/stores/uiStore';
import { MessageCircle, Sparkles, Send, Image as ImageIcon, Paperclip, MoreVertical, Trash2, X, Loader2 } from 'lucide-react';
import { ImageViewer } from '../../../shared/components/ImageViewer';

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

export const ChatView = memo(function ChatView({ messages, onSend, onDelete, prospectName, prospectId, prospectCampaignName }) {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [tone, setTone] = useState('professional');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiGenerated, setAiGenerated] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [menuMessageId, setMenuMessageId] = useState(null);
  const fileInputRef = useRef(null);
  const scrollRef = useRef(null);
  const attachRef = useRef(null);
  const addToast = useUIStore((s) => s.addToast);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (attachRef.current && !attachRef.current.contains(e.target)) {
        setShowAttachMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    function handleClick() {
      if (menuMessageId) setMenuMessageId(null);
    }
    if (menuMessageId) {
      document.addEventListener('click', handleClick, { once: true });
      return () => document.removeEventListener('click', handleClick);
    }
  }, [menuMessageId]);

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

  async function handleSelectImages(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadingImage(true);
    try {
      const uploaded = [];
      for (const file of files) {
        if (!file.type.startsWith('image/')) {
          addToast(`${file.name} no es una imagen`, 'error');
          continue;
        }
        if (file.size > 10 * 1024 * 1024) {
          addToast(`${file.name} supera los 10MB`, 'error');
          continue;
        }
        const result = await uploadImage(file);
        uploaded.push(result.url);
      }
      setSelectedImages(prev => [...prev, ...uploaded]);
      if (uploaded.length > 0) addToast(`${uploaded.length} imagen(es) subida(s)`, 'success');
    } catch (err) {
      addToast('Error al subir imagen: ' + (err.response?.data?.error || err.message), 'error');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function handleRemoveImage(index) {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  }

  async function handleSend(e) {
    e.preventDefault();
    if (!input.trim() && selectedImages.length === 0) return;
    setSending(true);
    try {
      await onSend(input, aiGenerated, selectedImages);
      setInput('');
      setAiGenerated(false);
      setSelectedImages([]);
    } catch (err) {
      addToast('Error al enviar: ' + (err.response?.data?.error || err.message), 'error');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-white">
      {prospectName && (
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/50 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
          <div className="min-w-0">
            <p className="font-medium text-slate-900 truncate">{prospectName}</p>
            {prospectCampaignName && (
              <p className="text-xs text-slate-400 truncate">{prospectCampaignName}</p>
            )}
          </div>
        </div>
      )}

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-3">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <MessageCircle className="w-12 h-12 text-slate-300 mb-3" />
            <p className="text-sm text-slate-400">No hay mensajes aún. Envía el primero.</p>
          </div>
        )}
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.direction === 'outbound' ? 'justify-end' : 'justify-start'}`}>
            <div className="max-w-[70%]">
              <div
                className={`relative group px-4 py-2.5 text-sm leading-relaxed ${
                  msg.direction === 'outbound'
                    ? 'bg-gradient-to-br from-violet-600 to-violet-700 text-white rounded-2xl rounded-br-sm'
                    : 'bg-slate-100 text-slate-900 rounded-2xl rounded-bl-sm'
                }`}
              >
              {onDelete && (
                <div className={`absolute top-1 right-1 z-10 transition-all duration-150 ${
                  menuMessageId === msg.id
                    ? 'opacity-100 visible'
                    : 'opacity-0 invisible group-hover:opacity-100 group-hover:visible'
                }`}>
                  <button
                    type="button"
                    onClick={e => { e.stopPropagation(); setMenuMessageId(menuMessageId === msg.id ? null : msg.id); }}
                    className={`p-0.5 transition-colors rounded ${
                      msg.direction === 'outbound'
                        ? 'text-white/70 hover:text-white hover:bg-black/20'
                        : 'text-slate-400 hover:text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <MoreVertical className="w-5 h-5" />
                  </button>
                  {menuMessageId === msg.id && (
                    <div className="absolute top-6 right-0 bg-white rounded-xl shadow-xl border border-slate-200 py-1 min-w-[140px] z-20 animate-fade-in">
                      <button
                        type="button"
                        onClick={async () => {
                          setMenuMessageId(null);
                          try {
                            await onDelete(msg.id);
                          } catch (err) {
                            addToast('Error al eliminar mensaje: ' + (err.response?.data?.error || err.message), 'error');
                          }
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" /> Eliminar
                      </button>
                    </div>
                  )}
                </div>
              )}
              {msg.images?.length > 0 && (
                <div className={`flex flex-wrap gap-1.5 ${msg.content ? 'mb-2' : ''}`}>
                  {msg.images.map((url, i) => (
                    <img key={i} src={url} alt="" onClick={() => setPreviewImage(url)} className="max-w-full rounded-lg max-h-48 object-cover cursor-pointer hover:opacity-90 transition-opacity" />
                  ))}
                </div>
              )}
              {msg.content && <p>{msg.content}</p>}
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
          </div>
        ))}
      </div>

      <form onSubmit={handleSend} className="border-t border-slate-200 p-4 space-y-2 bg-slate-50/50">
        {selectedImages.length > 0 && (
          <div className="flex flex-wrap gap-2 pb-2">
            {selectedImages.map((url, i) => (
              <div key={i} className="relative group">
                <img src={url} alt="" className="w-16 h-16 object-cover rounded-lg border border-slate-200" />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(i)}
                  className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity shadow"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
        <input
          type="text"
          value={input}
          onChange={handleInputChange}
          className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none text-sm transition-shadow"
          placeholder="Escribe un mensaje..."
          disabled={sending}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleSelectImages}
          className="hidden"
          disabled={uploadingImage}
        />
        <div className="flex items-center gap-2">
          <div ref={attachRef} className="relative">
            <button
              type="button"
              onClick={() => setShowAttachMenu(!showAttachMenu)}
              disabled={sending}
              className="p-2 text-slate-400 hover:text-violet-600 transition-colors disabled:opacity-50"
            >
              {uploadingImage ? <Loader2 className="w-5 h-5 animate-spin" /> : <Paperclip className="w-5 h-5" />}
            </button>
            {showAttachMenu && (
              <div className="absolute bottom-full left-0 mb-2 bg-white rounded-xl shadow-xl border border-slate-200 py-1 min-w-[160px] z-10 animate-fade-in">
                <button
                  type="button"
                  onClick={() => { fileInputRef.current?.click(); setShowAttachMenu(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <ImageIcon className="w-4 h-4" /> Imagen
                </button>
              </div>
            )}
          </div>
          <Button size="sm" variant="secondary" onClick={handleImprove} disabled={aiLoading || !prospectId} type="button">
            {aiLoading ? 'Mejorando...' : <><Sparkles className="w-4 h-4" /> Mejorar</>}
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
          <Button type="submit" size="sm" disabled={sending || (!input.trim() && selectedImages.length === 0)}>
            {sending ? 'Enviando...' : <><Send className="w-4 h-4" /> Enviar</>}
          </Button>
        </div>
      </form>
      {previewImage && <ImageViewer imageUrl={previewImage} onClose={() => setPreviewImage(null)} />}
    </div>
  );
});
