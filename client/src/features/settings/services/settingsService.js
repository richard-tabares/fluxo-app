import api from '../../../shared/services/api';

export async function getSettings() {
  const { data } = await api.get('/settings');
  return data;
}

export async function updateSettings(updates) {
  const { data } = await api.put('/settings', updates);
  return data;
}
