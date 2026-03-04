'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useDatabaseStore, useExplorerStore } from '@/store';
import { useAuth } from '@/contexts/AuthContext';

export default function TableBrowserPage() {
  const { id } = useParams();
  const { loading: authLoading } = useAuth();
  const { currentDatabase, fetchDatabase } = useDatabaseStore();
  const {
    tables,
    selectedTable,
    tableSchema,
    tableData,
    pagination,
    loading,
    saving,
    error,
    fetchTables,
    fetchTableSchema,
    fetchTableData,
    refreshTableData,
    insertRow,
    updateRow,
    deleteRow,
    changePage,
    setSelectedTable,
  } = useExplorerStore();

  const [activeTab, setActiveTab] = useState('data');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [editedData, setEditedData] = useState({});
  const [newRowData, setNewRowData] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Load initial data
  useEffect(() => {
    if (!authLoading && id) {
      loadData();
    }
  }, [authLoading, id]);

  const loadData = async () => {
    try {
      await fetchDatabase(id);
      const tablesList = await fetchTables(id);
      if (tablesList?.length > 0) {
        await selectTable(tablesList[0].name);
      }
    } catch (err) {
      console.error('Failed to load data:', err);
    }
  };

  const selectTable = async (tableName) => {
    setSelectedTable(tableName);
    setEditingRow(null);
    try {
      await Promise.all([
        fetchTableSchema(id, tableName),
        fetchTableData(id, tableName, { limit: 50, offset: 0 }),
      ]);
    } catch (err) {
      console.error('Failed to load table:', err);
    }
  };

  const handleRefresh = async () => {
    if (selectedTable) {
      await refreshTableData(id, selectedTable);
    }
  };

  // Get primary key column(s)
  const getPrimaryKeyColumns = useCallback(() => {
    return tableSchema?.columns?.filter(col => col.is_primary_key).map(col => col.name) || [];
  }, [tableSchema]);

  // Build where clause for a row based on primary key
  const buildWhereClause = useCallback((row) => {
    const pkColumns = getPrimaryKeyColumns();
    if (pkColumns.length === 0) {
      // Fallback: use all columns
      const conditions = tableSchema?.columns?.map(col => `${col.name} = :${col.name}`).join(' AND ');
      const params = {};
      tableSchema?.columns?.forEach(col => {
        params[col.name] = row[col.name];
      });
      return { where: conditions, params };
    }
    const conditions = pkColumns.map(col => `${col} = :${col}`).join(' AND ');
    const params = {};
    pkColumns.forEach(col => {
      params[col] = row[col];
    });
    return { where: conditions, params };
  }, [tableSchema, getPrimaryKeyColumns]);

  // Handle add row
  const handleAddRow = async () => {
    try {
      await insertRow(id, selectedTable, newRowData);
      setShowAddModal(false);
      setNewRowData({});
    } catch (err) {
      console.error('Failed to add row:', err);
    }
  };

  // Handle edit row
  const startEditing = (rowIndex, row) => {
    setEditingRow(rowIndex);
    setEditedData({ ...row });
  };

  const cancelEditing = () => {
    setEditingRow(null);
    setEditedData({});
  };

  const saveEdit = async (originalRow) => {
    try {
      const { where, params } = buildWhereClause(originalRow);
      // Only update changed fields
      const updates = {};
      Object.keys(editedData).forEach(key => {
        if (editedData[key] !== originalRow[key]) {
          updates[key] = editedData[key];
        }
      });
      if (Object.keys(updates).length > 0) {
        await updateRow(id, selectedTable, updates, where, params);
      }
      setEditingRow(null);
      setEditedData({});
    } catch (err) {
      console.error('Failed to update row:', err);
    }
  };

  // Handle delete row
  const handleDelete = async (row) => {
    try {
      const { where, params } = buildWhereClause(row);
      await deleteRow(id, selectedTable, where, params);
      setDeleteConfirm(null);
    } catch (err) {
      console.error('Failed to delete row:', err);
    }
  };

  // Pagination
  const totalPages = Math.ceil(pagination.total / pagination.limit);
  const currentPage = Math.floor(pagination.offset / pagination.limit) + 1;

  const goToPage = (page) => {
    const newOffset = (page - 1) * pagination.limit;
    changePage(id, selectedTable, newOffset);
  };

  if (loading && tables.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-gray-500">Loading tables...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm mb-4">
        <Link href="/databases" className="text-gray-500 hover:text-gray-100 transition-colors">
          Databases
        </Link>
        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <Link href={`/databases/${id}`} className="text-gray-500 hover:text-gray-100 transition-colors">
          {currentDatabase?.db_name || 'Database'}
        </Link>
        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-gray-100 font-medium">Tables</span>
      </div>

      <div className="flex-1 flex gap-4 min-h-0">
        {/* Sidebar - Tables List */}
        <div className="w-56 lg:w-64 bg-gray-900 rounded-xl border border-gray-800 flex flex-col flex-shrink-0">
          <div className="p-4 border-b border-gray-800">
            <h2 className="font-semibold text-gray-100">Tables</h2>
            <p className="text-xs text-gray-500 mt-0.5">{tables.length} tables</p>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {tables.length === 0 ? (
              <div className="p-4 text-center text-gray-500 text-sm">
                No tables found
              </div>
            ) : (
              <ul className="space-y-1">
                {tables.map((table) => (
                  <li key={table.name}>
                    <button
                      onClick={() => selectTable(table.name)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-left ${
                        selectedTable === table.name
                          ? 'bg-primary/10 text-primary'
                          : 'hover:bg-gray-800 text-gray-300'
                      }`}
                    >
                      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium truncate text-sm">{table.name}</p>
                        <p className="text-xs text-gray-400">
                          {table.row_count?.toLocaleString() || 0} rows
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 bg-gray-900 rounded-xl border border-gray-800 flex flex-col min-w-0 overflow-hidden">
          {selectedTable && tableSchema ? (
            <>
              {/* Table Header */}
              <div className="p-4 border-b border-gray-800">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-100">{selectedTable}</h2>
                    <p className="text-sm text-gray-500">
                      {tableSchema.row_count?.toLocaleString() || 0} rows • {tableSchema.columns?.length || 0} columns
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleRefresh}
                      disabled={loading}
                      className="p-2 text-gray-500 hover:text-gray-300 hover:bg-gray-800 rounded-lg transition-colors disabled:opacity-50"
                      title="Refresh"
                    >
                      <svg className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    </button>
                    <button
                      onClick={() => setShowAddModal(true)}
                      className="inline-flex items-center gap-2 px-3 py-2 bg-primary hover:bg-primary/90 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Add Row
                    </button>
                  </div>
                </div>

                {/* Tabs */}
                <div className="flex items-center gap-1 mt-4">
                  {['data', 'schema', 'indexes'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors capitalize ${
                        activeTab === tab
                          ? 'bg-gray-800 text-gray-100'
                          : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {/* Error display */}
              {error && (
                <div className="mx-4 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-gray-300">
                  {error}
                </div>
              )}

              {/* Tab Content */}
              <div className="flex-1 overflow-auto">
                {activeTab === 'data' && tableData && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="sticky top-0 bg-gray-800 z-10">
                        <tr>
                          <th className="text-left px-4 py-3 font-medium text-gray-500 border-b border-gray-800 w-24">
                            Actions
                          </th>
                          {tableData.columns?.map((col) => (
                            <th key={col} className="text-left px-4 py-3 font-medium text-gray-500 border-b border-gray-800 whitespace-nowrap">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {tableData.rows?.map((row, rowIndex) => (
                          <tr key={rowIndex} className="group hover:bg-gray-800">
                            <td className="px-4 py-2 border-b border-gray-800">
                              {editingRow === rowIndex ? (
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => saveEdit(row)}
                                    disabled={saving}
                                    className="p-1.5 text-gray-400 hover:bg-gray-700 hover:text-green-400 rounded transition-colors disabled:opacity-50"
                                    title="Save"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                  </button>
                                  <button
                                    onClick={cancelEditing}
                                    className="p-1.5 text-gray-500 hover:bg-gray-800 rounded transition-colors"
                                    title="Cancel"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button
                                    onClick={() => startEditing(rowIndex, row)}
                                    className="p-1.5 text-gray-400 hover:bg-gray-700 hover:text-blue-400 rounded transition-colors"
                                    title="Edit"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                  </button>
                                  <button
                                    onClick={() => setDeleteConfirm(rowIndex)}
                                    className="p-1.5 text-gray-400 hover:bg-gray-700 hover:text-red-400 rounded transition-colors"
                                    title="Delete"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                  </button>
                                </div>
                              )}
                            </td>
                            {tableData.columns?.map((col) => (
                              <td key={col} className="px-4 py-2 border-b border-gray-800">
                                {editingRow === rowIndex ? (
                                  <input
                                    type="text"
                                    value={editedData[col] ?? ''}
                                    onChange={(e) => setEditedData({ ...editedData, [col]: e.target.value || null })}
                                    className="w-full px-2 py-1 text-sm border border-gray-700 rounded bg-gray-800 text-gray-100 placeholder-gray-500 focus:border-primary focus:ring-1 focus:ring-primary/20 outline-none"
                                    placeholder="NULL"
                                  />
                                ) : row[col] === null ? (
                                  <span className="text-gray-400 italic">NULL</span>
                                ) : typeof row[col] === 'object' ? (
                                  <span className="font-mono text-xs text-gray-400">{JSON.stringify(row[col])}</span>
                                ) : (
                                  <span className="text-gray-300">{String(row[col])}</span>
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                        {tableData.rows?.length === 0 && (
                          <tr>
                            <td colSpan={(tableData.columns?.length || 0) + 1} className="px-4 py-12 text-center text-gray-500">
                              No data in this table
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {activeTab === 'schema' && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="sticky top-0 bg-gray-800">
                        <tr>
                          <th className="text-left px-4 py-3 font-medium text-gray-500 border-b border-gray-800">Column</th>
                          <th className="text-left px-4 py-3 font-medium text-gray-500 border-b border-gray-800">Type</th>
                          <th className="text-left px-4 py-3 font-medium text-gray-500 border-b border-gray-800">Nullable</th>
                          <th className="text-left px-4 py-3 font-medium text-gray-500 border-b border-gray-800">Default</th>
                          <th className="text-left px-4 py-3 font-medium text-gray-500 border-b border-gray-800">Key</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tableSchema.columns?.map((col) => (
                          <tr key={col.name} className="hover:bg-gray-800">
                            <td className="px-4 py-3 border-b border-gray-800 font-medium text-gray-100">{col.name}</td>
                            <td className="px-4 py-3 border-b border-gray-800">
                              <span className="font-mono text-xs bg-gray-800 px-2 py-1 rounded text-gray-400">
                                {col.data_type}{col.max_length ? `(${col.max_length})` : ''}
                              </span>
                            </td>
                            <td className="px-4 py-3 border-b border-gray-800">
                              <span className={`text-xs font-medium ${col.is_nullable ? 'text-gray-400' : 'text-gray-500'}`}>
                                {col.is_nullable ? 'Yes' : 'No'}
                              </span>
                            </td>
                            <td className="px-4 py-3 border-b border-gray-800">
                              {col.default_value ? (
                                <span className="font-mono text-xs text-gray-400">{col.default_value}</span>
                              ) : (
                                <span className="text-gray-500">-</span>
                              )}
                            </td>
                            <td className="px-4 py-3 border-b border-gray-800">
                              {col.is_primary_key && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-800 text-gray-300">
                                  PK
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {activeTab === 'indexes' && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="sticky top-0 bg-gray-800">
                        <tr>
                          <th className="text-left px-4 py-3 font-medium text-gray-500 border-b border-gray-800">Name</th>
                          <th className="text-left px-4 py-3 font-medium text-gray-500 border-b border-gray-800">Columns</th>
                          <th className="text-left px-4 py-3 font-medium text-gray-500 border-b border-gray-800">Type</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tableSchema.indexes?.map((idx) => (
                          <tr key={idx.name} className="hover:bg-gray-800">
                            <td className="px-4 py-3 border-b border-gray-800 font-medium text-gray-100">{idx.name}</td>
                            <td className="px-4 py-3 border-b border-gray-800">
                              <span className="font-mono text-xs text-gray-400">{idx.columns?.join(', ')}</span>
                            </td>
                            <td className="px-4 py-3 border-b border-gray-800">
                              <div className="flex items-center gap-2">
                                {idx.is_primary && (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-800 text-gray-300">
                                    Primary
                                  </span>
                                )}
                                {idx.is_unique && !idx.is_primary && (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-800 text-gray-300">
                                    Unique
                                  </span>
                                )}
                                {!idx.is_unique && !idx.is_primary && (
                                  <span className="text-gray-500 text-xs">Index</span>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                        {(!tableSchema.indexes || tableSchema.indexes.length === 0) && (
                          <tr>
                            <td colSpan={3} className="px-4 py-12 text-center text-gray-500">
                              No indexes on this table
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Pagination */}
              {activeTab === 'data' && tableData && pagination.total > pagination.limit && (
                <div className="p-4 border-t border-gray-800 flex items-center justify-between">
                  <p className="text-sm text-gray-500">
                    Showing {pagination.offset + 1} - {Math.min(pagination.offset + pagination.limit, pagination.total)} of {pagination.total.toLocaleString()}
                  </p>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => goToPage(1)}
                      disabled={currentPage === 1}
                      className="p-2 text-gray-500 hover:bg-gray-800 rounded disabled:opacity-50 disabled:hover:bg-transparent"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                      </svg>
                    </button>
                    <button
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="p-2 text-gray-500 hover:bg-gray-800 rounded disabled:opacity-50 disabled:hover:bg-transparent"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    <span className="px-3 py-1 text-sm text-gray-300">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="p-2 text-gray-500 hover:bg-gray-800 rounded disabled:opacity-50 disabled:hover:bg-transparent"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                    <button
                      onClick={() => goToPage(totalPages)}
                      disabled={currentPage === totalPages}
                      className="p-2 text-gray-500 hover:bg-gray-800 rounded disabled:opacity-50 disabled:hover:bg-transparent"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              Select a table to view its data
            </div>
          )}
        </div>
      </div>

      {/* Add Row Modal */}
      {showAddModal && tableSchema && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-xl shadow-xl w-full max-w-lg max-h-[80vh] flex flex-col">
            <div className="p-4 border-b border-gray-800 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-100">Add New Row</h3>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setNewRowData({});
                }}
                className="p-1.5 text-gray-500 hover:bg-gray-800 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-4 overflow-y-auto flex-1 space-y-4">
              {tableSchema.columns?.map((col) => (
                <div key={col.name}>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    {col.name}
                    {!col.is_nullable && <span className="text-red-500 ml-1">*</span>}
                    <span className="ml-2 font-normal text-gray-400 text-xs">{col.data_type}</span>
                  </label>
                  <input
                    type="text"
                    value={newRowData[col.name] ?? ''}
                    onChange={(e) => setNewRowData({ ...newRowData, [col.name]: e.target.value || null })}
                    placeholder={col.default_value ? `Default: ${col.default_value}` : col.is_nullable ? 'NULL' : 'Required'}
                    className="w-full px-3 py-2 text-sm border border-gray-700 bg-gray-800 text-gray-100 placeholder-gray-500 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all"
                  />
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-gray-800 flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setNewRowData({});
                }}
                className="px-4 py-2 text-sm font-medium text-gray-300 hover:bg-gray-800 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddRow}
                disabled={saving}
                className="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary/90 rounded-lg transition-colors disabled:opacity-50"
              >
                {saving ? 'Adding...' : 'Add Row'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm !== null && tableData?.rows?.[deleteConfirm] && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-red-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-100">Delete Row</h3>
                <p className="text-sm text-gray-500">This action cannot be undone.</p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 text-sm font-medium text-gray-300 hover:bg-gray-800 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(tableData.rows[deleteConfirm])}
                disabled={saving}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50"
              >
                {saving ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
