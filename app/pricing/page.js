'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { billingApi } from '@lib/api';

const tierColors = {
  free: 'border-tier-free',
  hobby: 'border-tier-hobby',
  pro: 'border-tier-pro',
};

export default function PricingPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [billingCycle, setBillingCycle] = useState('monthly');

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const response = await billingApi.getPlans();
      setPlans(response.plans || []);
    } catch (error) {
      console.error('Failed to load plans:', error);
      // Fallback plans if API fails
      setPlans([
        {
          tier: 'free',
          price: 0,
          price_formatted: 'Free',
          limits: { max_databases: 2, max_storage_mb: 100, max_connections: 5, max_rows_per_table: 10000, backup_retention_days: 0 },
          features: { api_access: true, ssl_connections: true, custom_extensions: false },
        },
        {
          tier: 'hobby',
          price: 5,
          price_formatted: '$5/month',
          limits: { max_databases: 5, max_storage_mb: 1000, max_connections: 20, max_rows_per_table: 100000, backup_retention_days: 7 },
          features: { api_access: true, ssl_connections: true, custom_extensions: false },
        },
        {
          tier: 'pro',
          price: 25,
          price_formatted: '$25/month',
          limits: { max_databases: 20, max_storage_mb: 10000, max_connections: 100, max_rows_per_table: -1, backup_retention_days: 30 },
          features: { api_access: true, ssl_connections: true, custom_extensions: true, point_in_time_recovery: true },
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-theme-light">
      {/* Header */}
      <header className="bg-white border-b border-border">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
              </svg>
            </div>
            <span className="text-xl font-semibold text-dark">CocoDB</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-text hover:text-dark">
              Sign In
            </Link>
            <Link
              href="/signup"
              className="px-4 py-2 bg-primary hover:bg-primary-hover text-white font-medium rounded-lg transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-16 text-center">
        <div className="container mx-auto px-6">
          <h1 className="text-4xl md:text-5xl font-bold text-dark mb-4">
            Simple, Transparent Pricing
          </h1>
          <p className="text-xl text-text max-w-2xl mx-auto">
            Start free and scale as you grow. No hidden fees, no surprises.
          </p>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="pb-20">
        <div className="container mx-auto px-6">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {plans.map((plan, index) => (
                <div
                  key={plan.tier}
                  className={`bg-white rounded-2xl border-2 p-8 ${
                    index === 1 ? 'border-primary shadow-lg scale-105' : tierColors[plan.tier]
                  }`}
                >
                  {index === 1 && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary text-white mb-4">
                      Most Popular
                    </span>
                  )}

                  <h3 className="text-2xl font-bold text-dark capitalize">{plan.tier}</h3>
                  <div className="mt-4 mb-8">
                    <span className="text-4xl font-bold text-dark">
                      {plan.price === 0 ? 'Free' : `$${plan.price}`}
                    </span>
                    {plan.price > 0 && <span className="text-text">/month</span>}
                  </div>

                  <ul className="space-y-4 mb-8">
                    <li className="flex items-center gap-3">
                      <svg className="w-5 h-5 text-success flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-dark">{plan.limits.max_databases} databases</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <svg className="w-5 h-5 text-success flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-dark">
                        {plan.limits.max_storage_mb >= 1000
                          ? `${plan.limits.max_storage_mb / 1000} GB`
                          : `${plan.limits.max_storage_mb} MB`} storage per DB
                      </span>
                    </li>
                    <li className="flex items-center gap-3">
                      <svg className="w-5 h-5 text-success flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-dark">{plan.limits.max_connections} connections per DB</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <svg className="w-5 h-5 text-success flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-dark">
                        {plan.limits.max_rows_per_table === -1
                          ? 'Unlimited'
                          : plan.limits.max_rows_per_table.toLocaleString()}{' '}
                        rows per table
                      </span>
                    </li>
                    <li className="flex items-center gap-3">
                      {plan.limits.backup_retention_days > 0 ? (
                        <>
                          <svg className="w-5 h-5 text-success flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span className="text-dark">{plan.limits.backup_retention_days} day backups</span>
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5 text-light flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          <span className="text-text">No backups</span>
                        </>
                      )}
                    </li>
                    <li className="flex items-center gap-3">
                      {plan.features.custom_extensions ? (
                        <>
                          <svg className="w-5 h-5 text-success flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span className="text-dark">Custom extensions</span>
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5 text-light flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          <span className="text-text">No custom extensions</span>
                        </>
                      )}
                    </li>
                  </ul>

                  <Link
                    href="/signup"
                    className={`block w-full py-3 px-4 text-center font-medium rounded-lg transition-colors ${
                      index === 1
                        ? 'bg-primary hover:bg-primary-hover text-white'
                        : 'bg-theme-light hover:bg-border text-dark'
                    }`}
                  >
                    {plan.price === 0 ? 'Start Free' : 'Get Started'}
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Feature Comparison */}
      <section className="py-16 bg-white border-t border-border">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-dark text-center mb-12">Compare All Features</h2>

          <div className="max-w-4xl mx-auto overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-4 px-4 font-medium text-text">Feature</th>
                  <th className="text-center py-4 px-4 font-medium text-dark">Free</th>
                  <th className="text-center py-4 px-4 font-medium text-dark">Hobby</th>
                  <th className="text-center py-4 px-4 font-medium text-dark">Pro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="py-4 px-4 text-text">Databases</td>
                  <td className="py-4 px-4 text-center text-dark">2</td>
                  <td className="py-4 px-4 text-center text-dark">5</td>
                  <td className="py-4 px-4 text-center text-dark">20</td>
                </tr>
                <tr>
                  <td className="py-4 px-4 text-text">Storage per DB</td>
                  <td className="py-4 px-4 text-center text-dark">100 MB</td>
                  <td className="py-4 px-4 text-center text-dark">1 GB</td>
                  <td className="py-4 px-4 text-center text-dark">10 GB</td>
                </tr>
                <tr>
                  <td className="py-4 px-4 text-text">Connections per DB</td>
                  <td className="py-4 px-4 text-center text-dark">5</td>
                  <td className="py-4 px-4 text-center text-dark">20</td>
                  <td className="py-4 px-4 text-center text-dark">100</td>
                </tr>
                <tr>
                  <td className="py-4 px-4 text-text">Team Members</td>
                  <td className="py-4 px-4 text-center text-light">-</td>
                  <td className="py-4 px-4 text-center text-dark">5</td>
                  <td className="py-4 px-4 text-center text-dark">20</td>
                </tr>
                <tr>
                  <td className="py-4 px-4 text-text">Backup Retention</td>
                  <td className="py-4 px-4 text-center text-light">-</td>
                  <td className="py-4 px-4 text-center text-dark">7 days</td>
                  <td className="py-4 px-4 text-center text-dark">30 days</td>
                </tr>
                <tr>
                  <td className="py-4 px-4 text-text">Auto-pause</td>
                  <td className="py-4 px-4 text-center text-dark">7 days</td>
                  <td className="py-4 px-4 text-center text-dark">Never</td>
                  <td className="py-4 px-4 text-center text-dark">Never</td>
                </tr>
                <tr>
                  <td className="py-4 px-4 text-text">SLA</td>
                  <td className="py-4 px-4 text-center text-light">-</td>
                  <td className="py-4 px-4 text-center text-dark">99%</td>
                  <td className="py-4 px-4 text-center text-dark">99.9%</td>
                </tr>
                <tr>
                  <td className="py-4 px-4 text-text">Support</td>
                  <td className="py-4 px-4 text-center text-dark">Community</td>
                  <td className="py-4 px-4 text-center text-dark">Email</td>
                  <td className="py-4 px-4 text-center text-dark">Priority</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-white border-t border-border">
        <div className="container mx-auto px-6 text-center text-text">
          <p>© 2024 CocoDB. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
