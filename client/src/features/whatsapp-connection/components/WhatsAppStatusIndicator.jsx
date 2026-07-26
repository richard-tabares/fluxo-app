import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStatus } from '../services/whatsappConnectionService';

export function WhatsAppStatusIndicator() {
  const [connected, setConnected] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    check();
    const interval = setInterval(check, 30000);
    return () => clearInterval(interval);
  }, []);

  async function check() {
    try {
      const s = await getStatus();
      setConnected(s.connected);
    } catch {
      setConnected(false);
    }
  }

  const color = connected === null ? 'text-gray-400' : connected ? 'text-green-500' : 'text-red-400';
  const label = connected === null ? 'Verificando...' : connected ? 'Conectado' : 'Desconectado';

  return (
    <button
      onClick={() => navigate('/whatsapp')}
      className="w-full flex items-center gap-2 px-4 py-3 text-sm border-t border-gray-200 hover:bg-gray-50 transition-colors"
      title={connected ? 'WhatsApp conectado' : 'Haz clic para conectar WhatsApp'}
    >
      <span className={`text-lg leading-none ${color}`}>●</span>
      <span className="text-gray-600">WhatsApp</span>
      <span className={`ml-auto text-xs ${color}`}>{label}</span>
    </button>
  );
}
