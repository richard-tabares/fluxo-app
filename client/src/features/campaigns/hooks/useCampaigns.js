import { useEffect } from 'react';
import { useCampaignStore } from '../stores/campaignStore';
import { runScraping, updateCampaignStatus, deleteCampaign, createCampaign, updateCampaign } from '../services/campaignService';

export function useCampaigns() {
  const campaigns = useCampaignStore((s) => s.campaigns);
  const loading = useCampaignStore((s) => s.loading);
  const fetchCampaigns = useCampaignStore((s) => s.fetchCampaigns);

  useEffect(() => {
    if (campaigns.length === 0) {
      fetchCampaigns();
    }
  }, [campaigns.length, fetchCampaigns]);

  return { campaigns, loading, refresh: fetchCampaigns };
}

export function useCampaignDetail(id) {
  const campaignDetail = useCampaignStore((s) => s.campaignDetail);
  const loading = useCampaignStore((s) => s.loading);
  const fetchById = useCampaignStore((s) => s.fetchById);

  useEffect(() => {
    if (id) fetchById(id);
  }, [id, fetchById]);

  return { campaign: campaignDetail, loading };
}

export { createCampaign, updateCampaign, deleteCampaign, updateCampaignStatus, runScraping };
