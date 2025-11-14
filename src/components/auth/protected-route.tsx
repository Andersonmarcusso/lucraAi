'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-provider';
import InitialLoadingScreen from '@/components/initial-loading-screen';

/**
 * This component protects routes by ensuring the user is authenticated.
 * It also handles redirecting logged-in users away from public pages like login.
 */
export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const isPublicPage = pathname === '/login' || pathname.startsWith('/politica-de-privacidade') || pathname.startsWith('/termos-de-servico') || pathname.startsWith('/excluir-conta');
  
  useEffect(() => {
    // Wait until authentication loading is complete
    if (authLoading) {
      return;
    }

    // SCENARIO 1: User is not logged in.
    if (!user) {
      // If they are not on a public page, redirect to login.
      if (!isPublicPage) {
        router.replace('/login');
      }
      return; // Do nothing more if not logged in.
    }

    // SCENARIO 2: User IS logged in.
    // If we are on a page that logged-in users shouldn't see (like login), redirect to the main page.
    if (isPublicPage) {
        router.replace('/');
    }

  }, [user, authLoading, pathname, router, isPublicPage]);
  
  // Show a loading screen while we wait for auth data.
  if (authLoading) {
    return <InitialLoadingScreen />;
  }
  
  // Prevent flashing content while redirects are being decided.
  // If not logged in and trying to access a protected page, show loader until redirect happens.
  if (!user && !isPublicPage) {
    return <InitialLoadingScreen />;
  }

  // If logged in but on a public page, show loader until redirect happens.
  if (user && isPublicPage) {
      return <InitialLoadingScreen />;
  }

  // If all checks pass, render the protected content.
  return <>{children}</>;
}
