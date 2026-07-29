import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStatus } from '../services/whatsappConnectionService';
import { MessageCircle } from 'lucide-react';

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

  const label = connected === null ? 'Verificando...' : connected ? 'Conectado' : 'Desconectado';

  return (
    <button
      onClick={() => navigate('/whatsapp')}
      className="w-full flex items-center gap-3 px-4 py-3 text-sm border-t border-slate-800 hover:bg-slate-800/50 transition-colors"
      title={connected ? 'WhatsApp conectado' : 'Haz clic para conectar WhatsApp'}
    >
      <MessageCircle className="w-4 h-4 text-slate-400" />
      <span className="text-slate-400">WhatsApp</span>
      <span className={`ml-auto text-xs ${connected === null ? 'text-slate-500' : connected ? 'text-emerald-400' : 'text-rose-400'}`}>{label}</span>
    </button>
  );
}
