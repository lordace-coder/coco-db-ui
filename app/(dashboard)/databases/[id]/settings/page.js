'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { databasesApi } from '@lib/api';

export default function DatabaseSettingsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [database, setDatabase] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  useEffect(() => {
    loadDatabase();
  }, [id]);

  const loadDatabase = async () => {
    try {
      const dbData = await databasesApi.get(id);
      setDatabase(dbData);
    } catch (error) {
      console.error('Failed to load database:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (deleteConfirmText !== database.db_name) return;

    setDeleting(true);
    try {
      await databasesApi.delete(id);
      router.push('/databases');
    } catch (error) {
      console.error('Failed to delete database:', error);
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!database) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-dark mb-2">Database not found</h2>
        <Link href="/databases" className="text-primary hover:text-primary-hover">
          Back to databases
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm mb-6">
        <Link href="/databases" className="text-text hover:text-dark">
          Databases
        </Link>
        <svg className="w-4 h-4 text-text" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <Link href={`/databases/${id}`} className="text-text hover:text-dark">
          {database.db_name}
        </Link>
        <svg className="w-4 h-4 text-text" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-dark">Settings</span>
      </div>

      <h1 className="text-2xl font-semibold text-dark mb-6">Database Settings</h1>

      {/* General Info */}
      <div className="bg-gray-900 rounded-xl border border-border p-6 mb-6">
        <h2 className="text-lg font-semibold text-dark mb-4">General Information</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Database Name</label>
            <p className="text-dark font-mono">{database.db_name}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1">Database ID</label>
            <p className="text-dark font-mono text-sm">{database.id}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Created</label>
              <p className="text-dark">{new Date(database.created_at).toLocaleString()}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Last Updated</label>
              <p className="text-dark">{new Date(database.updated_at).toLocaleString()}</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1">Status</label>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium capitalize ${
              database.status === 'active' ? 'bg-success/10 text-success' :
              database.status === 'paused' ? 'bg-warning/10 text-warning' :
              'bg-gray-800 text-gray-800'
            }`}>
              {database.status}
            </span>
          </div>
        </div>
      </div>

      {/* Usage Limits */}
      <div className="bg-gray-900 rounded-xl border border-border p-6 mb-6">
        <h2 className="text-lg font-semibold text-dark mb-4">Usage Limits</h2>

        <div className="space-y-4">
          <div className="flex items-center justify-between py-2 border-b border-border">
            <span className="text-text">Max Storage</span>
            <span className="font-medium text-dark">{database.max_storage_mb} MB</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-border">
            <span className="text-text">Max Connections</span>
            <span className="font-medium text-dark">{database.max_connections}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-text">Current Storage</span>
            <span className="font-medium text-dark">{database.storage_mb} MB</span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-border">
          <Link
            href="/billing"
            className="text-primary hover:text-primary-hover text-sm font-medium"
          >
            Upgrade plan for higher limits →
          </Link>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-gray-900 rounded-xl border border-error/30 p-6">
        <h2 className="text-lg font-semibold text-error mb-4">Danger Zone</h2>

        <div className="flex items-center justify-between p-4 bg-error/5 rounded-lg">
          <div>
            <h3 className="font-medium text-dark">Delete Database</h3>
            <p className="text-sm text-text">
              Permanently delete this database and all its data. This action cannot be undone.
            </p>
          </div>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="px-4 py-2 bg-error hover:bg-error/90 text-white font-medium rounded-lg transition-colors"
          >
            Delete
          </button>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-gray-900 rounded-xl p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold text-dark mb-2">Confirm Deletion</h3>
              <p className="text-text mb-4">
                This will permanently delete <strong>{database.db_name}</strong> and all its data.
                This action cannot be undone.
              </p>

              <div className="mb-4">
                <label className="block text-sm font-medium text-dark mb-2">
                  Type <strong>{database.db_name}</strong> to confirm
                </label>
                <input
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-border focus:border-error focus:ring-2 focus:ring-error/20 outline-none transition-all font-mono"
                  placeholder={database.db_name}
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleDelete}
                  disabled={deleting || deleteConfirmText !== database.db_name}
                  className="flex-1 py-2 px-4 bg-error hover:bg-error/90 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {deleting ? 'Deleting...' : 'Delete Database'}
                </button>
                <button
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setDeleteConfirmText('');
                  }}
                  className="flex-1 py-2 px-4 border border-border rounded-lg hover:bg-theme-light transition-colors font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
