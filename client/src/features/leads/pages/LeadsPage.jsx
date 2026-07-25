import { useState } from 'react';
import { useLeads, bulkUpdateLeads } from '../hooks/useLeads';
import { LeadTable } from '../components/LeadTable';
import { LeadKanban } from '../components/LeadKanban';
import { LeadFilters } from '../components/LeadFilters';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { Button } from '../../../shared/components/Button';
import { PROSPECT_STATUS } from '../../../shared/utils/constants';

export function LeadsPage() {
  const [view, setView] = useState('table');
  const [filters, setFilters] = useState({});
  const { leads, loading, refresh } = useLeads(filters);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Leads</h1>
        <div className="flex gap-2">
          <Button
            variant={view === 'table' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setView('table')}
          >
            Tabla
          </Button>
          <Button
            variant={view === 'kanban' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setView('kanban')}
          >
            Kanban
          </Button>
        </div>
      </div>

      <LeadFilters filters={filters} onChange={setFilters} />

      {view === 'table' ? (
        <LeadTable leads={leads} />
      ) : (
        <LeadKanban leads={leads} />
      )}
    </div>
  );
}
