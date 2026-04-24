'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

export function useProtectedRoute() {
  const router = useRouter();
  const { user, loading: authLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
      router.push(`/login?from=${encodeURIComponent(currentPath)}`);
    }
  }, [authLoading, isAuthenticated, router]);

  return {
    isAuthenticated,
    isLoading: authLoading,
    user,
  };
}
