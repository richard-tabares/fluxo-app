import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal } from '../../../shared/components/Modal';
import { Button } from '../../../shared/components/Button';
import { useCampaignStore } from '../stores/campaignStore';
import { generateTemplate } from '../services/campaignService';
import { useUIStore } from '../../../shared/stores/uiStore';

export function ImportCampaignModal({ open, onClose }) {
  const navigate = useNavigate();
  const importFromJson = useCampaignStore((s) => s.importFromJson);
  const addToast = useUIStore((s) => s.addToast);
  const fileInputRef = useRef();

  const [name, setName] = useState('');
  const [file, setFile] = useState(null);
  const [parsedProspects, setParsedProspects] = useState(null);
  const [parsedFields, setParsedFields] = useState([]);
  const [saving, setSaving] = useState(false);

  const [messageTemplate, setMessageTemplate] = useState('');
  const [tone, setTone] = useState('professional');
  const [aiLoading, setAiLoading] = useState(false);

  const [dailyLimit, setDailyLimit] = useState(100);
  const [delayMinMinutes, setDelayMinMinutes] = useState(3);
  const [delayMaxMinutes, setDelayMaxMinutes] = useState(6);
  const [delayBetweenSameLead, setDelayBetweenSameLead] = useState(60);
  const [aiAutoStatusChange, setAiAutoStatusChange] = useState(true);

  function handleFileSelect(e) {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        const arr = Array.isArray(data) ? data : (data.items || data.results || data.data || []);
        if (!Array.isArray(arr) || arr.length === 0) {
          addToast('El JSON no contiene un array de prospectos válido', 'error');
          return;
        }
        setParsedProspects(arr);
        const fields = [...new Set(arr.flatMap(Object.keys))];
        setParsedFields(fields);
      } catch {
        addToast('Error al parsear el archivo JSON', 'error');
      }
    };
    reader.readAsText(selected);
  }

  async function handleImprove() {
    const instructions = messageTemplate.trim() || 'Genera un template de prospección B2B personalizable con placeholders';
    setAiLoading(true);
    try {
      const data = await generateTemplate(instructions, tone);
      if (data?.template) {
        setMessageTemplate(data.template);
        addToast('Template mejorado con IA', 'success');
      } else {
        addToast('La IA no generó un template. Intenta de nuevo.', 'warning');
      }
    } catch (err) {
      addToast('Error: ' + (err.response?.data?.error || err.message), 'error');
    } finally {
      setAiLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) {
      addToast('El nombre de la campaña es requerido', 'error');
      return;
    }
    if (!parsedProspects) {
      addToast('Debes seleccionar un archivo JSON válido', 'error');
      return;
    }

    setSaving(true);
    try {
      const result = await importFromJson({
        name: name.trim(),
        prospects: parsedProspects,
        message_template: messageTemplate || null,
        message_config: {
          dailyLimit,
          delayMinMinutes,
          delayMaxMinutes,
          delayBetweenSameLead,
          aiAutoStatusChange,
        },
      });
      addToast(`${result.importedCount} prospectos importados correctamente`, 'success');
      onClose();
      navigate(`/campaigns/${result.campaign.id}`);
    } catch (err) {
      addToast('Error: ' + (err.response?.data?.error || err.message), 'error');
    } finally {
      setSaving(false);
    }
  }

  function resetForm() {
    setName('');
    setFile(null);
    setParsedProspects(null);
    setParsedFields([]);
    setMessageTemplate('');
    setTone('professional');
    setDailyLimit(100);
    setDelayMinMinutes(3);
    setDelayMaxMinutes(6);
    setDelayBetweenSameLead(60);
    setAiAutoStatusChange(true);
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  return (
    <Modal open={open} onClose={handleClose} title="Importar JSON de Apify">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de la campaña</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="Ej: Clientes restaurantes CDMX"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Archivo JSON (Apify)</label>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileSelect}
            className="hidden"
          />
          <div
            className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:border-indigo-400 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            {file ? (
              <p className="text-sm text-indigo-600 font-medium">{file.name}</p>
            ) : (
              <div className="text-gray-500">
                <svg className="w-8 h-8 mx-auto mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="text-sm">Haz clic para seleccionar el archivo</p>
                <p className="text-xs text-gray-400 mt-1">JSON exportado de Apify</p>
              </div>
            )}
          </div>
        </div>

        {parsedProspects && (
          <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-700">
            <p className="font-medium text-gray-900">Vista previa</p>
            <p><span className="font-medium">{parsedProspects.length}</span> prospectos detectados</p>
            {parsedFields.length > 0 && (
              <p className="text-xs text-gray-500 mt-1">
                Campos: {parsedFields.join(', ')}
              </p>
            )}
            {parsedProspects.length > 0 && (
              <details className="mt-2">
                <summary className="text-xs text-indigo-600 cursor-pointer">Ver primer registro</summary>
                <pre className="text-xs bg-white p-2 rounded border mt-1 overflow-x-auto max-h-32">
                  {JSON.stringify(parsedProspects[0], null, 2)}
                </pre>
              </details>
            )}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Template de mensaje</label>
          <textarea
            value={messageTemplate}
            onChange={(e) => setMessageTemplate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            rows={3}
            placeholder="Hola {{business_name}}, vi que tienes..."
          />
          <p className="text-xs text-gray-400 mt-1">Usa {'{{business_name}}'} y {'{{name}}'} para personalizar</p>
          <div className="flex items-center gap-2 mt-2">
            <Button type="button" size="sm" variant="secondary" onClick={handleImprove} disabled={aiLoading}>
              {aiLoading ? 'Mejorando...' : '✨ Mejorar'}
            </Button>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="professional">Profesional</option>
              <option value="casual">Casual</option>
              <option value="formal">Formal</option>
            </select>
          </div>
        </div>

        <div className="border-t pt-4">
          <h3 className="font-semibold text-gray-900 mb-3">Configuración de envío</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Límite de mensajes por día</label>
              <input
                type="number"
                value={dailyLimit}
                onChange={(e) => setDailyLimit(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                min={1}
                max={1000}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tiempo entre mensajes (minutos, aleatorio)</label>
              <div className="flex gap-2 items-center">
                <input
                  type="number"
                  value={delayMinMinutes}
                  onChange={(e) => setDelayMinMinutes(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  min={1}
                  max={60}
                />
                <span className="text-gray-400">a</span>
                <input
                  type="number"
                  value={delayMaxMinutes}
                  onChange={(e) => setDelayMaxMinutes(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  min={1}
                  max={60}
                />
                <span className="text-sm text-gray-500">min</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tiempo entre mensajes al mismo lead (minutos)</label>
              <input
                type="number"
                value={delayBetweenSameLead}
                onChange={(e) => setDelayBetweenSameLead(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                min={1}
                max={1440}
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={aiAutoStatusChange}
                  onChange={(e) => setAiAutoStatusChange(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                />
                <span className="text-sm font-medium text-gray-700">Cambiar estado automático con IA</span>
              </label>
            </div>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={saving || !parsedProspects}>
            {saving ? 'Importando...' : 'Importar'}
          </Button>
          <Button type="button" variant="secondary" onClick={handleClose}>
            Cancelar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
