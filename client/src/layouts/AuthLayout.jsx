import { Outlet, Navigate } from 'react-router-dom';
import { useAuthStore } from '../shared/stores/authStore';
import { LoadingSpinner } from '../shared/components/LoadingSpinner';

export function AuthLayout() {
  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);

  if (loading) return <LoadingSpinner size="lg" />;
  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-indigo-600">ProspectAI</h1>
          <p className="text-gray-500 mt-2">Automatización inteligente de prospección</p>
        </div>
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
