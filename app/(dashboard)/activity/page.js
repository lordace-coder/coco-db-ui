'use client';

import { useState, useEffect } from 'react';
import { useActivityStore } from '@/store';
import { useAuth } from '@/contexts/AuthContext';

export default function ActivityPage() {
  const {
    logs,
    warnings,
    summary,
    fetchAll,
    resolveWarning,
    resolveAllWarnings,
    loading,
  } = useActivityStore();
  const { loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('logs');

  useEffect(() => {
    if (!authLoading) {
      fetchAll().catch(console.error);
    }
  }, [authLoading, fetchAll]);

  const handleResolveWarning = async (warningId) => {
    try {
      await resolveWarning(warningId);
    } catch (error) {
      console.error('Failed to resolve warning:', error);
    }
  };

  const handleResolveAll = async () => {
    try {
      await resolveAllWarnings();
    } catch (error) {
      console.error('Failed to resolve warnings:', error);
    }
  };

  const getActionIcon = (action) => {
    if (action?.includes('create')) {
      return (
        <div className="w-9 h-9 bg-gray-800 rounded-full flex items-center justify-center flex-shrink-0">
          <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </div>
      );
    }
    if (action?.includes('delete')) {
      return (
        <div className="w-9 h-9 bg-gray-800 rounded-full flex items-center justify-center flex-shrink-0">
          <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </div>
      );
    }
    if (action?.includes('update') || action?.includes('resume')) {
      return (
        <div className="w-9 h-9 bg-gray-800 rounded-full flex items-center justify-center flex-shrink-0">
          <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </div>
      );
    }
    return (
      <div className="w-9 h-9 bg-gray-800 rounded-full flex items-center justify-center flex-shrink-0">
        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
    );
  };

  if ((loading || authLoading) && logs.length === 0 && warnings.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-gray-500">Loading activity...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-gray-100 tracking-tight">Activity</h1>
        <p className="text-gray-500 mt-1 text-sm sm:text-base">View your activity logs and warnings</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 sm:p-5 hover:shadow-sm transition-shadow">
          <p className="text-xs sm:text-sm text-gray-500 mb-1">Actions (7 days)</p>
          <p className="text-xl sm:text-2xl font-semibold text-gray-100">{summary?.total_actions_7d || 0}</p>
        </div>
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 sm:p-5 hover:shadow-sm transition-shadow">
          <p className="text-xs sm:text-sm text-gray-500 mb-1">DBs Created</p>
          <p className="text-xl sm:text-2xl font-semibold text-gray-600">{summary?.databases_created_7d || 0}</p>
        </div>
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 sm:p-5 hover:shadow-sm transition-shadow">
          <p className="text-xs sm:text-sm text-gray-500 mb-1">DBs Deleted</p>
          <p className="text-xl sm:text-2xl font-semibold text-gray-600">{summary?.databases_deleted_7d || 0}</p>
        </div>
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 sm:p-5 hover:shadow-sm transition-shadow">
          <p className="text-xs sm:text-sm text-gray-500 mb-1">Active Warnings</p>
          <p className="text-xl sm:text-2xl font-semibold text-gray-600">{summary?.active_warnings || 0}</p>
        </div>
      </div>

      {/* Tabs Content */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        {/* Tab Headers */}
        <div className="border-b border-gray-800 px-4 sm:px-6">
          <div className="flex gap-1 sm:gap-2">
            <button
              onClick={() => setActiveTab('logs')}
              className={`px-3 sm:px-4 py-3 sm:py-4 text-sm font-medium transition-all border-b-2 -mb-px ${
                activeTab === 'logs'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-300'
              }`}
            >
              Activity Logs
            </button>
            <button
              onClick={() => setActiveTab('warnings')}
              className={`px-3 sm:px-4 py-3 sm:py-4 text-sm font-medium transition-all border-b-2 -mb-px flex items-center gap-2 ${
                activeTab === 'warnings'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-300'
              }`}
            >
              <span>Warnings</span>
              {warnings.length > 0 && (
                <span className="px-2 py-0.5 bg-amber-500 text-white text-xs font-medium rounded-full min-w-[20px] text-center">
                  {warnings.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-4 sm:p-6">
          {activeTab === 'logs' && (
            <div className="space-y-3">
              {logs.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-14 h-14 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-sm font-medium text-gray-100 mb-1">No activity yet</h3>
                  <p className="text-sm text-gray-500">Your activity logs will appear here.</p>
                </div>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 bg-gray-800 rounded-lg hover:bg-gray-800 transition-colors">
                    {getActionIcon(log.action)}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm sm:text-base text-gray-100">{log.description}</p>
                      <div className="flex flex-wrap items-center gap-2 sm:gap-4 mt-1.5 text-xs text-gray-500">
                        <span>{new Date(log.created_at).toLocaleString()}</span>
                        {log.ip_address && (
                          <span className="hidden sm:inline">IP: {log.ip_address}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'warnings' && (
            <>
              {warnings.length > 0 && (
                <div className="flex justify-end mb-4">
                  <button
                    onClick={handleResolveAll}
                    disabled={loading}
                    className="text-sm font-medium text-primary hover:text-primary/80 transition-colors disabled:opacity-50"
                  >
                    Resolve all warnings
                  </button>
                </div>
              )}

              <div className="space-y-3">
                {warnings.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-14 h-14 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-7 h-7 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-sm font-medium text-gray-100 mb-1">All clear!</h3>
                    <p className="text-sm text-gray-500">No active warnings to show.</p>
                  </div>
                ) : (
                  warnings.map((warning) => (
                    <div key={warning.id} className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 p-4 bg-amber-50 border border-amber-200/50 rounded-lg">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 bg-gray-800 rounded-full flex items-center justify-center flex-shrink-0">
                          <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-gray-100 text-sm sm:text-base">{warning.message}</p>
                          <p className="text-xs sm:text-sm text-gray-600 mt-1">
                            <span className="capitalize">{warning.warning_type}</span> • {new Date(warning.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleResolveWarning(warning.id)}
                        disabled={loading}
                        className="self-start sm:self-center text-sm font-medium text-primary hover:text-primary/80 transition-colors whitespace-nowrap disabled:opacity-50"
                      >
                        Resolve
                      </button>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
