import { useState } from 'react';
import { useLeads } from '../hooks/useLeads';
import { useLeadStore } from '../stores/leadStore';
import { LeadTable } from '../components/LeadTable';
import { LeadKanban } from '../components/LeadKanban';
import { LeadFilters } from '../components/LeadFilters';
import { AddLeadModal } from '../components/AddLeadModal';
import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { Button } from '../../../shared/components/Button';
import { Plus, Table, Columns3 } from 'lucide-react';

export function LeadsPage() {
  const [view, setView] = useState('table');
  const [filters, setFilters] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const { leads, loading, loadingMore, total, hasMore, loadMore } = useLeads(filters);
  const createLead = useLeadStore((s) => s.createLead);

  if (loading && leads.length === 0) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Leads</h1>
        <div className="flex gap-2">
          <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" /> Agregar Lead
          </Button>
          <Button
            variant={view === 'table' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setView('table')}
          >
            <Table className="w-4 h-4" /> Tabla
          </Button>
          <Button
            variant={view === 'kanban' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setView('kanban')}
          >
            <Columns3 className="w-4 h-4" /> Kanban
          </Button>
        </div>
      </div>

      <LeadFilters filters={filters} onChange={setFilters} />

      {view === 'table' ? (
        <LeadTable leads={leads} total={total} loadingMore={loadingMore} hasMore={hasMore} onLoadMore={loadMore} />
      ) : (
        <LeadKanban leads={leads} />
      )}

      <AddLeadModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={createLead}
      />
    </div>
  );
}
