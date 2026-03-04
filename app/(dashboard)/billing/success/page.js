'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { billingApi } from '@lib/api';

function SuccessContent() {
  const searchParams = useSearchParams();
  const reference = searchParams.get('reference');
  const [status, setStatus] = useState('verifying');
  const [paymentInfo, setPaymentInfo] = useState(null);

  useEffect(() => {
    if (reference) {
      verifyPayment();
    } else {
      setStatus('success');
    }
  }, [reference]);

  const verifyPayment = async () => {
    try {
      const result = await billingApi.verifyPayment(reference);
      setPaymentInfo(result);
      setStatus(result.status === 'success' ? 'success' : 'failed');
    } catch (error) {
      console.error('Failed to verify payment:', error);
      setStatus('failed');
    }
  };

  if (status === 'verifying') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-dark">Verifying your payment...</h2>
          <p className="text-text mt-2">Please wait while we confirm your subscription.</p>
        </div>
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-error/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-error" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-2xl font-semibold text-dark mb-2">Payment Failed</h2>
          <p className="text-text mb-6">
            We couldn't process your payment. Please try again or contact support if the issue persists.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              href="/billing"
              className="px-6 py-2 bg-primary hover:bg-primary-hover text-white font-medium rounded-lg transition-colors"
            >
              Try Again
            </Link>
            <Link
              href="/dashboard"
              className="px-6 py-2 border border-border rounded-lg hover:bg-theme-light transition-colors"
            >
              Go to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl font-semibold text-dark mb-2">Payment Successful!</h2>
        <p className="text-text mb-6">
          {paymentInfo ? (
            <>Your plan has been upgraded to <strong className="capitalize">{paymentInfo.tier}</strong>. Enjoy your new features!</>
          ) : (
            <>Thank you for your subscription. Your account has been upgraded.</>
          )}
        </p>

        {paymentInfo && (
          <div className="bg-theme-light rounded-lg p-4 mb-6 text-left">
            <h3 className="font-medium text-dark mb-2">Payment Details</h3>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-text">Amount</span>
                <span className="text-dark">${paymentInfo.amount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text">Reference</span>
                <span className="text-dark font-mono text-xs">{paymentInfo.reference}</span>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-center gap-4">
          <Link
            href="/dashboard"
            className="px-6 py-2 bg-primary hover:bg-primary-hover text-white font-medium rounded-lg transition-colors"
          >
            Go to Dashboard
          </Link>
          <Link
            href="/databases/new"
            className="px-6 py-2 border border-border rounded-lg hover:bg-theme-light transition-colors"
          >
            Create Database
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function BillingSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    }>
      <SuccessContent />
    </Suspense>
  );
}
