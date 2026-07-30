import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../../shared/components/Button';
import { LocationAutocomplete } from '../../../shared/components/LocationAutocomplete';
import { useCampaignStore } from '../stores/campaignStore';
import { generateTemplate, uploadCampaignImage, deleteCampaignImage } from '../services/campaignService';
import { useUIStore } from '../../../shared/stores/uiStore';
import { X, Sparkles, Plus, Save, Image as ImageIcon, Trash2 } from 'lucide-react';

export function CampaignForm({ initial, onSave }) {
  const navigate = useNavigate();
  const storeCreate = useCampaignStore((s) => s.create);
  const defaults = {
    name: '',
    message_template: '',
    images: [],
    ai_enabled: true,
    search_config: { searchStrings: [''], maxResults: 50, location: '' },
    schedule_config: { frequency: 'daily', timeWindow: { start: '09:00', end: '18:00' }, days: ['mon', 'tue', 'wed', 'thu', 'fri'] },
    message_config: { dailyLimit: 100, delayMinMinutes: 3, delayMaxMinutes: 6, delayBetweenSameLead: 60, aiAutoStatusChange: true },
  };

  const [form, setForm] = useState({
    ...defaults,
    ...initial,
    search_config: { ...defaults.search_config, ...(initial?.search_config || {}) },
    schedule_config: { ...defaults.schedule_config, ...(initial?.schedule_config || {}) },
    message_config: { ...defaults.message_config, ...(initial?.message_config || {}) },
    images: initial?.images || [],
  });
  const [saving, setSaving] = useState(false);
  const [tone, setTone] = useState('professional');
  const [aiLoading, setAiLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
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

  async function handleUploadImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      addToast('Solo se permiten imágenes', 'error');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      addToast('La imagen no puede superar los 10MB', 'error');
      return;
    }

    if (!initial?.id) {
      addToast('Guarda la campaña primero para poder subir imágenes', 'warning');
      return;
    }

    setUploadingImage(true);
    try {
      const data = await uploadCampaignImage(initial.id, file);
      updateField('images', data.images);
      addToast('Imagen subida correctamente', 'success');
    } catch (err) {
      addToast('Error al subir imagen: ' + (err.response?.data?.error || err.message), 'error');
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleDeleteImage(index) {
    if (!initial?.id) {
      return;
    }
    try {
      const data = await deleteCampaignImage(initial.id, index);
      updateField('images', data.images);
      addToast('Imagen eliminada', 'success');
    } catch (err) {
      addToast('Error al eliminar imagen: ' + (err.response?.data?.error || err.message), 'error');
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
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6">
        <h3 className="font-semibold text-slate-900 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
          Información básica
        </h3>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Nombre de la campaña</label>
          <input
            type="text"
            value={form.name}
            onChange={e => updateField('name', e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-shadow text-sm"
            placeholder="Ej: Clientes restaurantes CDMX"
            required
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6">
        <h3 className="font-semibold text-slate-900 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
          Configuración de búsqueda
        </h3>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Palabras clave de búsqueda</label>
          {form.search_config.searchStrings.map((str, i) => (
            <div key={i} className="flex gap-2 mb-2">
              <input
                type="text"
                value={str}
                onChange={e => updateSearchString(i, e.target.value)}
                className="flex-1 px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-shadow text-sm"
                placeholder="Ej: restaurantes italianos"
              />
              {form.search_config.searchStrings.length > 1 && (
                <button type="button" onClick={() => removeSearchString(i)} className="text-rose-500 hover:text-rose-700 px-2 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          ))}
          <button type="button" onClick={addSearchString} className="inline-flex items-center gap-1.5 text-sm text-violet-600 hover:text-violet-700 font-medium transition-colors">
            <Plus className="w-4 h-4" /> Agregar otra palabra clave
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Ubicación</label>
            <LocationAutocomplete
              value={form.search_config.location}
              onChange={val => updateSearchConfig('location', val)}
              placeholder="Ej: Remedios, Antioquia"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Máximo resultados</label>
            <input
              type="number"
              value={form.search_config.maxResults}
              onChange={e => updateSearchConfig('maxResults', parseInt(e.target.value))}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-shadow text-sm"
              min={1}
              max={500}
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-4">
        <h3 className="font-semibold text-slate-900 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
          Template de mensaje
        </h3>
        <div>
          <textarea
            value={form.message_template}
            onChange={e => updateField('message_template', e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-shadow text-sm"
            rows={4}
            placeholder="Hola {{business_name}}, tenemos una propuesta para ti..."
          />
          <p className="text-xs text-slate-400 mt-1.5">Usa {'{{business_name}}'} para personalizar el mensaje</p>
          <div className="flex items-center gap-2 mt-3">
            <Button type="button" size="sm" variant="secondary" onClick={handleImprove} disabled={aiLoading}>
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
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-4">
        <h3 className="font-semibold text-slate-900 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
          Imágenes para la campaña
        </h3>
        <p className="text-xs text-slate-400">Las imágenes se enviarán antes del mensaje. Si hay más de una, se envían todas seguidas y luego el texto.</p>
        {!initial?.id ? (
          <p className="text-sm text-slate-400 italic">Guarda la campaña primero para agregar imágenes.</p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {form.images.map((url, i) => (
              <div key={i} className="relative group">
                <img
                  src={url}
                  alt={`Imagen ${i + 1}`}
                  className="w-24 h-24 object-cover rounded-lg border border-slate-200"
                />
                <button
                  type="button"
                  onClick={() => handleDeleteImage(i)}
                  className="absolute -top-2 -right-2 bg-rose-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <label className="w-24 h-24 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-violet-400 transition-colors bg-slate-50">
              {uploadingImage ? (
                <span className="text-xs text-slate-400">Subiendo...</span>
              ) : (
                <>
                  <ImageIcon className="w-6 h-6 text-slate-400" />
                  <span className="text-xs text-slate-400 mt-1">Subir</span>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadImage}
                className="hidden"
                disabled={uploadingImage}
              />
            </label>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6">
        <h3 className="font-semibold text-slate-900 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
          Configuración de envío
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Límite de mensajes por día</label>
            <input
              type="number"
              value={form.message_config.dailyLimit}
              onChange={e => updateMessageConfig('dailyLimit', parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-shadow text-sm"
              min={1}
              max={1000}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Tiempo entre mensajes (minutos, aleatorio)</label>
            <div className="flex gap-2 items-center">
              <input
                type="number"
                value={form.message_config.delayMinMinutes}
                onChange={e => updateMessageConfig('delayMinMinutes', parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-shadow text-sm"
                min={1}
                max={60}
              />
              <span className="text-slate-400">a</span>
              <input
                type="number"
                value={form.message_config.delayMaxMinutes}
                onChange={e => updateMessageConfig('delayMaxMinutes', parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-shadow text-sm"
                min={1}
                max={60}
              />
              <span className="text-sm text-slate-500">min</span>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Tiempo entre mensajes al mismo lead (minutos)</label>
            <input
              type="number"
              value={form.message_config.delayBetweenSameLead}
              onChange={e => updateMessageConfig('delayBetweenSameLead', parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-shadow text-sm"
              min={1}
              max={1440}
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={form.message_config.aiAutoStatusChange}
                onChange={e => updateMessageConfig('aiAutoStatusChange', e.target.checked)}
                className="w-4 h-4 text-violet-600 border-slate-300 rounded focus:ring-violet-500"
              />
              <span className="text-sm font-medium text-slate-700">Cambiar estado automático con IA</span>
            </label>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? 'Guardando...' : <><Save className="w-4 h-4" /> {initial ? 'Actualizar campaña' : 'Crear campaña'}</>}
        </Button>
        <Button type="button" variant="secondary" onClick={() => navigate(initial?.id ? `/campaigns/${initial.id}` : '/campaigns')}>
          <X className="w-4 h-4" /> Cancelar
        </Button>
      </div>

    </form>
  );
}
