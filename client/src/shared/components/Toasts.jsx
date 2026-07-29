import { useUIStore } from '../stores/uiStore';
import { Info, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

const colors = {
  info: 'bg-blue-500',
  success: 'bg-emerald-500',
  error: 'bg-rose-500',
  warning: 'bg-amber-500',
};

const iconMap = {
  info: Info,
  success: CheckCircle,
  error: XCircle,
  warning: AlertTriangle,
};

export function Toasts() {
  const toasts = useUIStore((s) => s.toasts);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`${colors[t.type]} text-white px-4 py-3 rounded-xl shadow-lg text-sm animate-slide-in flex items-center gap-3`}
        >
          {(() => { const Icon = iconMap[t.type] || Info; return <Icon className="w-5 h-5 shrink-0" />; })()}
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
