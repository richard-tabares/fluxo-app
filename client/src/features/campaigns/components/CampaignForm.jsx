import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../../shared/components/Button';
import { LocationAutocomplete } from '../../../shared/components/LocationAutocomplete';
import { useCampaignStore } from '../stores/campaignStore';
import { generateTemplate } from '../services/campaignService';
import { useUIStore } from '../../../shared/stores/uiStore';

export function CampaignForm({ initial, onSave }) {
  const navigate = useNavigate();
  const storeCreate = useCampaignStore((s) => s.create);
  const [form, setForm] = useState(initial || {
    name: '',
    search_config: {
      searchStrings: [''],
      maxResults: 50,
      location: '',
    },
    message_template: '',
    schedule_config: {
      frequency: 'daily',
      timeWindow: { start: '09:00', end: '18:00' },
      days: ['mon', 'tue', 'wed', 'thu', 'fri'],
    },
    message_config: {
      dailyLimit: 100,
      delayMinMinutes: 3,
      delayMaxMinutes: 6,
      delayBetweenSameLead: 60,
      aiAutoStatusChange: true,
    },
  });
  const [saving, setSaving] = useState(false);
  const [tone, setTone] = useState('professional');
  const [aiLoading, setAiLoading] = useState(false);
  const addToast = useUIStore((s) => s.addToast);

  function updateField(key, value) {
    setForm(prev => ({ ...prev, [key]: value }));
  }

  function updateSearchConfig(key, value) {
    setForm(prev => ({
      ...prev,
      search_config: { ...prev.search_config, [key]: value },
    }));
  }

  function updateMessageConfig(key, value) {
    setForm(prev => ({
      ...prev,
      message_config: { ...prev.message_config, [key]: value },
    }));
  }

  function addSearchString() {
    setForm(prev => ({
      ...prev,
      search_config: { ...prev.search_config, searchStrings: [...prev.search_config.searchStrings, ''] },
    }));
  }

  function updateSearchString(index, value) {
    const strings = [...form.search_config.searchStrings];
    strings[index] = value;
    setForm(prev => ({ ...prev, search_config: { ...prev.search_config, searchStrings: strings } }));
  }

  function removeSearchString(index) {
    const strings = form.search_config.searchStrings.filter((_, i) => i !== index);
    setForm(prev => ({ ...prev, search_config: { ...prev.search_config, searchStrings: strings } }));
  }

  async function handleImprove() {
    const instructions = form.message_template.trim() || 'Genera un template de prospección B2B personalizable con placeholders';
    setAiLoading(true);
    try {
      const data = await generateTemplate(instructions, tone);
      if (data?.template) {
        updateField('message_template', data.template);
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
    setSaving(true);
    try {
      const validStrings = form.search_config.searchStrings.filter(s => s.trim());
      if (onSave) {
        await onSave({
          ...form,
          search_config: { ...form.search_config, searchStrings: validStrings },
        });
      } else {
        const campaign = await storeCreate({
          ...form,
          search_config: { ...form.search_config, searchStrings: validStrings },
        });
        navigate(`/campaigns/${campaign.id}`);
      }
    } catch (err) {
      console.error('Error creating campaign:', err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de la campaña</label>
        <input
          type="text"
          value={form.name}
          onChange={e => updateField('name', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
          placeholder="Ej: Clientes restaurantes CDMX"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Palabras clave de búsqueda</label>
        {form.search_config.searchStrings.map((str, i) => (
          <div key={i} className="flex gap-2 mb-2">
            <input
              type="text"
              value={str}
              onChange={e => updateSearchString(i, e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              placeholder="Ej: restaurantes italianos"
            />
            {form.search_config.searchStrings.length > 1 && (
              <button type="button" onClick={() => removeSearchString(i)} className="text-red-500 hover:text-red-700 px-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            )}
          </div>
        ))}
        <button type="button" onClick={addSearchString} className="text-sm text-indigo-600 hover:text-indigo-500">
          + Agregar otra palabra clave
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ubicación</label>
          <LocationAutocomplete
            value={form.search_config.location}
            onChange={val => updateSearchConfig('location', val)}
            placeholder="Ej: Remedios, Antioquia"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Máximo resultados</label>
          <input
            type="number"
            value={form.search_config.maxResults}
            onChange={e => updateSearchConfig('maxResults', parseInt(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            min={1}
            max={500}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Template de mensaje</label>
        <textarea
          value={form.message_template}
          onChange={e => updateField('message_template', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
          rows={4}
          placeholder="Hola {{name}}, vi que tienes {{business_name}}..."
        />
        <p className="text-xs text-gray-400 mt-1">Usa {'{{name}}'} y {'{{business_name}}'} para personalizar</p>
        <div className="flex items-center gap-2 mt-2">
          <Button type="button" size="sm" variant="secondary" onClick={handleImprove} disabled={aiLoading}>
            {aiLoading ? 'Mejorando...' : '✨ Mejorar'}
          </Button>
          <select
            value={tone}
            onChange={e => setTone(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="professional">Profesional</option>
            <option value="casual">Casual</option>
            <option value="formal">Formal</option>
          </select>
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className="font-semibold text-gray-900 mb-4">Configuración de envío</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Límite de mensajes por día</label>
            <input
              type="number"
              value={form.message_config.dailyLimit}
              onChange={e => updateMessageConfig('dailyLimit', parseInt(e.target.value) || 0)}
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
                value={form.message_config.delayMinMinutes}
                onChange={e => updateMessageConfig('delayMinMinutes', parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                min={1}
                max={60}
              />
              <span className="text-gray-400">a</span>
              <input
                type="number"
                value={form.message_config.delayMaxMinutes}
                onChange={e => updateMessageConfig('delayMaxMinutes', parseInt(e.target.value) || 0)}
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
              value={form.message_config.delayBetweenSameLead}
              onChange={e => updateMessageConfig('delayBetweenSameLead', parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              min={1}
              max={1440}
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.message_config.aiAutoStatusChange}
                onChange={e => updateMessageConfig('aiAutoStatusChange', e.target.checked)}
                className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
              />
              <span className="text-sm font-medium text-gray-700">Cambiar estado automático con IA</span>
            </label>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? 'Guardando...' : (initial ? 'Actualizar campaña' : 'Crear campaña')}
        </Button>
        <Button type="button" variant="secondary" onClick={() => navigate('/campaigns')}>
          Cancelar
        </Button>
      </div>

    </form>
  );
}
