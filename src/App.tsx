import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CaseProvider } from './context/CaseContext';
import { AppLayout } from './components/AppLayout';

// 10 Complete Views
import { LandingView } from './views/LandingView';
import { LoginView } from './views/LoginView';
import { DashboardView } from './views/DashboardView';
import { CasesView } from './views/CasesView';
import { CaseDetailView } from './views/CaseDetailView';
import { QueueView } from './views/QueueView';
import { UploadView } from './views/UploadView';
import { AnalyticsView } from './views/AnalyticsView';
import { ReportView } from './views/ReportView';
import { SettingsView } from './views/SettingsView';

// JusticeFlow Priority Pour Stage (Hydraulic Evidence Scoring Stage)
import JusticeTriageStageDemo from '@/components/ui/demo';

export const App: React.FC = () => {
  return (
    <CaseProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          {/* Public Landing & Authentication */}
          <Route path="/" element={<LandingView />} />
          <Route path="/login" element={<LoginView />} />

          {/* Interactive Judicial Priority Pouring Physics Stage */}
          <Route path="/triage-stage" element={<JusticeTriageStageDemo />} />
          <Route path="/priority-stage" element={<JusticeTriageStageDemo />} />
          <Route path="/coffee" element={<JusticeTriageStageDemo />} />

          {/* Internal Judicial Management Views with persistent Sidebar */}
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardView />} />
            <Route path="/cases" element={<CasesView />} />
            <Route path="/cases/:id" element={<CaseDetailView />} />
            <Route path="/queue" element={<QueueView />} />
            <Route path="/upload" element={<UploadView />} />
            <Route path="/analytics" element={<AnalyticsView />} />
            <Route path="/report" element={<ReportView />} />
            <Route path="/settings" element={<SettingsView />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </CaseProvider>
  );
};

export default App;
