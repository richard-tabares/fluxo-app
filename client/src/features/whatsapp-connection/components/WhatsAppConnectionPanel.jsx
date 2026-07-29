import { Button } from '../../../shared/components/Button';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { QRCodeDisplay } from './QRCodeDisplay';
import { useWhatsAppConnection } from '../hooks/useWhatsAppConnection';
import { ArrowRight, Smartphone, LogOut } from 'lucide-react';

const STATUS_LABELS = {
  checking: { label: 'Verificando...', color: 'text-slate-500' },
  connected: { label: 'Conectado', color: 'text-emerald-600' },
  disconnected: { label: 'Desconectado', color: 'text-slate-400' },
  connecting: { label: 'Conectando...', color: 'text-blue-500' },
  scan_qr: { label: 'Escanea el QR', color: 'text-amber-500' },
  error: { label: 'Error de conexión', color: 'text-rose-500' },
};

export function WhatsAppConnectionPanel() {
  const connection = useWhatsAppConnection();

  const statusConfig = STATUS_LABELS[connection.status] || STATUS_LABELS.error;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
        WhatsApp (Baileys)
      </h3>

      <div className="flex items-center gap-2 mb-4">
        <span className={`w-2 h-2 rounded-full ${statusConfig.color.replace('text-', 'bg-')}`} />
        <span className={`text-sm font-medium ${statusConfig.color}`}>
          {statusConfig.label}
        </span>
      </div>

      {connection.status === 'connecting' && <LoadingSpinner size="sm" />}

      <QRCodeDisplay qrString={connection.qr} />

      {connection.status === 'scan_qr' && (
        <p className="text-xs text-slate-400 mt-3 text-center">
          Abre WhatsApp en tu teléfono <ArrowRight className="w-4 h-4 inline" /> Menú <ArrowRight className="w-4 h-4 inline" /> Dispositivos vinculados <ArrowRight className="w-4 h-4 inline" /> Vincular
        </p>
      )}

      <div className="mt-4 flex gap-2">
        {!connection.connected && connection.status !== 'connecting' && (
          <Button onClick={connection.startConnection} disabled={connection.loading}>
            <Smartphone className="w-4 h-4" /> Conectar WhatsApp
          </Button>
        )}
        {connection.connected && (
          <Button variant="danger" onClick={connection.disconnect}>
            <LogOut className="w-4 h-4" /> Desconectar
          </Button>
        )}
      </div>
    </div>
  );
}
