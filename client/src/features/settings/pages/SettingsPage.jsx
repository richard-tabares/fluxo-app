import { useState, useEffect } from 'react';
import { useSettings } from '../hooks/useSettings';
import { useNavigate } from 'react-router-dom';
import { ApifyConfig, AIConfig } from '../components/ConfigForms';
import { Button } from '../../../shared/components/Button';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';

export function SettingsPage() {
  const navigate = useNavigate();
  const { settings, loading, saving, save } = useSettings();
  const [form, setForm] = useState({});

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
        alert('No hay cambios para guardar');
        return;
      }

      await save(changed);
      alert('Configuración guardada');
    } catch (err) {
      alert('Error al guardar: ' + err.message);
    }
  }

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900">Configuración</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
        <ApifyConfig config={form} onChange={updateField} />
        <hr />
        <div>
          <h3 className="font-semibold text-gray-900 mb-3">WhatsApp</h3>
          <p className="text-sm text-gray-600 mb-3">Conecta un número de WhatsApp para enviar mensajes desde la aplicación.</p>
          <div className="space-y-3 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tu número personal (notificaciones)</label>
              <input
                type="text"
                value={form.admin_phone || ''}
                onChange={e => updateField('admin_phone', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="521234567890"
              />
              <p className="text-xs text-gray-400 mt-1">Recibirás notificaciones aquí cuando un prospecto interesado responda</p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => navigate('/whatsapp')}>
            Ir a conectar WhatsApp
          </Button>
        </div>
        <hr />
        <AIConfig config={form} onChange={updateField} />
        <hr />
        <Button onClick={handleSave} disabled={saving}>
          {saving ? 'Guardando...' : 'Guardar configuración'}
        </Button>
      </div>
    </div>
  );
}
