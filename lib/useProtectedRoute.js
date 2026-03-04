'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { db } from '@/lib/cocobase';

/**
 * Custom hook to protect routes that require authentication
 * Checks if user is authenticated using db.auth.isAuthenticated()
 * Redirects to login if not authenticated
 *
 * @returns {Object} { isAuthenticated: boolean, isLoading: boolean, user: Object|null }
 *
 * Usage:
 * const { isAuthenticated, isLoading, user } = useProtectedRoute();
 *
 * if (isLoading) return <LoadingSpinner />;
 * if (!isAuthenticated) return null; // AuthGuard will handle redirect
 *
 * return <ProtectedContent />;
 */
export function useProtectedRoute() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    // Only check after auth loading is complete
    if (authLoading) {
      return;
    }

    // Check if user is authenticated using both the context and Cocobase SDK
    const isAuthenticated = user && db.auth.isAuthenticated?.();

    // If not authenticated, redirect to login
    if (!isAuthenticated) {
      // Get the current path to redirect back after login
      const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
      const loginUrl = `/login?from=${encodeURIComponent(currentPath)}`;
      router.push(loginUrl);
    }
  }, [authLoading, user, router]);

  return {
    isAuthenticated: user !== null && (db.auth.isAuthenticated?.() ?? false),
    isLoading: authLoading,
    user,
  };
}
