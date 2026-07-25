import { StatusBadge } from '../../../shared/components/StatusBadge';
import { PROSPECT_STATUS_LABELS } from '../../../shared/utils/constants';

export function StatsCards({ stats }) {
  if (!stats) return null;

  const cards = [
    { label: 'Total Leads', value: stats.total, color: 'bg-indigo-500' },
    { label: 'Nuevos', value: stats.byStatus?.new || 0, color: 'bg-gray-500' },
    { label: 'Contactados', value: stats.byStatus?.contacted || 0, color: 'bg-blue-500' },
    { label: 'Respondieron', value: stats.byStatus?.responded || 0, color: 'bg-yellow-500' },
    { label: 'Calificados', value: stats.byStatus?.qualified || 0, color: 'bg-green-500' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
      {cards.map((card, i) => (
        <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${card.color}`} />
            <span className="text-sm text-gray-500">{card.label}</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">{card.value}</p>
        </div>
      ))}
    </div>
  );
}
