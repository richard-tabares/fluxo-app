import { useEffect } from 'react';
import { X } from 'lucide-react';

export function ImageViewer({ imageUrl, onClose }) {
  useEffect(() => {
    function handleEsc(e) { if (e.key === 'Escape') onClose(); }
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!imageUrl) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors p-2 rounded-full hover:bg-white/10"
      >
        <X className="w-6 h-6" />
      </button>
      <img
        src={imageUrl}
        alt=""
        className="max-w-[90vw] max-h-[90vh] object-contain rounded-lg"
      />
    </div>
  );
}
