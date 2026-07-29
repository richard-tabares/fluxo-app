import { useState, useEffect } from 'react';
import { Modal } from '../../../shared/components/Modal';
import { Button } from '../../../shared/components/Button';
import { PROSPECT_STATUS, SOURCE_LABELS } from '../../../shared/utils/constants';
import { useCampaignStore } from '../../campaigns/stores/campaignStore';
import { Save, X } from 'lucide-react';

export function AddLeadModal({ open, onClose, onCreated, defaultCampaignId }) {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    business_name: '',
    address: '',
    website: '',
    source: 'manual',
    status: PROSPECT_STATUS.NEW,
    tags: '',
    campaign_id: defaultCampaignId || '',
  });
  const [saving, setSaving] = useState(false);
  const fetchCampaigns = useCampaignStore((s) => s.fetchCampaigns);
  const campaigns = useCampaignStore((s) => s.campaigns);

  useEffect(() => {
    if (open && !defaultCampaignId) fetchCampaigns();
  }, [open, defaultCampaignId, fetchCampaigns]);

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        tags: form.tags
          ? form.tags.split(',').map((t) => t.trim()).filter(Boolean)
          : [],
        campaign_id: form.campaign_id || null,
      };
      await onCreated(payload);
      setForm({
        name: '',
        phone: '',
        email: '',
        business_name: '',
        address: '',
        website: '',
        source: 'manual',
        status: PROSPECT_STATUS.NEW,
        tags: '',
        campaign_id: defaultCampaignId || '',
      });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Agregar Lead Manual">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Nombre</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-shadow text-sm"
              placeholder="Juan Pérez"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Teléfono</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-shadow text-sm"
              placeholder="+521234567890"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-shadow text-sm"
            placeholder="cliente@ejemplo.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Negocio</label>
          <input
            type="text"
            value={form.business_name}
            onChange={(e) => updateField('business_name', e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-shadow text-sm"
            placeholder="Nombre del negocio"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Dirección</label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => updateField('address', e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-shadow text-sm"
            placeholder="Dirección completa"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Sitio web</label>
          <input
            type="url"
            value={form.website}
            onChange={(e) => updateField('website', e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-shadow text-sm"
            placeholder="https://ejemplo.com"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Fuente</label>
            <select
              value={form.source}
              onChange={(e) => updateField('source', e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-shadow text-sm"
            >
              {Object.entries(SOURCE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          {!defaultCampaignId && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Campaña</label>
              <select
                value={form.campaign_id}
                onChange={(e) => updateField('campaign_id', e.target.value)}
                className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-shadow text-sm"
              >
                <option value="">Sin campaña</option>
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Etiquetas</label>
          <input
            type="text"
            value={form.tags}
            onChange={(e) => updateField('tags', e.target.value)}
            className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none transition-shadow text-sm"
            placeholder="vip, interesado, cordobes"
          />
          <p className="text-xs text-slate-400 mt-1">Separadas por coma</p>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            <X className="w-4 h-4" /> Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Guardando...' : <><Save className="w-4 h-4" /> Guardar Lead</>}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
