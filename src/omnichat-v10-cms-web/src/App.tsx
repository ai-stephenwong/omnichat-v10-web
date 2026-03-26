import { Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { Skeleton } from '@/components/ui/skeleton';

// Lazy-loaded pages
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage'));
const MFASetupPage = lazy(() => import('@/pages/auth/MFASetupPage'));
const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'));
const PageListPage = lazy(() => import('@/pages/pages/PageListPage'));
const PageCreatePage = lazy(() => import('@/pages/pages/PageCreatePage'));
const PageEditorPage = lazy(() => import('@/pages/pages/PageEditorPage'));
const TranslationEditorPage = lazy(() => import('@/pages/content/TranslationEditorPage'));
const VersionHistoryPage = lazy(() => import('@/pages/content/VersionHistoryPage'));
const ContentPreviewPage = lazy(() => import('@/pages/content/ContentPreviewPage'));
const MediaLibraryPage = lazy(() => import('@/pages/media/MediaLibraryPage'));
const UserListPage = lazy(() => import('@/pages/users/UserListPage'));
const UserFormPage = lazy(() => import('@/pages/users/UserFormPage'));
const AuditLogPage = lazy(() => import('@/pages/audit/AuditLogPage'));
const AuditExportPage = lazy(() => import('@/pages/audit/AuditExportPage'));
const NotificationsPage = lazy(() => import('@/pages/notifications/NotificationsPage'));

function PageLoader() {
  return (
    <div className="space-y-4 p-6">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-4 w-96" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

export function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public auth routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Authenticated routes */}
        <Route element={<AuthGuard />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/pages" element={<PageListPage />} />
            <Route path="/pages/new" element={<PageCreatePage />} />
            <Route path="/pages/:pageId" element={<PageEditorPage />} />
            <Route path="/pages/:pageId/translations/:locale" element={<TranslationEditorPage />} />
            <Route path="/pages/:pageId/translations/:locale/versions" element={<VersionHistoryPage />} />
            <Route path="/pages/:pageId/translations/:locale/preview" element={<ContentPreviewPage />} />
            <Route path="/approvals" element={<PageListPage />} />
            <Route path="/media" element={<MediaLibraryPage />} />
            <Route path="/schedule" element={<DashboardPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/mfa-setup" element={<MFASetupPage />} />

            {/* Admin-only routes */}
            <Route element={<RoleGuard roles={['super_admin']} />}>
              <Route path="/users" element={<UserListPage />} />
              <Route path="/users/new" element={<UserFormPage />} />
              <Route path="/users/:userId" element={<UserFormPage />} />
            </Route>

            <Route element={<RoleGuard roles={['super_admin', 'admin']} />}>
              <Route path="/audit-log" element={<AuditLogPage />} />
              <Route path="/audit-log/export" element={<AuditExportPage />} />
            </Route>

            {/* Profile (accessible to all) */}
            <Route path="/profile" element={<UserFormPage />} />
          </Route>
        </Route>

        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
}
