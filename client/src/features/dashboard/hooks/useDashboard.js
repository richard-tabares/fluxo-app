import { useState, useEffect } from 'react';
import api from '../../../shared/services/api';

export function useDashboard() {
  const [stats, setStats] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [statsRes, campaignsRes] = await Promise.all([
          api.get('/prospects/stats'),
          api.get('/campaigns'),
        ]);
        setStats(statsRes.data);
        setCampaigns(campaignsRes.data);
      } catch (err) {
        console.error('Error loading dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return { stats, campaigns, loading };
}
