import { StatusBadge } from '../../../shared/components/StatusBadge';
import { PROSPECT_STATUS_LABELS, SOURCE_LABELS } from '../../../shared/utils/constants';
import { formatDate, truncate } from '../../../shared/utils/formatters';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../../shared/components/Button';

export function LeadTable({ leads, total, loadingMore, hasMore, onLoadMore }) {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Nombre</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Negocio</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Teléfono</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Fuente</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Estado</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Score</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Sitio Web</th>
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">Fecha</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leads.map(lead => (
              <tr
                key={lead.id}
                className="hover:bg-slate-50 cursor-pointer transition-colors"
                onClick={() => navigate(`/leads/${lead.id}`)}
              >
                <td className="px-5 py-3.5 text-sm font-medium text-slate-900">{lead.name || '—'}</td>
                <td className="px-5 py-3.5 text-sm text-slate-600">{truncate(lead.business_name, 30) || '—'}</td>
                <td className="px-5 py-3.5 text-sm text-slate-600">{lead.phone || '—'}</td>
                <td className="px-5 py-3.5 text-sm text-slate-600">{SOURCE_LABELS[lead.source] || lead.source}</td>
                <td className="px-5 py-3.5">
                  <StatusBadge status={lead.status} labels={PROSPECT_STATUS_LABELS} />
                </td>
                <td className="px-5 py-3.5 text-sm text-slate-600">{lead.score || 0}</td>
                <td className="px-5 py-3.5 text-sm">
                  {lead.website ? (
                    <a
                      href={lead.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-violet-600 hover:text-violet-700 font-medium"
                    >
                      Link
                    </a>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </td>
                <td className="px-5 py-3.5 text-sm text-slate-500">{formatDate(lead.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {leads.length === 0 && (
        <div className="px-5 py-12 text-center text-sm text-slate-500">
          <svg className="w-10 h-10 mx-auto mb-3 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          No hay leads todavía. Ejecuta una búsqueda desde una campaña.
        </div>
      )}
      {leads.length > 0 && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 bg-slate-50/50">
          <span className="text-sm text-slate-500">
            Mostrando {leads.length} de {total} leads
          </span>
          {hasMore && (
            <Button variant="secondary" size="sm" onClick={onLoadMore} disabled={loadingMore}>
              {loadingMore ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-slate-200 border-t-violet-600 rounded-full animate-spin" />
                  Cargando...
                </span>
              ) : (
                'Cargar más'
              )}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
