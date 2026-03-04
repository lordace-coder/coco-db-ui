'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useDatabaseStore, useActivityStore } from '@/store';
import { useAuth } from '@/contexts/AuthContext';

export default function DashboardPage() {
  const { databases, fetchDatabases, loading: dbLoading } = useDatabaseStore();
  const { warnings, summary, fetchActiveWarnings, fetchSummary, loading: activityLoading } = useActivityStore();
  const { loading: authLoading } = useAuth();

  const loading = dbLoading || activityLoading || authLoading;

  useEffect(() => {
    // Wait for auth to be ready before fetching
    if (!authLoading) {
      Promise.all([
        fetchDatabases(0, 5),
        fetchSummary(),
        fetchActiveWarnings(),
      ]).catch(console.error);
    }
  }, [authLoading, fetchDatabases, fetchSummary, fetchActiveWarnings]);

  const getStatusColor = (status) => {
    const colors = {
      active: 'bg-emerald-500',
      paused: 'bg-amber-500',
      provisioning: 'bg-blue-500',
      error: 'bg-red-500',
    };
    return colors[status] || 'bg-gray-400';
  };

  const getStatusBadge = (status) => {
    const styles = {
      active: 'bg-gray-800 text-gray-300 ring-gray-700/50',
      paused: 'bg-gray-800 text-gray-300 ring-gray-700/50',
      provisioning: 'bg-gray-800 text-gray-300 ring-gray-700/50',
      error: 'bg-gray-800 text-gray-400 ring-gray-700/50',
    };
    return styles[status] || 'bg-gray-800 text-gray-300 ring-gray-700/50';
  };

  if (loading && databases.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-gray-100 tracking-tight">Dashboard</h1>
          <p className="text-gray-500 mt-1 text-sm sm:text-base">Overview of your databases and activity</p>
        </div>
        <Link
          href="/databases/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary/90 text-white text-sm font-medium rounded-lg transition-all shadow-sm hover:shadow"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Database
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 sm:p-5 hover:border-gray-700 transition-colors">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-800 rounded-xl flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-xl sm:text-2xl font-semibold text-gray-100">{databases.length}</p>
              <p className="text-xs sm:text-sm text-gray-500 truncate">Databases</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 sm:p-5 hover:border-gray-700 transition-colors">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-800 rounded-xl flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-xl sm:text-2xl font-semibold text-gray-100">
                {databases.filter((db) => db.status === 'active').length}
              </p>
              <p className="text-xs sm:text-sm text-gray-500 truncate">Active</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 sm:p-5 hover:border-gray-700 transition-colors">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-800 rounded-xl flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-xl sm:text-2xl font-semibold text-gray-100">{summary?.total_actions_7d || 0}</p>
              <p className="text-xs sm:text-sm text-gray-500 truncate">Actions (7d)</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 sm:p-5 hover:border-gray-700 transition-colors">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-800 rounded-xl flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-xl sm:text-2xl font-semibold text-gray-100">{warnings.length}</p>
              <p className="text-xs sm:text-sm text-gray-500 truncate">Warnings</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Recent Databases */}
        <div className="lg:col-span-2 bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
          <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-gray-800">
            <h2 className="text-base sm:text-lg font-semibold text-gray-100">Recent Databases</h2>
            <Link href="/databases" className="text-sm font-medium text-primary hover:text-primary/80 transition-colors">
              View all →
            </Link>
          </div>
          <div className="divide-y divide-gray-800">
            {databases.length === 0 ? (
              <div className="px-4 sm:px-6 py-12 text-center">
                <div className="w-14 h-14 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-7 h-7 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                  </svg>
                </div>
                <h3 className="text-sm font-medium text-gray-100 mb-1">No databases yet</h3>
                <p className="text-sm text-gray-500 mb-4">Get started by creating your first database.</p>
                <Link
                  href="/databases/new"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  Create database
                </Link>
              </div>
            ) : (
              databases.slice(0, 5).map((db) => (
                <Link
                  key={db.id}
                  href={`/databases/${db.id}`}
                  className="flex items-center justify-between px-4 sm:px-6 py-4 hover:bg-gray-800/50 transition-colors group"
                >
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-gray-700 transition-colors">
                      <svg className="w-5 h-5 text-gray-600 group-hover:text-gray-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-gray-100 truncate group-hover:text-gray-200 transition-colors">{db.db_name}</p>
                      <p className="text-sm text-gray-500 truncate">
                        {db.storage_mb} MB / {db.max_storage_mb} MB
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className={`hidden sm:inline-flex items-center px-2 py-1 rounded-md text-xs font-medium ring-1 ring-inset capitalize ${getStatusBadge(db.status)}`}>
                      {db.status}
                    </span>
                    <span className={`sm:hidden w-2 h-2 rounded-full ${getStatusColor(db.status)}`}></span>
                    <svg className="w-4 h-4 text-gray-600 group-hover:text-gray-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Active Warnings */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
          <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-gray-800">
            <h2 className="text-base sm:text-lg font-semibold text-gray-100">Active Warnings</h2>
            <Link href="/activity" className="text-sm font-medium text-primary hover:text-primary/80 transition-colors">
              View all →
            </Link>
          </div>
          <div className="divide-y divide-gray-800">
            {warnings.length === 0 ? (
              <div className="px-4 sm:px-6 py-12 text-center">
                <div className="w-14 h-14 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-7 h-7 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-sm font-medium text-gray-100 mb-1">All clear!</h3>
                <p className="text-sm text-gray-500">No active warnings to show.</p>
              </div>
            ) : (
              warnings.slice(0, 5).map((warning) => (
                <div key={warning.id} className="px-4 sm:px-6 py-4 hover:bg-gray-800/50 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center flex-shrink-0">
                      <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-gray-100 line-clamp-2">{warning.message}</p>
                      <p className="text-xs text-gray-600 mt-1">
                        {new Date(warning.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
