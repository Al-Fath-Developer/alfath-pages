'use client';

import { useAuth } from '@/lib/auth-context';
import { useRole } from '@/hooks/useRole';
import { useApi } from '@/lib/use-api';
import SuperAdminDashboard from '@/components/internal/dashboard/layouts/SuperAdminDashboard';
import AdminDashboardLayout from '@/components/internal/dashboard/layouts/AdminDashboardLayout';
import KaderDashboardLayout from '@/components/internal/dashboard/layouts/KaderDashboardLayout';
import LoadingSpinner from '@/components/shared/LoadingSpinner';

export default function DashboardPage() {
  const { user } = useAuth();
  const { isAdmin } = useRole();
  const { data, isLoading } = useApi('/api/dashboard');

  if (!user) return <LoadingSpinner />;

  if (user.role === 'SUPER_ADMIN') {
    return <SuperAdminDashboard />;
  }

  if (isAdmin) {
    return <AdminDashboardLayout data={data} isLoading={isLoading} />;
  }

  return <KaderDashboardLayout data={data} isLoading={isLoading} />;
}
