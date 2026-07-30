import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { useAuthStore } from '../shared/stores/authStore';
import { LoadingSpinner } from '../shared/components/LoadingSpinner';

export function MainLayout() {
  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);
  const location = useLocation();
  const isMessagesRoute = location.pathname === '/messages';

  if (loading) return <LoadingSpinner size="lg" />;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <main className={`flex-1 ${isMessagesRoute ? 'overflow-hidden' : 'overflow-y-auto'}`}>
        <div className={`${isMessagesRoute ? 'p-0 max-w-full h-full' : 'p-6 lg:p-8 max-w-7xl mx-auto'}`}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
