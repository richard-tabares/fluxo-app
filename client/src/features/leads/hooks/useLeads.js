import { useState, useEffect } from 'react';
import { getLeads, getLead, updateLead, updateLeadStatus, bulkUpdateLeads } from '../services/leadService';

export function useLeads(filters = {}) {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const data = await getLeads(filters);
      setLeads(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [JSON.stringify(filters)]);

  return { leads, loading, refresh: load };
}

export function useLeadDetail(id) {
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    async function load() {
      try {
        const data = await getLead(id);
        setLead(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  return { lead, loading, setLead };
}

export { updateLead, updateLeadStatus, bulkUpdateLeads };
