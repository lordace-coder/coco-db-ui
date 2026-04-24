'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

const LIME = '#c8ff00';
const F = "'IBM Plex Mono', monospace";

function FullScreenSpinner({ label }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      background: '#050505',
      fontFamily: F,
      gap: 14,
    }}>
      <style>{`@keyframes _spin { to { transform: rotate(360deg); } }`}</style>
      <div style={{
        width: 36,
        height: 36,
        border: '2px solid rgba(255,255,255,0.07)',
        borderTop: `2px solid ${LIME}`,
        borderRadius: '50%',
        animation: '_spin .8s linear infinite',
      }} />
      <p style={{
        fontSize: 9,
        letterSpacing: '2.5px',
        color: 'rgba(255,255,255,0.2)',
        textTransform: 'uppercase',
        fontWeight: 600,
      }}>
        {label}
      </p>
    </div>
  );
}

export default function AuthGuard({ children }) {
  const router = useRouter();
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [hasCheckedAuth, setHasCheckedAuth] = useState(false);

  useEffect(() => {
    if (!authLoading) {
      setHasCheckedAuth(true);
    }
  }, [authLoading]);

  if (!hasCheckedAuth) {
    return <FullScreenSpinner label="Loading" />;
  }

  if (!isAuthenticated) {
    if (typeof window !== 'undefined') {
      const currentPath = window.location.pathname;
      router.push(`/login?from=${encodeURIComponent(currentPath)}`);
    }
    return <FullScreenSpinner label="Redirecting" />;
  }

  return children;
}
