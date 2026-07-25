import { useMemo } from 'react';
import { PROSPECT_STATUS, PROSPECT_STATUS_LABELS } from '../../../shared/utils/constants';

export function LeadKanban({ leads, onStatusChange }) {
  const columns = useMemo(() => {
    const groups = {};
    Object.values(PROSPECT_STATUS).forEach(s => { groups[s] = []; });
    leads.forEach(l => { groups[l.status]?.push(l); });
    return groups;
  }, [leads]);

  return (
    <div className="grid grid-cols-5 gap-4 overflow-x-auto">
      {Object.entries(columns).map(([status, items]) => (
        <div key={status} className="bg-gray-50 rounded-xl p-3 min-w-[220px]">
          <div className="flex items-center justify-between mb-3 px-2">
            <span className={`text-xs font-semibold px-2 py-1 rounded ${PROSPECT_STATUS_LABELS[status]?.color}`}>
              {PROSPECT_STATUS_LABELS[status]?.label}
            </span>
            <span className="text-xs text-gray-400">{items.length}</span>
          </div>
          <div className="space-y-2">
            {items.map(lead => (
              <div
                key={lead.id}
                className="bg-white rounded-lg p-3 shadow-sm border border-gray-200 cursor-pointer hover:shadow-md transition-shadow"
                draggable
                onDragStart={e => e.dataTransfer.setData('text/plain', JSON.stringify({ id: lead.id, status }))}
              >
                <p className="text-sm font-medium text-gray-900">{lead.name || 'Sin nombre'}</p>
                <p className="text-xs text-gray-500 mt-1">{lead.business_name || ''}</p>
                {lead.phone && <p className="text-xs text-gray-400 mt-1">{lead.phone}</p>}
                {lead.score > 0 && (
                  <span className="text-xs text-indigo-600 font-medium mt-1 block">Score: {lead.score}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
