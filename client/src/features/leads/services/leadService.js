import api from '../../../shared/services/api';

export async function createLead(data) {
  const { data: created } = await api.post('/prospects', data);
  return created;
}

export async function getLeads(params = {}) {
  const { data } = await api.get('/prospects', { params });
  return data;
}

export async function getLead(id) {
  const { data } = await api.get(`/prospects/${id}`);
  return data;
}

export async function updateLead(id, updates) {
  const { data } = await api.put(`/prospects/${id}`, updates);
  return data;
}

export async function bulkUpdateLeads(ids, updates) {
  const { data } = await api.put('/prospects/bulk/update', { ids, data: updates });
  return data;
}

export async function updateLeadStatus(id, status) {
  const { data } = await api.patch(`/prospects/${id}/status`, { status });
  return data;
}

export async function deleteLead(id) {
  await api.delete(`/prospects/${id}`);
}
