import { WhatsAppConnectionPanel } from '../components/WhatsAppConnectionPanel';

export function WhatsAppConnectionPage() {
  return (
    <div className="space-y-6 max-w-lg">
      <h1 className="text-2xl font-bold text-slate-900">Conectar WhatsApp</h1>
      <p className="text-sm text-slate-500">
        Conecta un número de WhatsApp para enviar y recibir mensajes desde ProspectAI.
        Escanea el código QR con la aplicación de WhatsApp en tu teléfono.
      </p>
      <WhatsAppConnectionPanel />
    </div>
  );
}
