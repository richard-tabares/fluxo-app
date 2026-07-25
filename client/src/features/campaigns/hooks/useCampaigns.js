import { useState, useEffect } from 'react';
import { getCampaigns, getCampaign, createCampaign, updateCampaign, deleteCampaign, updateCampaignStatus, runScraping } from '../services/campaignService';

export function useCampaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const data = await getCampaigns();
      setCampaigns(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  return { campaigns, loading, refresh: load };
}

export function useCampaignDetail(id) {
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    async function load() {
      try {
        const data = await getCampaign(id);
        setCampaign(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  return { campaign, loading, setCampaign };
}

export { createCampaign, updateCampaign, deleteCampaign, updateCampaignStatus, runScraping };
