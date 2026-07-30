import api from '../../../shared/services/api';

export async function getCampaigns() {
  const { data } = await api.get('/campaigns');
  return data;
}

export async function getCampaign(id) {
  const { data } = await api.get(`/campaigns/${id}`);
  return data;
}

export async function createCampaign(campaign) {
  const { data } = await api.post('/campaigns', campaign);
  return data;
}

export async function updateCampaign(id, updates) {
  const { data } = await api.put(`/campaigns/${id}`, updates);
  return data;
}

export async function deleteCampaign(id) {
  await api.delete(`/campaigns/${id}`);
}

export async function updateCampaignStatus(id, status) {
  const { data } = await api.patch(`/campaigns/${id}/status`, { status });
  return data;
}

export async function runScraping(campaignId, actor = 'google-maps') {
  const { data } = await api.post(`/scraping/${actor}/${campaignId}`);
  return data;
}

export async function sendCampaignMessages(id) {
  const { data } = await api.post(`/campaigns/${id}/send-messages`);
  return data;
}

export async function importCampaign(data) {
  const { data: result } = await api.post('/campaigns/import', data);
  return result;
}

export async function generateTemplate(instructions, tone) {
  const { data } = await api.post('/ai/generate-template', { instructions, tone });
  return data;
}

export async function deleteCampaignLeads(id) {
  const { data } = await api.delete(`/campaigns/${id}/prospects`);
  return data;
}

export async function uploadCampaignImage(id, file) {
  const formData = new FormData();
  formData.append('image', file);
  const { data } = await api.post(`/campaigns/${id}/upload-image`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function deleteCampaignImage(id, index) {
  const { data } = await api.delete(`/campaigns/${id}/images/${index}`);
  return data;
}
