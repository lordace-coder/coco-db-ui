'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { databasesApi } from '@lib/api';

export default function NewDatabasePage() {
  const [nameSuffix, setNameSuffix] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const database = await databasesApi.create(nameSuffix);
      router.push(`/databases/${database.id}`);
    } catch (err) {
      setError(err.detail || 'Failed to create database');
    } finally {
      setLoading(false);
    }
  };

  const validateName = (value) => {
    const regex = /^[a-z0-9-]*$/;
    return regex.test(value);
  };

  const handleNameChange = (e) => {
    const value = e.target.value.toLowerCase();
    if (validateName(value)) {
      setNameSuffix(value);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm mb-6">
        <Link href="/databases" className="text-text hover:text-dark">
          Databases
        </Link>
        <svg className="w-4 h-4 text-text" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-dark">New Database</span>
      </div>

      <div className="bg-gray-900 rounded-xl border border-border p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
            </svg>
          </div>
          <h1 className="text-2xl font-semibold text-dark mb-2">Create New Database</h1>
          <p className="text-text">
            Provision a new PostgreSQL database in seconds
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-error/10 border border-error/20 rounded-lg text-error text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-dark mb-2">
              Database Name (Optional)
            </label>
            <div className="flex items-center">
              <span className="px-4 py-3 bg-theme-light border border-r-0 border-border rounded-l-lg text-text text-sm">
                cocodb_
              </span>
              <input
                id="name"
                type="text"
                value={nameSuffix}
                onChange={handleNameChange}
                placeholder="myapp"
                className="flex-1 px-4 py-3 border border-border rounded-r-lg focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              />
            </div>
            <p className="text-xs text-text mt-2">
              Only lowercase letters, numbers, and hyphens. Leave empty for auto-generated name.
            </p>
          </div>

          {/* Tier Limits Info */}
          <div className="bg-theme-light rounded-lg p-4">
            <h3 className="text-sm font-medium text-dark mb-3">Free Tier Limits</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-text">100 MB storage</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-text">5 connections</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-text">10,000 rows/table</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-text">SSL connections</span>
              </div>
            </div>
            <Link href="/billing" className="inline-block mt-3 text-sm text-primary hover:text-primary-hover">
              Upgrade for more resources →
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 px-4 bg-primary hover:bg-primary-hover text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating...
                </span>
              ) : (
                'Create Database'
              )}
            </button>
            <Link
              href="/databases"
              className="px-6 py-3 border border-border rounded-lg text-dark hover:bg-theme-light transition-colors font-medium"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
