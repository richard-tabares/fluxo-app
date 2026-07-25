import { useState, useEffect } from 'react';
import api from '../../../shared/services/api';
import { useCampaignStore } from '../../campaigns/stores/campaignStore';

export function useDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const campaigns = useCampaignStore((s) => s.campaigns);
  const fetchCampaigns = useCampaignStore((s) => s.fetchCampaigns);

  useEffect(() => {
    async function load() {
      try {
        const [statsRes] = await Promise.all([
          api.get('/prospects/stats'),
        ]);
        setStats(statsRes.data);
      } catch (err) {
        console.error('Error loading dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
    fetchCampaigns();
  }, []);

  return { stats, campaigns, loading };
}
