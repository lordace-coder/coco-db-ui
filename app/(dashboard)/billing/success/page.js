'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useBillingStore } from '@/store';

const LIME = '#c8ff00';
const DARK_BG = '#050505';

export default function BillingSuccessPage() {
  const router = useRouter();
  const { fetchCurrentPlan } = useBillingStore();
  const [countdown, setCountdown] = useState(5);

  // Re-fetch the current plan so the store reflects the upgrade
  // (webhook may have already processed by the time user lands here)
  useEffect(() => {
    fetchCurrentPlan().catch(() => {});
  }, [fetchCurrentPlan]);

  // Auto-redirect after 5 seconds
  useEffect(() => {
    if (countdown <= 0) {
      router.push('/dashboard');
      return;
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown, router]);

  return (
    <div
      style={{
        background: DARK_BG,
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'IBM Plex Mono', monospace",
        padding: '24px',
      }}
    >
      <div style={{ textAlign: 'center', maxWidth: 480 }}>
        {/* Animated checkmark */}
        <div
          style={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: `${LIME}15`,
            border: `2px solid ${LIME}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 32px',
            animation: 'pop 0.4s cubic-bezier(.16,1,.3,1)',
          }}
        >
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={LIME} strokeWidth="2.5">
            <path d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1
          style={{
            fontSize: 32,
            fontWeight: 700,
            color: '#fff',
            marginBottom: 16,
            letterSpacing: '-0.02em',
          }}
        >
          You're all set!
        </h1>

        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14, lineHeight: 1.8, marginBottom: 12 }}>
          Your payment was received. Your plan is being activated — this usually takes a few seconds.
        </p>

        <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13, lineHeight: 1.7, marginBottom: 40 }}>
          You'll receive a confirmation email shortly. Your databases have been upgraded to the new plan limits automatically.
        </p>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => router.push('/dashboard')}
            style={{
              padding: '12px 28px',
              background: LIME,
              border: 'none',
              borderRadius: 10,
              color: '#080808',
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: '0.5px',
              cursor: 'pointer',
              fontFamily: "'IBM Plex Mono', monospace",
            }}
          >
            Go to Dashboard
          </button>
          <button
            onClick={() => router.push('/databases/new')}
            style={{
              padding: '12px 28px',
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 10,
              color: 'rgba(255,255,255,0.5)',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: "'IBM Plex Mono', monospace",
            }}
          >
            Create Database
          </button>
        </div>

        <p style={{ marginTop: 32, fontSize: 11, color: 'rgba(255,255,255,0.2)', letterSpacing: 1 }}>
          Redirecting to dashboard in {countdown}s...
        </p>
      </div>

      <style>{`
        @keyframes pop {
          from { transform: scale(0.6); opacity: 0; }
          to   { transform: scale(1);   opacity: 1; }
        }
      `}</style>
    </div>
  );
}
