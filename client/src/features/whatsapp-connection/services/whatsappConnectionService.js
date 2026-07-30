import api from '../../../shared/services/api';

const BASE = '/whatsapp/session';

export async function connectWhatsApp() {
  const { data } = await api.post(`${BASE}/connect`);
  return data;
}

export async function getStatus() {
  const { data } = await api.get(`${BASE}/status`);
  return data;
}

export async function disconnectWhatsApp() {
  const { data } = await api.post(`${BASE}/disconnect`);
  return data;
}

export async function resetWhatsApp() {
  const { data } = await api.post(`${BASE}/reset`);
  return data;
}

export async function fetchQRStream(sessionId, onQR, onStatus, onError) {
  try {
    const response = await fetch(`/api/whatsapp/session/qr-stream/${sessionId}`);
    if (!response.ok) { onError?.('Error al conectar stream'); return; }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6));
            if (data.type === 'qr') onQR?.(data.qr);
            else if (data.type === 'status') onStatus?.(data.connected);
            else if (data.type === 'error') onError?.(data.message);
          } catch {}
        }
      }
    }
  } catch (err) {
    onError?.(err.message);
  }
}
