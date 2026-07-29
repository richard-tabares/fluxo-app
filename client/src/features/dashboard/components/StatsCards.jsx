import { Users, UserPlus, Mail, MessageCircle, CheckCircle } from 'lucide-react';

const CARD_CONFIG = {
  total:     { label: 'Total Leads', color: 'from-violet-500 to-violet-600', icon: Users },
  new:       { label: 'Nuevos', color: 'from-slate-500 to-slate-600', icon: UserPlus },
  contacted: { label: 'Contactados', color: 'from-blue-500 to-blue-600', icon: Mail },
  responded: { label: 'Respondieron', color: 'from-amber-500 to-amber-600', icon: MessageCircle },
  qualified: { label: 'Calificados', color: 'from-emerald-500 to-emerald-600', icon: CheckCircle },
};

export function StatsCards({ stats }) {
  if (!stats) return null;

  const cards = [
    { key: 'total', value: stats.total },
    { key: 'new', value: stats.byStatus?.new || 0 },
    { key: 'contacted', value: stats.byStatus?.contacted || 0 },
    { key: 'responded', value: stats.byStatus?.responded || 0 },
    { key: 'qualified', value: stats.byStatus?.qualified || 0 },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
      {cards.map(({ key, value }) => {
        const cfg = CARD_CONFIG[key];
        return (
          <div key={key} className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${cfg.color} flex items-center justify-center`}>
                <cfg.icon className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm text-slate-500">{cfg.label}</span>
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-3">{value}</p>
          </div>
        );
      })}
    </div>
  );
}
