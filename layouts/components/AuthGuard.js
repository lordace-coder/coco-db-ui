'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { db } from '@/lib/cocobase';

/**
 * AuthGuard Component
 * Protects child components by ensuring user is authenticated
 * Shows a loading spinner while auth is being determined
 * Redirects to login if not authenticated
 *
 * Usage:
 * <AuthGuard>
 *   <YourProtectedContent />
 * </AuthGuard>
 */
export default function AuthGuard({ children }) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [hasCheckedAuth, setHasCheckedAuth] = useState(false);

  useEffect(() => {
    // After auth context has finished loading, check if user is authenticated
    if (!authLoading) {
      setHasCheckedAuth(true);
    }
  }, [authLoading]);

  // If auth is still loading, show loading spinner
  if (!hasCheckedAuth) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-gray-800 border-t-primary rounded-full animate-spin"></div>
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Check if user is authenticated
  const isAuthenticated = user !== null && (db.auth.isAuthenticated?.() ?? false);

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    // Get the current path to redirect back after login
    if (typeof window !== 'undefined') {
      const currentPath = window.location.pathname;
      const loginUrl = `/login?from=${encodeURIComponent(currentPath)}`;
      router.push(loginUrl);
    }

    // Show loading state while redirecting
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-950">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-gray-800 border-t-primary rounded-full animate-spin"></div>
          <p className="text-gray-400">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  // User is authenticated, render children
  return children;
}
