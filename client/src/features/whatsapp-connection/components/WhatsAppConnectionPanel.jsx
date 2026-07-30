import { useState } from 'react';
import { Button } from '../../../shared/components/Button';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { QRCodeDisplay } from './QRCodeDisplay';
import { useWhatsAppConnection } from '../hooks/useWhatsAppConnection';
import { ArrowRight, Smartphone, LogOut, RefreshCw } from 'lucide-react';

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
  const [showResetModal, setShowResetModal] = useState(false);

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

      <div className="mt-4 flex flex-wrap gap-2">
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
        <Button variant="secondary" onClick={() => setShowResetModal(true)} disabled={connection.loading}>
          <RefreshCw className="w-4 h-4" /> Restablecer
        </Button>
      </div>

      {showResetModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm mx-4 animate-fade-in">
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Restablecer conexión</h3>
            <p className="text-sm text-slate-600 mb-1">
              Esto borrará la sesión actual de WhatsApp y requerirá que escanees el código QR nuevamente.
            </p>
            <p className="text-sm text-slate-500 mb-6">
              Útil si la conexión se queda atascada o no aparece el QR.
            </p>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setShowResetModal(false)}>
                Cancelar
              </Button>
              <Button
                variant="danger"
                onClick={async () => {
                  setShowResetModal(false);
                  await connection.reset();
                }}
              >
                <RefreshCw className="w-4 h-4" /> Restablecer
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
