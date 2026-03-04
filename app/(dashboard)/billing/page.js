'use client';

import { useEffect } from 'react';
import { useBillingStore } from '@/store';
import { useAuth } from '@/contexts/AuthContext';

export default function BillingPage() {
  const { plans, fetchPlans, upgrade, loading } = useBillingStore();
  const { user, loading: authLoading } = useAuth();
  const currentTier = user?.user_metadata?.tier || 'free';

  useEffect(() => {
    if (!authLoading) {
      fetchPlans().catch(console.error);
    }
  }, [authLoading, fetchPlans]);

  const handleUpgrade = async (tier) => {
    try {
      const response = await upgrade(tier, `${window.location.origin}/billing/success`);
      window.location.href = response.checkout_url;
    } catch (error) {
      console.error('Failed to start upgrade:', error);
    }
  };

  const getTierStyle = (tier) => {
    const styles = {
      free: 'bg-gray-800 text-gray-300',
      hobby: 'bg-gray-800 text-gray-300',
      pro: 'bg-gray-800 text-gray-300',
    };
    return styles[tier] || styles.free;
  };

  if ((loading || authLoading) && plans.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-gray-500">Loading plans...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-gray-100 tracking-tight">Billing & Plans</h1>
        <p className="text-gray-500 mt-1 text-sm sm:text-base">Manage your subscription and billing</p>
      </div>

      {/* Current Plan */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-gray-100 mb-2">Current Plan</h2>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium capitalize ${getTierStyle(currentTier)}`}>
                {currentTier}
              </span>
              {currentTier === 'free' && (
                <span className="text-gray-500 text-sm">Free forever</span>
              )}
            </div>
          </div>
          {currentTier !== 'pro' && (
            <button
              onClick={() => handleUpgrade(currentTier === 'free' ? 'hobby' : 'pro')}
              disabled={loading}
              className="w-full sm:w-auto px-4 py-2.5 bg-primary hover:bg-primary/90 text-white text-sm font-medium rounded-lg transition-all shadow-sm hover:shadow disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Upgrade Plan'}
            </button>
          )}
        </div>
      </div>

      {/* Plans Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        {plans.map((plan) => (
          <div
            key={plan.tier}
            className={`bg-gray-900 rounded-xl border-2 p-5 sm:p-6 transition-shadow hover:shadow-sm ${
              currentTier === plan.tier ? 'border-primary' : 'border-gray-800'
            }`}
          >
            {currentTier === plan.tier && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-primary text-white mb-4">
                Current Plan
              </span>
            )}

            <h3 className="text-lg sm:text-xl font-semibold text-gray-100 capitalize">{plan.tier}</h3>
            <div className="mt-2 mb-6">
              <span className="text-2xl sm:text-3xl font-bold text-gray-100">{plan.price_formatted}</span>
              {plan.price > 0 && <span className="text-gray-500 text-sm">/month</span>}
            </div>

            <ul className="space-y-3 mb-6">
              <li className="flex items-center gap-2.5 text-sm">
                <svg className="w-5 h-5 text-emerald-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-gray-300">{plan.limits?.max_databases ?? 'Unlimited'} databases</span>
              </li>
              <li className="flex items-center gap-2.5 text-sm">
                <svg className="w-5 h-5 text-emerald-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-gray-300">
                  {plan.limits?.max_storage_mb == null
                    ? 'Unlimited'
                    : plan.limits.max_storage_mb >= 1000
                      ? `${plan.limits.max_storage_mb / 1000} GB`
                      : `${plan.limits.max_storage_mb} MB`} storage/db
                </span>
              </li>
              <li className="flex items-center gap-2.5 text-sm">
                <svg className="w-5 h-5 text-emerald-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-gray-300">{plan.limits?.max_connections ?? 'Unlimited'} connections/db</span>
              </li>
              <li className="flex items-center gap-2.5 text-sm">
                <svg className="w-5 h-5 text-emerald-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-gray-300">
                  {plan.limits?.max_rows_per_table == null || plan.limits.max_rows_per_table === -1
                    ? 'Unlimited'
                    : plan.limits.max_rows_per_table.toLocaleString()} rows/table
                </span>
              </li>
              <li className="flex items-center gap-2.5 text-sm">
                {plan.limits?.backup_retention_days > 0 ? (
                  <>
                    <svg className="w-5 h-5 text-emerald-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-gray-300">{plan.limits.backup_retention_days} day backups</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 text-gray-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <span className="text-gray-400">No backups</span>
                  </>
                )}
              </li>
              <li className="flex items-center gap-2.5 text-sm">
                {plan.features?.custom_extensions ? (
                  <>
                    <svg className="w-5 h-5 text-emerald-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-gray-300">Custom extensions</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 text-gray-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <span className="text-gray-400">No custom extensions</span>
                  </>
                )}
              </li>
            </ul>

            {currentTier !== plan.tier && plan.tier !== 'free' && (
              <button
                onClick={() => handleUpgrade(plan.tier)}
                disabled={loading}
                className={`w-full py-2.5 px-4 rounded-lg text-sm font-medium transition-all disabled:opacity-50 ${
                  plan.tier === 'pro'
                    ? 'bg-purple-600 text-white hover:bg-purple-700'
                    : 'bg-primary text-white hover:bg-primary/90'
                }`}
              >
                {loading ? 'Processing...' : `Upgrade to ${plan.tier}`}
              </button>
            )}

            {currentTier === plan.tier && (
              <div className="w-full py-2.5 px-4 rounded-lg text-sm font-medium bg-gray-800 text-center text-gray-500">
                Current Plan
              </div>
            )}
          </div>
        ))}
      </div>

      {/* FAQ */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 sm:p-6">
        <h2 className="text-base sm:text-lg font-semibold text-gray-100 mb-4">Frequently Asked Questions</h2>
        <div className="space-y-4 sm:space-y-5">
          <div>
            <h3 className="font-medium text-gray-100 mb-1 text-sm sm:text-base">Can I cancel anytime?</h3>
            <p className="text-sm text-gray-500 leading-relaxed">Yes, you can cancel your subscription at any time. Your plan will remain active until the end of the billing period.</p>
          </div>
          <div>
            <h3 className="font-medium text-gray-100 mb-1 text-sm sm:text-base">What happens to my data if I downgrade?</h3>
            <p className="text-sm text-gray-500 leading-relaxed">Your data remains safe. If you exceed the new plan&apos;s limits, you won&apos;t be able to add more data until you&apos;re within limits or upgrade again.</p>
          </div>
          <div>
            <h3 className="font-medium text-gray-100 mb-1 text-sm sm:text-base">Do you offer refunds?</h3>
            <p className="text-sm text-gray-500 leading-relaxed">We offer a 7-day money-back guarantee for first-time subscribers.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
