import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../shared/stores/authStore';
import { WhatsAppStatusIndicator } from '../features/whatsapp-connection/components/WhatsAppStatusIndicator';
import { LayoutDashboard, Zap, MessageCircle, Smartphone, Settings } from 'lucide-react';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/campaigns', label: 'Campañas', icon: Zap },
  { to: '/messages', label: 'Mensajes', icon: MessageCircle },
  { to: '/whatsapp', label: 'WhatsApp', icon: Smartphone },
  { to: '/settings', label: 'Configuración', icon: Settings },
];

export function Sidebar() {
  const profile = useAuthStore((s) => s.profile);

  return (
    <aside className="w-64 bg-slate-900 flex flex-col">
      <div className="h-16 flex items-center px-6 border-b border-slate-800">
        <div className="w-8 h-8 rounded-lg gradient-accent flex items-center justify-center mr-3">
          <span className="text-white font-bold text-sm">P</span>
        </div>
        <h1 className="text-lg font-bold text-white tracking-tight">ProspectAI</h1>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`
            }
          >
            <item.icon className="w-5 h-5 shrink-0" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <WhatsAppStatusIndicator />
      <div className="px-4 py-4 border-t border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
            {(profile?.name || profile?.email || 'U')[0].toUpperCase()}
          </div>
          <p className="text-sm text-slate-400 truncate">{profile?.name || profile?.email}</p>
        </div>
      </div>
    </aside>
  );
}
