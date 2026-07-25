import { create } from 'zustand';
import { getLeads, getLead, updateLead, updateLeadStatus, bulkUpdateLeads, createLead } from '../services/leadService';

export const useLeadStore = create((set, get) => ({
  leads: [],
  loading: false,
  filters: {},

  setFilters: (filters) => {
    set({ filters });
  },

  fetchLeads: async (filters = {}) => {
    set({ loading: true });
    try {
      const data = await getLeads(filters);
      set({ leads: data });
    } catch (err) {
      console.error(err);
    } finally {
      set({ loading: false });
    }
  },

  fetchById: async (id) => {
    const data = await getLead(id);
    return data;
  },

  updateStatus: async (id, status) => {
    const current = get().leads;
    set({ leads: current.map((l) => (l.id === id ? { ...l, status } : l)) });
    try {
      const updated = await updateLeadStatus(id, status);
      set({ leads: current.map((l) => (l.id === id ? updated : l)) });
    } catch (err) {
      set({ leads: current });
      throw err;
    }
  },

  updateLead: async (id, data) => {
    const current = get().leads;
    set({ leads: current.map((l) => (l.id === id ? { ...l, ...data } : l)) });
    try {
      const updated = await updateLead(id, data);
      set({ leads: current.map((l) => (l.id === id ? updated : l)) });
    } catch (err) {
      set({ leads: current });
      throw err;
    }
  },

  bulkUpdate: async (ids, data) => {
    await bulkUpdateLeads(ids, data);
    get().fetchLeads(get().filters);
  },

  createLead: async (data) => {
    await createLead(data);
    get().fetchLeads(get().filters);
  },
}));
