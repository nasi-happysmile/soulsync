import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ToastBanner } from './components/ToastBanner';
import { SoulSyncProvider } from './context/SoulSyncContext';
import { AuthPage } from './pages/AuthPage';
import { DailyAnalysisPage } from './pages/DailyAnalysisPage';
import { DailyLifestylePage } from './pages/DailyLifestylePage';
import { DashboardPage } from './pages/DashboardPage';
import { EmotionBubblesPage } from './pages/EmotionBubblesPage';
import { EnterPersonalSpacePage } from './pages/EnterPersonalSpacePage';
import { JournalHistoryPage } from './pages/JournalHistoryPage';
import { MoodQuadrantPage } from './pages/MoodQuadrantPage';
import { MoodReflectionPage } from './pages/MoodReflectionPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { PersonalInfoSetupPage } from './pages/PersonalInfoSetupPage';
import { PhysicalHealthPage } from './pages/PhysicalHealthPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';
import { SplashWelcomePage } from './pages/SplashWelcomePage';
import { TimelinePage } from './pages/TimelinePage';
import { WeeklyReportPage } from './pages/WeeklyReportPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export const App: React.FC = () => {
  return (
    <SoulSyncProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<SplashWelcomePage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/onboarding" element={<PersonalInfoSetupPage />} />
          <Route path="/welcome" element={<EnterPersonalSpacePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/checkin/physical" element={<PhysicalHealthPage />} />
          <Route path="/checkin/mood" element={<MoodQuadrantPage />} />
          <Route path="/checkin/bubbles" element={<EmotionBubblesPage />} />
          <Route path="/checkin/reflection" element={<MoodReflectionPage />} />
          <Route path="/checkin/lifestyle" element={<DailyLifestylePage />} />
          <Route path="/analysis" element={<DailyAnalysisPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/weekly-report" element={<WeeklyReportPage />} />
          <Route path="/timeline" element={<TimelinePage />} />
          <Route path="/journal" element={<JournalHistoryPage />} />
          <Route path="/profile" element={<ProfileSettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastBanner />
      </BrowserRouter>
    </SoulSyncProvider>
  );
};

export default App;
