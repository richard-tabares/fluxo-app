import { StatusBadge } from '../../../shared/components/StatusBadge';
import { PROSPECT_STATUS_LABELS, SOURCE_LABELS } from '../../../shared/utils/constants';
import { formatDate, truncate } from '../../../shared/utils/formatters';
import { useNavigate } from 'react-router-dom';

export function LeadTable({ leads }) {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Nombre</th>
              <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Negocio</th>
              <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Teléfono</th>
              <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Fuente</th>
              <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Estado</th>
              <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Score</th>
              <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Fecha</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {leads.map(lead => (
              <tr
                key={lead.id}
                className="hover:bg-gray-50 cursor-pointer"
                onClick={() => navigate(`/leads/${lead.id}`)}
              >
                <td className="px-5 py-3 text-sm font-medium text-gray-900">{lead.name || '—'}</td>
                <td className="px-5 py-3 text-sm text-gray-600">{truncate(lead.business_name, 30) || '—'}</td>
                <td className="px-5 py-3 text-sm text-gray-600">{lead.phone || '—'}</td>
                <td className="px-5 py-3 text-sm text-gray-600">{SOURCE_LABELS[lead.source] || lead.source}</td>
                <td className="px-5 py-3">
                  <StatusBadge status={lead.status} labels={PROSPECT_STATUS_LABELS} />
                </td>
                <td className="px-5 py-3 text-sm text-gray-600">{lead.score || 0}</td>
                <td className="px-5 py-3 text-sm text-gray-500">{formatDate(lead.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {leads.length === 0 && (
        <div className="px-5 py-8 text-center text-sm text-gray-500">No hay leads todavía. Ejecuta una búsqueda desde una campaña.</div>
      )}
    </div>
  );
}
