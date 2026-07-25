import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import { useAuthStore } from './shared/stores/authStore';
import { Toasts } from './shared/components/Toasts';
import { MainLayout } from './layouts/MainLayout';
import { AuthLayout } from './layouts/AuthLayout';
import { LoadingSpinner } from './shared/components/LoadingSpinner';

const LoginPage = lazy(() => import('./features/auth/pages/LoginPage').then(m => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./features/auth/pages/RegisterPage').then(m => ({ default: m.RegisterPage })));
const DashboardPage = lazy(() => import('./features/dashboard/pages/DashboardPage').then(m => ({ default: m.DashboardPage })));
const CampaignListPage = lazy(() => import('./features/campaigns/pages/CampaignListPage').then(m => ({ default: m.CampaignListPage })));
const CampaignCreatePage = lazy(() => import('./features/campaigns/pages/CampaignCreatePage').then(m => ({ default: m.CampaignCreatePage })));
const CampaignDetailPage = lazy(() => import('./features/campaigns/pages/CampaignDetailPage').then(m => ({ default: m.CampaignDetailPage })));
const CampaignEditPage = lazy(() => import('./features/campaigns/pages/CampaignEditPage').then(m => ({ default: m.CampaignEditPage })));
const LeadsPage = lazy(() => import('./features/leads/pages/LeadsPage').then(m => ({ default: m.LeadsPage })));
const LeadDetailPage = lazy(() => import('./features/leads/pages/LeadDetailPage').then(m => ({ default: m.LeadDetailPage })));
const ConversationPage = lazy(() => import('./features/messaging/pages/ConversationPage').then(m => ({ default: m.ConversationPage })));
const SettingsPage = lazy(() => import('./features/settings/pages/SettingsPage').then(m => ({ default: m.SettingsPage })));
const WhatsAppConnectionPage = lazy(() => import('./features/whatsapp-connection/pages/WhatsAppConnectionPage').then(m => ({ default: m.WhatsAppConnectionPage })));

function App() {
  useEffect(() => {
    return useAuthStore.getState().initialize();
  }, []);

  return (
    <BrowserRouter>
      <Toasts />
      <Suspense fallback={<LoadingSpinner size="lg" />}>
        <Routes>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/campaigns" element={<CampaignListPage />} />
            <Route path="/campaigns/new" element={<CampaignCreatePage />} />
            <Route path="/campaigns/:id" element={<CampaignDetailPage />} />
            <Route path="/campaigns/:id/edit" element={<CampaignEditPage />} />
            <Route path="/leads" element={<LeadsPage />} />
            <Route path="/leads/:id" element={<LeadDetailPage />} />
            <Route path="/messages" element={<ConversationPage />} />
            <Route path="/whatsapp" element={<WhatsAppConnectionPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
