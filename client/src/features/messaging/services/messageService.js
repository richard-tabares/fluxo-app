import api from '../../../shared/services/api';

export async function sendMessage(prospectId, content, aiGenerated = false, images = []) {
  const { data } = await api.post('/messages/send', { prospect_id: prospectId, content, ai_generated: aiGenerated, images });
  return data;
}

export async function uploadImage(file) {
  const formData = new FormData();
  formData.append('image', file);
  const { data } = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function getLeadsWithMessages() {
  const { data } = await api.get('/messages/leads');
  return data;
}

export async function getConversation(prospectId) {
  const { data } = await api.get(`/messages/conversation/${prospectId}`);
  return data;
}

export async function getMessages(params) {
  const { data } = await api.get('/messages', { params });
  return data;
}

export async function generateAIMessage(prospectId, template, tone) {
  const { data } = await api.post('/ai/generate-message', { prospectId, template, tone });
  return data;
}

export async function variateTemplate(template, count) {
  const { data } = await api.post('/ai/variate-template', { template, count });
  return data;
}

export async function analyzeResponse(prospectId, message) {
  const { data } = await api.post('/ai/analyze-response', { prospectId, message });
  return data;
}

export async function deleteMessage(messageId) {
  const { data } = await api.delete(`/messages/${messageId}`);
  return data;
}
