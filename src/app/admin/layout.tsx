
'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/contexts/auth-provider';
import { useProfile } from '@/hooks/use-profile';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { AdminSidebar } from '@/components/layout/admin-sidebar';
import InitialLoadingScreen from '@/components/initial-loading-screen';
import UnauthorizedView from '@/components/auth/unauthorized-view';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading: authLoading } = useAuth();
  const { profile, loading: profileLoading } = useProfile();
  const router = useRouter();
  const pathname = usePathname();

  const isLoading = authLoading || profileLoading;

  useEffect(() => {
    if (isLoading) {
      return; // Do nothing while loading
    }
    
    // If not loading and not logged in, redirect to the admin login page
    if (!user) {
        const redirectUrl = `/admin/login?redirect=${encodeURIComponent(pathname)}`;
        router.replace(redirectUrl);
    }
  }, [user, isLoading, pathname, router]);

  // Don't apply the admin layout to the login page itself
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }
  
  // While loading, or if there's no user yet (and we're waiting for the redirect), show the loader.
  if (isLoading || !user || !profile) {
    return <InitialLoadingScreen />;
  }

  // If user is logged in, but their profile indicates they are not an admin, show unauthorized view.
  if (user && profile.role !== 'admin') {
    return <UnauthorizedView />;
  }
  
  // If all checks pass, render the protected admin layout with its content.
  return (
    <SidebarProvider>
      <AdminSidebar />
      <SidebarInset>{children}</SidebarInset>
    </SidebarProvider>
  );
}
