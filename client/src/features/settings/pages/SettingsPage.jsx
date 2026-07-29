import { useState, useEffect } from 'react';
import { useSettings } from '../hooks/useSettings';
import { useNavigate } from 'react-router-dom';
import { ApifyConfig, AIConfig } from '../components/ConfigForms';
import { Button } from '../../../shared/components/Button';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { useUIStore } from '../../../shared/stores/uiStore';
import { MessageCircle, Save } from 'lucide-react';

export function SettingsPage() {
  const navigate = useNavigate();
  const { settings, loading, saving, save } = useSettings();
  const [form, setForm] = useState({});
  const addToast = useUIStore((s) => s.addToast);

  useEffect(() => {
    if (settings) setForm(settings);
  }, [settings]);

  function updateField(key, value) {
    setForm(prev => ({ ...prev, [key]: value }));
  }

  async function handleSave() {
    try {
      const changed = {};
      if (form.apify_api_key && form.apify_api_key !== settings?.apify_api_key) changed.apify_api_key = form.apify_api_key;
      if (form.openai_api_key && form.openai_api_key !== settings?.openai_api_key) changed.openai_api_key = form.openai_api_key;
      if (form.admin_phone !== settings?.admin_phone) changed.admin_phone = form.admin_phone;

      if (Object.keys(changed).length === 0) {
        addToast('No hay cambios para guardar', 'info');
        return;
      }

      await save(changed);
      addToast('Configuración guardada', 'success');
    } catch (err) {
      addToast('Error al guardar: ' + err.message, 'error');
    }
  }

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Configuración</h1>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6">
        <ApifyConfig config={form} onChange={updateField} />
        <hr className="border-slate-200" />
        <div>
          <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
            WhatsApp
          </h3>
          <p className="text-sm text-slate-600 mb-4">Conecta un número de WhatsApp para enviar mensajes desde la aplicación.</p>
          <div className="space-y-3 mb-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Tu número personal (notificaciones)</label>
              <input
                type="text"
                value={form.admin_phone || ''}
                onChange={e => updateField('admin_phone', e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-violet-500 outline-none transition-shadow"
                placeholder="521234567890"
              />
              <p className="text-xs text-slate-400 mt-1.5">Recibirás notificaciones aquí cuando un prospecto interesado responda</p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => navigate('/whatsapp')}>
            <MessageCircle className="w-4 h-4" /> Ir a conectar WhatsApp
          </Button>
        </div>
        <hr className="border-slate-200" />
        <AIConfig config={form} onChange={updateField} />
        <hr className="border-slate-200" />
        <Button onClick={handleSave} disabled={saving}>
          {saving ? 'Guardando...' : <><Save className="w-4 h-4" /> Guardar configuración</>}
        </Button>
      </div>
    </div>
  );
}
