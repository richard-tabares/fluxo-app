import { useState, useEffect, useCallback } from 'react';
import { useLeadStore } from '../stores/leadStore';
import { useDebounce } from '../../../shared/hooks/useDebounce';

export function useLeads(filters = {}) {
  const leads = useLeadStore((s) => s.leads);
  const loading = useLeadStore((s) => s.loading);
  const setFilters = useLeadStore((s) => s.setFilters);
  const fetchLeads = useLeadStore((s) => s.fetchLeads);

  const debouncedFilters = useDebounce(filters, 300);
  const filtersKey = JSON.stringify(debouncedFilters);

  useEffect(() => {
    setFilters(debouncedFilters);
    fetchLeads(debouncedFilters);
  }, [filtersKey, setFilters, fetchLeads, debouncedFilters]);

  const refresh = useCallback(() => fetchLeads(filters), [filters, fetchLeads]);

  return { leads, loading, refresh };
}

export function useLeadDetail(id) {
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const fetchById = useLeadStore((s) => s.fetchById);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchById(id)
      .then(setLead)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id, fetchById]);

  return { lead, loading, setLead };
}

export { updateLead, updateLeadStatus, bulkUpdateLeads, createLead } from '../services/leadService';
