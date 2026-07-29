import { Users, UserPlus, Mail, MessageCircle, CheckCircle, XCircle } from 'lucide-react';

const CARD_CONFIG = {
  total:     { label: 'Total Leads', color: 'from-violet-500 to-violet-600', icon: Users },
  new:       { label: 'Nuevos', color: 'from-slate-500 to-slate-600', icon: UserPlus },
  contacted: { label: 'Contactados', color: 'from-blue-500 to-blue-600', icon: Mail },
  responded: { label: 'Respondieron', color: 'from-amber-500 to-amber-600', icon: MessageCircle },
  qualified: { label: 'Calificados', color: 'from-emerald-500 to-emerald-600', icon: CheckCircle },
  lost:      { label: 'Perdidos', color: 'from-rose-500 to-rose-600', icon: XCircle },
};

export function CampaignStatsCards({ stats }) {
  if (!stats) return null;

  const cards = [
    { key: 'total', value: stats.total },
    { key: 'new', value: stats.byStatus?.new || 0 },
    { key: 'contacted', value: stats.byStatus?.contacted || 0 },
    { key: 'responded', value: stats.byStatus?.responded || 0 },
    { key: 'qualified', value: stats.byStatus?.qualified || 0 },
    { key: 'lost', value: stats.byStatus?.lost || 0 },
  ];

  return (
    <div className="grid grid-cols-3 gap-4">
      {cards.map(({ key, value }) => {
        const cfg = CARD_CONFIG[key];
        return (
          <div key={key} className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-2">
              <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${cfg.color} flex items-center justify-center shrink-0`}>
                <cfg.icon className="w-4 h-4 text-white" />
              </div>
              <span className="text-xs text-slate-500 font-medium">{cfg.label}</span>
            </div>
            <p className="text-xl font-bold text-slate-900">{value}</p>
          </div>
        );
      })}
    </div>
  );
}
