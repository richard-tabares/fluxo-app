import { create } from 'zustand';
import {
  getCampaigns, getCampaign, createCampaign, updateCampaign,
  deleteCampaign, updateCampaignStatus, runScraping, sendCampaignMessages,
  importCampaign, deleteCampaignLeads,
} from '../services/campaignService';

export const useCampaignStore = create((set, get) => ({
  campaigns: [],
  campaignsById: {},
  campaignDetail: null,
  loading: false,

  fetchCampaigns: async () => {
    set({ loading: true });
    try {
      const data = await getCampaigns();
      const byId = {};
      data.forEach((c) => { byId[c.id] = c; });
      set({ campaigns: data, campaignsById: byId });
    } catch (err) {
      console.error(err);
    } finally {
      set({ loading: false });
    }
  },

  fetchById: async (id) => {
    const cached = get().campaignsById[id];
    if (cached) {
      set({ campaignDetail: cached, loading: false });
      return cached;
    }
    set({ loading: true, campaignDetail: null });
    try {
      const data = await getCampaign(id);
      set({
        campaignDetail: data,
        campaignsById: { ...get().campaignsById, [id]: data },
      });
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
    set((s) => ({
      campaigns: [created, ...s.campaigns],
      campaignsById: { ...s.campaignsById, [created.id]: created },
    }));
    return created;
  },

  update: async (id, data) => {
    const updated = await updateCampaign(id, data);
    set((s) => ({
      campaigns: s.campaigns.map((c) => (c.id === id ? updated : c)),
      campaignsById: { ...s.campaignsById, [id]: updated },
      campaignDetail: s.campaignDetail?.id === id ? updated : s.campaignDetail,
    }));
    return updated;
  },

  remove: async (id) => {
    await deleteCampaign(id);
    set((s) => {
      const { [id]: _, ...rest } = s.campaignsById;
      return {
        campaigns: s.campaigns.filter((c) => c.id !== id),
        campaignsById: rest,
        campaignDetail: s.campaignDetail?.id === id ? null : s.campaignDetail,
      };
    });
  },

  updateStatus: async (id, status) => {
    const updated = await updateCampaignStatus(id, status);
    set((s) => ({
      campaigns: s.campaigns.map((c) => (c.id === id ? updated : c)),
      campaignsById: { ...s.campaignsById, [id]: updated },
      campaignDetail: s.campaignDetail?.id === id ? updated : s.campaignDetail,
    }));
    return updated;
  },

  runScraping: async (id) => {
    await runScraping(id);
  },

  sendMessages: async (id) => {
    const data = await sendCampaignMessages(id);
    return data;
  },

  importFromJson: async (data) => {
    const result = await importCampaign(data);
    set((s) => ({
      campaigns: [result.campaign, ...s.campaigns],
      campaignsById: { ...s.campaignsById, [result.campaign.id]: result.campaign },
    }));
    return result;
  },

  removeLeads: async (id) => {
    const result = await deleteCampaignLeads(id);
    set((s) => {
      const campaign = s.campaignsById[id];
      if (campaign) {
        const updated = { ...campaign, _count: { ...campaign._count, prospects: 0 } };
        return {
          campaignsById: { ...s.campaignsById, [id]: updated },
          campaignDetail: s.campaignDetail?.id === id ? updated : s.campaignDetail,
          campaigns: s.campaigns.map((c) => (c.id === id ? updated : c)),
        };
      }
      return {};
    });
    return result;
  },
}));
