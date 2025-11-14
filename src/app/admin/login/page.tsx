'use client';

import { Suspense } from 'react';
import AdminLoginForm from '@/components/admin/admin-login-form';
import { Loader2 } from 'lucide-react';

function Loading() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <Loader2 className="h-8 w-8 animate-spin" />
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<Loading />}>
      <AdminLoginForm />
    </Suspense>
  );
}
