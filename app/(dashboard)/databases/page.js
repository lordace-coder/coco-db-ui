'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useDatabaseStore } from '@/store';
import { useAuth } from '@/contexts/AuthContext';

export default function DatabasesPage() {
  const { databases, fetchDatabases, loading } = useDatabaseStore();
  const { loading: authLoading } = useAuth();
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!authLoading) {
      fetchDatabases().catch(console.error);
    }
  }, [authLoading, fetchDatabases]);

  const getStatusBadge = (status) => {
    const styles = {
      active: 'bg-gray-800 text-gray-300 ring-gray-700/50',
      paused: 'bg-gray-800 text-gray-300 ring-gray-700/50',
      provisioning: 'bg-gray-800 text-gray-300 ring-gray-700/50',
      error: 'bg-gray-800 text-gray-400 ring-gray-700/50',
      readonly: 'bg-gray-800 text-gray-300 ring-gray-700/50',
      deleting: 'bg-gray-800 text-gray-400 ring-gray-700/50',
    };
    return styles[status] || 'bg-gray-800 text-gray-300 ring-gray-700/50';
  };

  const getStatusDot = (status) => {
    const colors = {
      active: 'bg-emerald-500',
      paused: 'bg-amber-500',
      provisioning: 'bg-blue-500',
      error: 'bg-red-500',
      readonly: 'bg-purple-500',
      deleting: 'bg-gray-8000',
    };
    return colors[status] || 'bg-gray-8000';
  };

  const formatStorage = (db) => {
    if (!db.max_storage_mb || db.max_storage_mb < 1) return 'Not set';
    return `${db.storage_mb} / ${db.max_storage_mb} MB`;
  };

  const getStoragePercent = (db) => {
    return db.max_storage_mb ? Math.round((db.storage_mb / db.max_storage_mb) * 100) : 0;
  };

  const getConnectionPercent = (db) => {
    return Math.round((db.current_connections / db.max_connections) * 100);
  };

  const filteredDatabases = databases.filter((db) =>
    db.db_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if ((loading || authLoading) && databases.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-gray-500">Loading databases...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-gray-100 tracking-tight">Databases</h1>
          <p className="text-gray-500 mt-1 text-sm sm:text-base">Manage your PostgreSQL databases</p>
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

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            placeholder="Search databases..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-gray-800 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all bg-gray-900 text-gray-200 placeholder:text-gray-600"
          />
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <div className="flex items-center bg-gray-800 rounded-lg p-0.5">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md transition-all ${
                viewMode === 'grid' ? 'bg-gray-900 shadow-sm text-gray-100' : 'text-gray-600 hover:text-gray-400'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md transition-all ${
                viewMode === 'list' ? 'bg-gray-900 shadow-sm text-gray-100' : 'text-gray-600 hover:text-gray-400'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredDatabases.length === 0 ? (
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-8 sm:p-12 text-center">
          <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-gray-100 mb-2">
            {searchQuery ? 'No databases found' : 'No databases yet'}
          </h2>
          <p className="text-gray-500 mb-6 max-w-sm mx-auto text-sm">
            {searchQuery
              ? `No databases match "${searchQuery}". Try a different search term.`
              : 'Create your first PostgreSQL database to get started. It only takes a few seconds.'}
          </p>
          {!searchQuery && (
            <Link
              href="/databases/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary/90 text-white font-medium rounded-lg transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create Database
            </Link>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredDatabases.map((db) => (
            <Link
              key={db.id}
              href={`/databases/${db.id}`}
              className="bg-gray-900 rounded-xl border border-gray-800 p-5 hover:border-gray-700 transition-all group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-gray-700 transition-colors">
                    <svg className="w-5 h-5 text-gray-600 group-hover:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-medium text-gray-100 group-hover:text-gray-50 transition-colors truncate">
                      {db.db_name}
                    </h3>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ring-1 ring-inset capitalize ${getStatusBadge(db.status)}`}>
                      {db.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="text-gray-500">Storage</span>
                    <span className="text-gray-300 font-medium">{formatStorage(db)}</span>
                  </div>
                  <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        getStoragePercent(db) > 80 ? 'bg-primary' : 'bg-primary'
                      }`}
                      style={{ width: `${Math.min(getStoragePercent(db), 100)}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="text-gray-500">Connections</span>
                    <span className="text-gray-300 font-medium">{db.current_connections} / {db.max_connections}</span>
                  </div>
                  <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        getConnectionPercent(db) > 80 ? 'bg-primary' : 'bg-primary'
                      }`}
                      style={{ width: `${Math.min(getConnectionPercent(db), 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-800 flex items-center justify-between">
                <span className="text-xs text-gray-600">Created {new Date(db.created_at).toLocaleDateString()}</span>
                <svg className="w-4 h-4 text-gray-600 group-hover:text-gray-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        /* List View */
        <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead className="bg-gray-800/50 border-b border-gray-800">
                <tr>
                  <th className="text-left px-4 sm:px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Name</th>
                  <th className="text-left px-4 sm:px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="text-left px-4 sm:px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider hidden sm:table-cell">Storage</th>
                  <th className="text-left px-4 sm:px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider hidden md:table-cell">Connections</th>
                  <th className="text-left px-4 sm:px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider hidden lg:table-cell">Created</th>
                  <th className="text-right px-4 sm:px-6 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {filteredDatabases.map((db) => (
                  <tr key={db.id} className="hover:bg-gray-800/50 transition-colors group">
                    <td className="px-4 sm:px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${getStatusDot(db.status)}`}></div>
                        <Link href={`/databases/${db.id}`} className="font-medium text-gray-100 hover:text-gray-200 transition-colors">
                          {db.db_name}
                        </Link>
                      </div>
                    </td>
                    <td className="px-4 sm:px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ring-1 ring-inset capitalize ${getStatusBadge(db.status)}`}>
                        {db.status}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-sm text-gray-400 hidden sm:table-cell">
                      {formatStorage(db)}
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-sm text-gray-400 hidden md:table-cell">
                      {db.current_connections} / {db.max_connections}
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-sm text-gray-500 hidden lg:table-cell">
                      {new Date(db.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 sm:px-6 py-4 text-right">
                      <Link
                        href={`/databases/${db.id}`}
                        className="inline-flex items-center gap-1 text-primary hover:text-primary/80 text-sm font-medium transition-colors"
                      >
                        View
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
