import { create } from 'zustand';
import {
  getCampaigns, getCampaign, createCampaign, updateCampaign,
  deleteCampaign, updateCampaignStatus, runScraping,
} from '../services/campaignService';

export const useCampaignStore = create((set, get) => ({
  campaigns: [],
  campaignDetail: null,
  loading: false,

  fetchCampaigns: async () => {
    set({ loading: true });
    try {
      const data = await getCampaigns();
      set({ campaigns: data });
    } catch (err) {
      console.error(err);
    } finally {
      set({ loading: false });
    }
  },

  fetchById: async (id) => {
    set({ loading: true, campaignDetail: null });
    try {
      const data = await getCampaign(id);
      set({ campaignDetail: data });
      return data;
    } catch (err) {
      console.error(err);
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  create: async (data) => {
    const created = await createCampaign(data);
    set((s) => ({ campaigns: [created, ...s.campaigns] }));
    return created;
  },

  update: async (id, data) => {
    const updated = await updateCampaign(id, data);
    set((s) => ({
      campaigns: s.campaigns.map((c) => (c.id === id ? updated : c)),
      campaignDetail: s.campaignDetail?.id === id ? updated : s.campaignDetail,
    }));
    return updated;
  },

  remove: async (id) => {
    await deleteCampaign(id);
    set((s) => ({
      campaigns: s.campaigns.filter((c) => c.id !== id),
      campaignDetail: s.campaignDetail?.id === id ? null : s.campaignDetail,
    }));
  },

  updateStatus: async (id, status) => {
    const updated = await updateCampaignStatus(id, status);
    set((s) => ({
      campaigns: s.campaigns.map((c) => (c.id === id ? updated : c)),
      campaignDetail: s.campaignDetail?.id === id ? updated : s.campaignDetail,
    }));
    return updated;
  },

  runScraping: async (id) => {
    await runScraping(id);
  },
}));
