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
      {Object.entries(columns).map(([status, items]) => {
        const cfg = PROSPECT_STATUS_LABELS[status];
        return (
          <div key={status} className="bg-slate-50/80 rounded-xl p-3 min-w-[220px]">
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${cfg?.color?.replace('bg-', '').replace(' text-', ':') ? '' : 'bg-slate-400'}`} />
                <span className="text-xs font-semibold text-slate-700">{cfg?.label || status}</span>
              </div>
              <span className="text-xs text-slate-400 font-medium bg-white px-2 py-0.5 rounded-full">{items.length}</span>
            </div>
            <div className="space-y-2">
              {items.map(lead => (
                <div
                  key={lead.id}
                  className="bg-white rounded-xl p-3.5 shadow-sm border border-slate-200 cursor-pointer hover:shadow-md hover:border-slate-300 transition-all duration-200"
                  draggable
                  onDragStart={e => e.dataTransfer.setData('text/plain', JSON.stringify({ id: lead.id, status }))}
                >
                  <p className="text-sm font-medium text-slate-900">{lead.name || 'Sin nombre'}</p>
                  <p className="text-xs text-slate-500 mt-1">{lead.business_name || ''}</p>
                  {lead.phone && <p className="text-xs text-slate-400 mt-1">{lead.phone}</p>}
                  {lead.score > 0 && (
                    <div className="mt-2 flex items-center gap-1.5">
                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-violet-500" style={{ width: `${Math.min(lead.score, 100)}%` }} />
                      </div>
                      <span className="text-xs font-medium text-violet-600">{lead.score}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
