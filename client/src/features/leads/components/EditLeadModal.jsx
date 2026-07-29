import { useState } from 'react';
import { Modal } from '../../../shared/components/Modal';
import { Button } from '../../../shared/components/Button';
import { useLeadStore } from '../stores/leadStore';
import { useUIStore } from '../../../shared/stores/uiStore';
import { X, Plus, Save } from 'lucide-react';

export function EditLeadModal({ open, onClose, lead, onUpdate }) {
  const updateLead = useLeadStore((s) => s.updateLead);
  const addToast = useUIStore((s) => s.addToast);

  const [form, setForm] = useState({
    name: lead?.name || '',
    phone: lead?.phone || '',
    email: lead?.email || '',
    business_name: lead?.business_name || '',
    address: lead?.address || '',
    website: lead?.website || '',
    score: lead?.score ?? 0,
    tags: lead?.tags || [],
  });
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);

  function updateField(key, value) {
    setForm(prev => ({ ...prev, [key]: value }));
  }

  function addTag() {
    const tag = tagInput.trim();
    if (!tag || form.tags.includes(tag)) return;
    updateField('tags', [...form.tags, tag]);
    setTagInput('');
  }

  function removeTag(tag) {
    updateField('tags', form.tags.filter(t => t !== tag));
  }

  function handleTagKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      const updated = await updateLead(lead.id, {
        name: form.name || null,
        phone: form.phone || null,
        email: form.email || null,
        business_name: form.business_name || null,
        address: form.address || null,
        website: form.website || null,
        score: form.score,
        tags: form.tags,
      });
      onUpdate(updated);
      addToast('Lead actualizado', 'success');
      onClose();
    } catch (err) {
      addToast('Error al actualizar: ' + (err.response?.data?.error || err.message), 'error');
    } finally {
      setSaving(false);
    }
  }

  function handleClose() {
    setForm({
      name: lead?.name || '',
      phone: lead?.phone || '',
      email: lead?.email || '',
      business_name: lead?.business_name || '',
      address: lead?.address || '',
      website: lead?.website || '',
      score: lead?.score ?? 0,
      tags: lead?.tags || [],
    });
    setTagInput('');
    onClose();
  }

  return (
    <Modal open={open} onClose={handleClose} title="Editar lead">
      <div className="space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-4">
          <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
            Información de contacto
          </h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Nombre</label>
              <input
                type="text"
                value={form.name}
                onChange={e => updateField('name', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-violet-500 transition-shadow"
                placeholder="Nombre del contacto"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Teléfono</label>
              <input
                type="text"
                value={form.phone}
                onChange={e => updateField('phone', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-violet-500 transition-shadow"
                placeholder="+57 300 123 4567"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => updateField('email', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-violet-500 transition-shadow"
                placeholder="correo@ejemplo.com"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Negocio</label>
              <input
                type="text"
                value={form.business_name}
                onChange={e => updateField('business_name', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-violet-500 transition-shadow"
                placeholder="Nombre del negocio"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-slate-500 mb-1">Dirección</label>
              <input
                type="text"
                value={form.address}
                onChange={e => updateField('address', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-violet-500 transition-shadow"
                placeholder="Dirección completa"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-slate-500 mb-1">Sitio web</label>
              <input
                type="url"
                value={form.website}
                onChange={e => updateField('website', e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-violet-500 transition-shadow"
                placeholder="https://ejemplo.com"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-4">
          <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
            Prospección
          </h4>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Score (0-100)</label>
            <input
              type="number"
              value={form.score}
              onChange={e => updateField('score', Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-violet-500 transition-shadow"
              min={0}
              max={100}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Tags</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {form.tags.map(tag => (
                <span key={tag} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700">
                  {tag}
                  <button type="button" onClick={() => removeTag(tag)} className="text-slate-400 hover:text-rose-500 transition-colors">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-violet-500 transition-shadow"
                placeholder="Agregar tag..."
              />
              <button
                type="button"
                onClick={addTag}
                className="px-3 py-2 text-sm text-violet-600 hover:text-violet-700 border border-violet-200 rounded-lg hover:bg-violet-50 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={handleClose}>
            <X className="w-4 h-4" /> Cancelar
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Guardando...' : <><Save className="w-4 h-4" /> Guardar cambios</>}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
