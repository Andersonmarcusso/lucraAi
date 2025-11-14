
'use client';

import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from '@/components/theme-provider';
import { AuthProvider } from '@/contexts/auth-provider';
import { FcmProvider } from '@/contexts/fcm-provider';
import FcmInitializer from '@/components/fcm-initializer';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
        attribute="class"
        defaultTheme="dark"
        enableSystem={false}
        disableTransitionOnChange
    >
      <AuthProvider>
        <FcmProvider>
          <FcmInitializer />
          {children}
          <Toaster />
        </FcmProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
