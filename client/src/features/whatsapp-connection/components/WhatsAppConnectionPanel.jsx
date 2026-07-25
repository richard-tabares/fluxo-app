import { Button } from '../../../shared/components/Button';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { QRCodeDisplay } from './QRCodeDisplay';
import { useWhatsAppConnection } from '../hooks/useWhatsAppConnection';

const STATUS_LABELS = {
  checking: { label: 'Verificando...', color: 'text-gray-500' },
  connected: { label: '✅ Conectado', color: 'text-green-600' },
  disconnected: { label: '○ Desconectado', color: 'text-gray-400' },
  connecting: { label: 'Conectando...', color: 'text-blue-500' },
  scan_qr: { label: 'Escanea el QR', color: 'text-yellow-500' },
  error: { label: 'Error de conexión', color: 'text-red-500' },
};

export function WhatsAppConnectionPanel() {
  const connection = useWhatsAppConnection();

  const statusConfig = STATUS_LABELS[connection.status] || STATUS_LABELS.error;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="font-semibold text-gray-900 mb-4">WhatsApp (Baileys)</h3>

      <div className="flex items-center gap-2 mb-4">
        <span className={`text-sm font-medium ${statusConfig.color}`}>
          {statusConfig.label}
        </span>
      </div>

      {connection.status === 'connecting' && <LoadingSpinner size="sm" />}

      <QRCodeDisplay qrString={connection.qr} />

      {connection.status === 'scan_qr' && (
        <p className="text-xs text-gray-400 mt-2 text-center">
          Abre WhatsApp en tu teléfono → Menú → Dispositivos vinculados → Vincular
        </p>
      )}

      <div className="mt-4 flex gap-2">
        {!connection.connected && connection.status !== 'connecting' && (
          <Button onClick={connection.startConnection} disabled={connection.loading}>
            Conectar WhatsApp
          </Button>
        )}
        {connection.connected && (
          <Button variant="danger" onClick={connection.disconnect}>
            Desconectar
          </Button>
        )}
      </div>
    </div>
  );
}
