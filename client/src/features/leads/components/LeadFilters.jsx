import { useState, useEffect, useRef } from 'react';
import { PROSPECT_STATUS } from '../../../shared/utils/constants';
import { useCampaignStore } from '../../campaigns/stores/campaignStore';

export function LeadFilters({ filters, onChange }) {
  const [local, setLocal] = useState(filters);
  const timerRef = useRef(null);
  const campaigns = useCampaignStore((s) => s.campaigns);
  const fetchCampaigns = useCampaignStore((s) => s.fetchCampaigns);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  useEffect(() => {
    setLocal(filters);
  }, [filters]);

  function handleChange(key, value) {
    const updated = { ...local, [key]: value || undefined };
    setLocal(updated);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      onChange(updated);
    }, key === 'search' ? 300 : 0);
  }

  return (
    <div className="flex flex-wrap gap-3 items-center">
      <div className="relative">
        <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          placeholder="Buscar nombre, negocio o teléfono..."
          value={local.search || ''}
          onChange={e => handleChange('search', e.target.value)}
          className="pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-violet-500 outline-none w-64 transition-shadow"
        />
      </div>
      <select
        value={local.status || ''}
        onChange={e => handleChange('status', e.target.value)}
        className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-violet-500 outline-none transition-shadow"
      >
        <option value="">Todos los estados</option>
        {Object.values(PROSPECT_STATUS).map(s => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <select
        value={local.source || ''}
        onChange={e => handleChange('source', e.target.value)}
        className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-violet-500 outline-none transition-shadow"
      >
        <option value="">Todas las fuentes</option>
        <option value="google_maps">Google Maps</option>
        <option value="linkedin">LinkedIn</option>
      </select>
      <select
        value={local.campaign_id || ''}
        onChange={e => handleChange('campaign_id', e.target.value)}
        className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-violet-500 outline-none transition-shadow"
      >
        <option value="">Todas las campañas</option>
        {campaigns.map((c) => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>
    </div>
  );
}
