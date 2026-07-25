import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './shared/hooks/useAuth';
import { MainLayout } from './layouts/MainLayout';
import { AuthLayout } from './layouts/AuthLayout';
import { LoginPage } from './features/auth/pages/LoginPage';
import { RegisterPage } from './features/auth/pages/RegisterPage';
import { DashboardPage } from './features/dashboard/pages/DashboardPage';
import { CampaignListPage } from './features/campaigns/pages/CampaignListPage';
import { CampaignCreatePage } from './features/campaigns/pages/CampaignCreatePage';
import { CampaignDetailPage } from './features/campaigns/pages/CampaignDetailPage';
import { CampaignEditPage } from './features/campaigns/pages/CampaignEditPage';
import { LeadsPage } from './features/leads/pages/LeadsPage';
import { LeadDetailPage } from './features/leads/pages/LeadDetailPage';
import { ConversationPage } from './features/messaging/pages/ConversationPage';
import { SettingsPage } from './features/settings/pages/SettingsPage';
import { WhatsAppConnectionPage } from './features/whatsapp-connection/pages/WhatsAppConnectionPage';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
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
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
