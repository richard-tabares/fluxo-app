export const PROSPECT_STATUS = {
  NEW: 'new',
  CONTACTED: 'contacted',
  RESPONDED: 'responded',
  QUALIFIED: 'qualified',
  LOST: 'lost',
};

export const PROSPECT_STATUS_LABELS = {
  [PROSPECT_STATUS.NEW]: { label: 'Nuevo', color: 'bg-gray-100 text-gray-800' },
  [PROSPECT_STATUS.CONTACTED]: { label: 'Contactado', color: 'bg-blue-100 text-blue-800' },
  [PROSPECT_STATUS.RESPONDED]: { label: 'Respondió', color: 'bg-yellow-100 text-yellow-800' },
  [PROSPECT_STATUS.QUALIFIED]: { label: 'Calificado', color: 'bg-green-100 text-green-800' },
  [PROSPECT_STATUS.LOST]: { label: 'Perdido', color: 'bg-red-100 text-red-800' },
};

export const CAMPAIGN_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  PAUSED: 'paused',
  COMPLETED: 'completed',
};

export const CAMPAIGN_STATUS_LABELS = {
  [CAMPAIGN_STATUS.DRAFT]: { label: 'Borrador', color: 'bg-gray-100 text-gray-800' },
  [CAMPAIGN_STATUS.ACTIVE]: { label: 'Activa', color: 'bg-green-100 text-green-800' },
  [CAMPAIGN_STATUS.PAUSED]: { label: 'Pausada', color: 'bg-yellow-100 text-yellow-800' },
  [CAMPAIGN_STATUS.COMPLETED]: { label: 'Completada', color: 'bg-blue-100 text-blue-800' },
};

export const MESSAGE_STATUS_LABELS = {
  sending:   { label: 'Enviando',   color: 'text-yellow-500' },
  pending:   { label: 'Pendiente',  color: 'text-gray-400' },
  sent:      { label: 'Enviado',    color: 'text-indigo-200' },
  delivered: { label: 'Entregado',  color: 'text-green-400' },
  read:      { label: 'Leído',      color: 'text-blue-400' },
  failed:    { label: 'Fallido',    color: 'text-red-400' },
};

export const SOURCE_LABELS = {
  google_maps: 'Google Maps',
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  manual: 'Manual',
};
