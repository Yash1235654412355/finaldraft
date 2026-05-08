import { Suspense, useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { api } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/auth';
import { AppShell } from '@/components/layout';
import { GlobalSearch } from '@/components/misc';
import { Card, Skeleton } from '@/components/ui';
import LandingPage from '@/pages/LandingPage';
import AuthPage from '@/pages/AuthPage';
import CallbackPage from '@/pages/CallbackPage';
import ResetPasswordPage from '@/pages/ResetPasswordPage';
import DashboardPage from '@/pages/DashboardPage';
import FeedPage from '@/pages/FeedPage';
import DiscoverPage from '@/pages/DiscoverPage';
import MessagesPage from '@/pages/MessagesPage';
import NotificationsPage from '@/pages/NotificationsPage';
import SettingsPage from '@/pages/SettingsPage';
import PublicProfilePage from '@/pages/PublicProfilePage';
import ProjectDetailsPage from '@/pages/ProjectDetailsPage';
import AdminPage from '@/pages/AdminPage';
import ProfileMePage from '@/pages/ProfileMePage';
import { useUiStore } from '@/store/ui';

function ProtectedRoute({ children }: { children: JSX.Element }) {
  const user = useAuthStore((state) => state.user);
  const initialized = useAuthStore((state) => state.initialized);
  if (!initialized) return <LoadingScreen />;
  if (!user) return <Navigate to="/auth" replace />;
  return children;
}

function AdminRoute({ children }: { children: JSX.Element }) {
  const profile = useAuthStore((state) => state.profile);
  if (profile?.role !== 'admin') return <Navigate to="/feed" replace />;
  return children;
}

function LoadingScreen() {
  return (
    <div className="grid min-h-screen place-items-center p-6">
      <Card className="w-full max-w-md space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-12 w-1/2" />
      </Card>
    </div>
  );
}

export default function App() {
  const bootstrap = useAuthStore((state) => state.bootstrap);
  const setTheme = useUiStore((state) => state.setTheme);

  useEffect(() => {
    bootstrap().catch(console.error);
    supabase.auth.getSession().then(({ data }) => {
      const profileTheme = data.session?.user?.user_metadata?.theme as 'light' | 'dark' | 'system' | undefined;
      if (profileTheme) setTheme(profileTheme);
    });
  }, [bootstrap, setTheme]);

  return (
    <>
      <GlobalSearch />
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/auth/callback" element={<CallbackPage />} />
          <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
          <Route path="/u/:username" element={<PublicProfilePage />} />
          <Route path="/projects/:id" element={<ProjectDetailsPage />} />

          <Route path="/dashboard" element={<ProtectedRoute><AppShell><DashboardPage /></AppShell></ProtectedRoute>} />
          <Route path="/feed" element={<ProtectedRoute><AppShell><FeedPage /></AppShell></ProtectedRoute>} />
          <Route path="/discover" element={<ProtectedRoute><AppShell><DiscoverPage /></AppShell></ProtectedRoute>} />
          <Route path="/messages" element={<ProtectedRoute><AppShell><MessagesPage /></AppShell></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><AppShell><NotificationsPage /></AppShell></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><AppShell><SettingsPage /></AppShell></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><AppShell><ProfileMePage /></AppShell></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute><AdminRoute><AppShell><AdminPage /></AppShell></AdminRoute></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}
