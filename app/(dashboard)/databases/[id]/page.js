'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useDatabaseStore } from '@/store';
import { useAuth } from '@/contexts/AuthContext';
import { databasesApi } from '@lib/api';

export default function DatabaseDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { loading: authLoading } = useAuth();
  const { fetchDatabase, currentDatabase } = useDatabaseStore();
  const [connectionInfo, setConnectionInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showConnectionString, setShowConnectionString] = useState(false);
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (!authLoading && id) {
      loadData();
    }
  }, [authLoading, id]);

  const loadData = async () => {
    try {
      const [_, connData] = await Promise.all([
        fetchDatabase(id),
        databasesApi.getConnectionString(id),
      ]);
      setConnectionInfo(connData);
    } catch (error) {
      console.error('Failed to load database:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await databasesApi.delete(id);
      router.push('/databases');
    } catch (error) {
      console.error('Failed to delete database:', error);
      setDeleting(false);
    }
  };

  const handleResume = async () => {
    try {
      await databasesApi.resume(id);
      await loadData();
    } catch (error) {
      console.error('Failed to resume database:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  if (!currentDatabase) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-100 mb-2">Database not found</h2>
        <Link href="/databases" className="text-primary hover:text-primary/80">
          Back to databases
        </Link>
      </div>
    );
  }

  const database = currentDatabase;
  const storagePercent = database.max_storage_mb ? Math.round((database.storage_mb / database.max_storage_mb) * 100) : 0;
  const connectionPercent = Math.round((database.current_connections / database.max_connections) * 100);

  const getStatusColor = (status) => {
    const colors = {
      active: 'bg-gray-800 text-gray-300 ring-gray-700/50',
      paused: 'bg-gray-800 text-gray-300 ring-gray-700/50',
      provisioning: 'bg-gray-800 text-gray-300 ring-gray-700/50',
      error: 'bg-gray-800 text-gray-400 ring-gray-700/50',
    };
    return colors[status] || 'bg-gray-800 text-gray-300 ring-gray-700/50';
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <Link href="/databases" className="text-gray-500 hover:text-gray-400 transition-colors">
          Databases
        </Link>
        <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-gray-300 font-medium">{database.db_name}</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/70 rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-gray-100 tracking-tight">{database.db_name}</h1>
            <div className="flex items-center gap-2 mt-2">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ring-1 ring-inset capitalize ${getStatusColor(database.status)}`}>
                <span className={`w-2 h-2 rounded-full ${{
                  active: 'bg-gray-8000',
                  paused: 'bg-gray-8000',
                  provisioning: 'bg-gray-8000',
                  error: 'bg-gray-8000',
                }[database.status] || 'bg-gray-8000'}`}></span>
                {database.status}
              </span>
              <span className="text-sm text-gray-500">
                Created {new Date(database.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {database.status === 'paused' && (
            <button
              onClick={handleResume}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Resume Database
            </button>
          )}
          <Link
            href={`/databases/${id}/tables`}
            className="px-4 py-2 bg-primary hover:bg-primary/90 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Open Explorer
          </Link>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="p-2.5 text-gray-600 hover:bg-gray-800 rounded-lg transition-colors"
            title="Delete database"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Metrics Cards - Like Neon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Compute */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 hover:border-gray-700 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-500">Compute</span>
            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <p className="text-2xl font-bold text-gray-100">{database.compute_units || '2'} CU</p>
          <p className="text-xs text-gray-500 mt-1">Shared compute</p>
        </div>

        {/* Storage */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 hover:border-gray-700 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-500">Storage</span>
            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7" />
            </svg>
          </div>
          {!database.max_storage_mb || database.max_storage_mb < 1 ? (
            <>
              <p className="text-2xl font-bold text-gray-100">Not set</p>
              <p className="text-xs text-gray-500 mt-3">Storage limits not configured</p>
            </>
          ) : (
            <>
              <p className="text-2xl font-bold text-gray-100">{database.storage_mb} MB</p>
              <div className="mt-3 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full bg-primary`}
                  style={{ width: `${Math.min(storagePercent, 100)}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-1">{storagePercent}% of {database.max_storage_mb} MB</p>
            </>
          )}
        </div>

        {/* Connections */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 hover:border-gray-700 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-500">Connections</span>
            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.658 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
          </div>
          <p className="text-2xl font-bold text-gray-100">{database.current_connections}</p>
          <div className="mt-3 h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full bg-primary`}
              style={{ width: `${Math.min(connectionPercent, 100)}%` }}
            ></div>
          </div>
          <p className="text-xs text-gray-500 mt-1">{connectionPercent}% of {database.max_connections}</p>
        </div>

        {/* Branch */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 hover:border-gray-700 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-500">Region</span>
            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 12a3 3 0 11-6 0 3 3 0 016 0zm6 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-2xl font-bold text-gray-100">{database.region || 'US East'}</p>
          <p className="text-xs text-gray-500 mt-1">Production</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-800">
        <div className="flex items-center gap-1">
          {['overview', 'connection', 'backups'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors capitalize ${
                activeTab === tab
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-400'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="lg:col-span-2 bg-gray-900 rounded-xl border border-gray-800 p-6">
            <h2 className="text-lg font-semibold text-gray-100 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3">
              <Link
                href={`/databases/${id}/tables`}
                className="flex items-center gap-3 p-4 border border-gray-800 rounded-xl hover:border-primary hover:bg-primary/5 transition-all group"
              >
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-gray-100 group-hover:text-primary transition-colors">Tables</p>
                  <p className="text-xs text-gray-500">View and edit data</p>
                </div>
              </Link>

              <Link
                href={`/databases/${id}/sql`}
                className="flex items-center gap-3 p-4 border border-gray-800 rounded-xl hover:border-primary hover:bg-primary/5 transition-all group"
              >
                <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center group-hover:bg-gray-700 transition-colors">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-gray-100">SQL Editor</p>
                  <p className="text-xs text-gray-500">Run queries</p>
                </div>
              </Link>

              <Link
                href={`/databases/${id}/settings`}
                className="flex items-center gap-3 p-4 border border-gray-800 rounded-xl hover:border-primary hover:bg-primary/5 transition-all group"
              >
                <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center group-hover:bg-gray-700 transition-colors">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-gray-100">Settings</p>
                  <p className="text-xs text-gray-500">Configure</p>
                </div>
              </Link>

              <Link
                href={`/databases/${id}/settings`}
                className="flex items-center gap-3 p-4 border border-gray-800 rounded-xl hover:border-primary hover:bg-primary/5 transition-all group"
              >
                <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center group-hover:bg-gray-700 transition-colors">
                  <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-gray-100">Backups</p>
                  <p className="text-xs text-gray-500">Restore data</p>
                </div>
              </Link>
            </div>
          </div>

          {/* Info Card */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
            <h3 className="font-semibold text-gray-100 mb-3">Database Info</h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider">ID</p>
                <p className="font-mono text-sm text-gray-100 break-all">{database.id}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider">Plan</p>
                <p className="font-medium text-gray-100 capitalize">{database.plan || 'Free'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wider">Type</p>
                <p className="font-medium text-gray-100">PostgreSQL</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'connection' && (
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <h2 className="text-lg font-semibold text-gray-100 mb-4">Connection Details</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Connection String</label>
              <div className="flex items-center gap-2">
                <div className="flex-1 p-3 bg-gray-800 rounded-lg font-mono text-sm text-gray-100 overflow-x-auto border border-gray-800">
                  {showConnectionString
                    ? connectionInfo?.connection_string
                    : connectionInfo?.connection_string?.replace(/:[^:@]+@/, ':••••••••@')}
                </div>
                <button
                  onClick={() => setShowConnectionString(!showConnectionString)}
                  className="p-2.5 hover:bg-gray-800 rounded-lg transition-colors text-gray-500 hover:text-gray-300"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {showConnectionString ? (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    ) : (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    )}
                  </svg>
                </button>
                <button
                  onClick={() => handleCopy(connectionInfo?.connection_string)}
                  className="p-2.5 hover:bg-gray-800 rounded-lg transition-colors text-gray-500 hover:text-gray-300"
                >
                  {copied ? (
                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-800">
              {connectionInfo && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Host</label>
                    <p className="font-mono text-sm text-gray-100">{connectionInfo.host}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Port</label>
                    <p className="font-mono text-sm text-gray-100">{connectionInfo.port}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Database</label>
                    <p className="font-mono text-sm text-gray-100">{connectionInfo.database}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">User</label>
                    <p className="font-mono text-sm text-gray-100">{connectionInfo.username}</p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'backups' && (
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-12 text-center">
          <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="text-lg font-medium text-gray-100 mb-1">Automatic Backups</h3>
          <p className="text-gray-500 mb-4">Backups are automatically created daily.</p>
          <div className="inline-block px-4 py-2 bg-gray-800 rounded-lg border border-gray-800">
            <p className="text-sm font-medium text-gray-600">Last backup: {new Date().toLocaleDateString()}</p>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-xl shadow-xl w-full max-w-md">
            <div className="p-6 border-b border-gray-800">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-100">Delete Database</h3>
                  <p className="text-sm text-gray-500">This action cannot be undone</p>
                </div>
              </div>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-300 mb-6">
                Are you sure you want to delete <strong className="text-gray-100">{database.db_name}</strong>? All data will be permanently lost.
              </p>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 py-2.5 px-4 border border-gray-700 rounded-lg hover:bg-gray-800 transition-colors font-medium text-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex-1 py-2.5 px-4 bg-primary hover:bg-primary/90 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
                >
                  {deleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
