export const PROSPECT_STATUS = {
  NEW: 'new',
  CONTACTED: 'contacted',
  RESPONDED: 'responded',
  QUALIFIED: 'qualified',
  LOST: 'lost',
};

export const PROSPECT_STATUS_LABELS = {
  [PROSPECT_STATUS.NEW]: { label: 'Nuevo', color: 'bg-slate-100 text-slate-700' },
  [PROSPECT_STATUS.CONTACTED]: { label: 'Contactado', color: 'bg-blue-100 text-blue-700' },
  [PROSPECT_STATUS.RESPONDED]: { label: 'Respondió', color: 'bg-amber-100 text-amber-700' },
  [PROSPECT_STATUS.QUALIFIED]: { label: 'Calificado', color: 'bg-emerald-100 text-emerald-700' },
  [PROSPECT_STATUS.LOST]: { label: 'Perdido', color: 'bg-rose-100 text-rose-700' },
};

export const CAMPAIGN_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  PAUSED: 'paused',
  COMPLETED: 'completed',
};

export const CAMPAIGN_STATUS_LABELS = {
  [CAMPAIGN_STATUS.DRAFT]: { label: 'Borrador', color: 'bg-slate-100 text-slate-700' },
  [CAMPAIGN_STATUS.ACTIVE]: { label: 'Activa', color: 'bg-emerald-100 text-emerald-700' },
  [CAMPAIGN_STATUS.PAUSED]: { label: 'Pausada', color: 'bg-amber-100 text-amber-700' },
  [CAMPAIGN_STATUS.COMPLETED]: { label: 'Completada', color: 'bg-blue-100 text-blue-700' },
};

export const MESSAGE_STATUS_LABELS = {
  sending:   { label: 'Enviando',   color: 'text-amber-500' },
  pending:   { label: 'Pendiente',  color: 'text-slate-400' },
  sent:      { label: 'Enviado',    color: 'text-violet-400' },
  delivered: { label: 'Entregado',  color: 'text-emerald-500' },
  read:      { label: 'Leído',      color: 'text-blue-500' },
  failed:    { label: 'Fallido',    color: 'text-rose-500' },
};

export const SOURCE_LABELS = {
  google_maps: 'Google Maps',
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  manual: 'Manual',
  apify_import: 'Importación Apify',
};
