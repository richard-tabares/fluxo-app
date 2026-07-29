import { create } from 'zustand';
import { getLeads, getLead, updateLead, updateLeadStatus, bulkUpdateLeads, createLead, deleteLead as deleteLeadApi } from '../services/leadService';

export const useLeadStore = create((set, get) => ({
  leads: [],
  loading: false,
  loadingMore: false,
  filters: {},
  page: 1,
  pageSize: 50,
  total: 0,
  totalPages: 0,

  setFilters: (filters) => {
    set({ filters, page: 1, leads: [] });
  },

  fetchLeads: async (filters = {}, append = false) => {
    const { page, pageSize } = get();
    set({ loading: !append, loadingMore: append });
    try {
      const result = await getLeads({ ...filters, page, limit: pageSize });
      if (append) {
        set({
          leads: [...get().leads, ...result.data],
          total: result.total,
          totalPages: result.totalPages,
        });
      } else {
        set({
          leads: result.data,
          total: result.total,
          totalPages: result.totalPages,
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      set({ loading: false, loadingMore: false });
    }
  },

  loadMore: async () => {
    const { page, filters } = get();
    const nextPage = page + 1;
    set({ page: nextPage });
    await get().fetchLeads(filters, true);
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
      return updated;
    } catch (err) {
      set({ leads: current });
      throw err;
    }
  },

  bulkUpdate: async (ids, data) => {
    await bulkUpdateLeads(ids, data);
    set({ page: 1 });
    get().fetchLeads(get().filters);
  },

  createLead: async (data) => {
    await createLead(data);
    set({ page: 1 });
    get().fetchLeads(get().filters);
  },

  deleteLead: async (id) => {
    await deleteLeadApi(id);
    set((s) => ({ leads: s.leads.filter((l) => l.id !== id) }));
  },
}));
