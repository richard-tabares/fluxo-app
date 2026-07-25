import { useEffect, useRef } from 'react';
import QRCode from 'qrcode';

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
    <div className="flex flex-col items-center gap-3">
      <canvas ref={canvasRef} />
      <p className="text-sm text-gray-500">Escanea con WhatsApp → Vincular dispositivo</p>
    </div>
  );
}
