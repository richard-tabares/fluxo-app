import { useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { ArrowRight } from 'lucide-react';

export function QRCodeDisplay({ qrString }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (qrString && canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, qrString, {
        width: 280,
        margin: 2,
        color: { dark: '#1e1e1e', light: '#ffffff' },
      });
    }
  }, [qrString]);

  if (!qrString) return null;

  return (
    <div className="flex flex-col items-center gap-3 p-4 bg-white rounded-xl border border-slate-200">
      <canvas ref={canvasRef} className="rounded-lg" />
      <p className="text-sm text-slate-500">Escanea con WhatsApp <ArrowRight className="w-4 h-4 inline" /> Vincular dispositivo</p>
    </div>
  );
}
