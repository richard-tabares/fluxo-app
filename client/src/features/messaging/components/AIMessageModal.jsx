import { useState } from 'react';
import { Modal } from '../../../shared/components/Modal';
import { Button } from '../../../shared/components/Button';
import { generateAIMessage } from '../services/messageService';
import { useUIStore } from '../../../shared/stores/uiStore';
import { Sparkles, Send } from 'lucide-react';

export function AIMessageModal({ open, onClose, selectedLead, onSend }) {
  const [template, setTemplate] = useState('');
  const [tone, setTone] = useState('professional');
  const [aiMessage, setAiMessage] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const addToast = useUIStore((s) => s.addToast);

  async function handleGenerateAI() {
    if (!selectedLead) return;
    setAiLoading(true);
    setAiMessage('');
    try {
      const result = await generateAIMessage(
        selectedLead.id,
        template || 'Hola {{business_name}}, queremos ofrecerte nuestros servicios...',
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

  function handleClose() {
    setTemplate('');
    setAiMessage('');
    setTone('professional');
    onClose();
  }

  return (
    <Modal open={open} onClose={handleClose} title="Generar mensaje con IA">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Template base</label>
          <textarea
            value={template}
            onChange={e => setTemplate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            rows={3}
            placeholder="Hola {{business_name}}, tenemos una propuesta..."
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
          {aiLoading ? 'Generando...' : <><Sparkles className="w-4 h-4" /> Generar mensaje</>}
        </Button>
        {aiMessage && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mensaje generado</label>
            <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-800">{aiMessage}</div>
            <Button size="sm" className="mt-2" onClick={async () => {
              try {
                await onSend(aiMessage, true);
                handleClose();
              } catch (err) {
                addToast(err.response?.data?.message || 'Error al enviar mensaje', 'error');
              }
            }}>
              <Send className="w-4 h-4" /> Usar este mensaje
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}
