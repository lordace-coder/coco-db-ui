'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { databasesApi, explorerApi } from '@lib/api';

export default function SQLEditorPage() {
  const { id } = useParams();
  const [database, setDatabase] = useState(null);
  const [sql, setSql] = useState('SELECT * FROM ');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [history, setHistory] = useState([]);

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
      setInitialLoading(false);
    }
  };

  const executeQuery = async () => {
    if (!sql.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await explorerApi.executeSql(id, sql);
      setResult(response);
      setHistory((prev) => [{ sql, timestamp: new Date(), success: true }, ...prev.slice(0, 19)]);
    } catch (err) {
      setError(err.detail || 'Query execution failed');
      setHistory((prev) => [{ sql, timestamp: new Date(), success: false, error: err.detail }, ...prev.slice(0, 19)]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      executeQuery();
    }
  };

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm mb-4">
        <Link href="/databases" className="text-gray-300 hover:text-gray-100">
          Databases
        </Link>
        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <Link href={`/databases/${id}`} className="text-gray-300 hover:text-gray-100">
          {database?.db_name}
        </Link>
        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-gray-100">SQL Editor</span>
      </div>

      <div className="flex-1 flex gap-4 min-h-0">
        {/* Main Editor */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Editor */}
          <div className="bg-gray-900 rounded-xl border border-gray-800 flex flex-col mb-4">
            <div className="p-4 border-b border-gray-800 flex items-center justify-between">
              <h2 className="font-semibold text-gray-100">Query Editor</h2>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">Ctrl+Enter to run</span>
                <button
                  onClick={executeQuery}
                  disabled={loading || !sql.trim()}
                  className="px-4 py-1.5 bg-primary hover:bg-primary-hover text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Running...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Run Query
                    </>
                  )}
                </button>
              </div>
            </div>
            <textarea
              value={sql}
              onChange={(e) => setSql(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 p-4 font-mono text-sm resize-none focus:outline-none min-h-[150px] bg-gray-800 text-gray-100 placeholder-gray-500"
              placeholder="Enter your SQL query here..."
              spellCheck={false}
            />
          </div>

          {/* Results */}
          <div className="flex-1 bg-gray-900 rounded-xl border border-gray-800 flex flex-col min-h-0">
            <div className="p-4 border-b border-gray-800">
              <h2 className="font-semibold text-gray-100">Results</h2>
            </div>

            {error && (
              <div className="p-4 bg-red-900/30 border-b border-red-800/50">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <p className="font-medium text-red-400">Query Error</p>
                    <p className="text-sm text-red-300 mt-1">{error}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex-1 overflow-auto">
              {result ? (
                result.type === 'select' ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gray-800 sticky top-0">
                          {result.columns?.map((col) => (
                            <th key={col} className="text-left px-4 py-2 font-medium text-gray-100 border-b border-gray-700">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {result.rows?.map((row, i) => (
                          <tr key={i} className="hover:bg-gray-800 transition-colors">
                            {result.columns?.map((col) => (
                              <td key={col} className="px-4 py-2 border-b border-gray-800 text-gray-300 font-mono text-xs">
                                {row[col] === null ? (
                                  <span className="text-gray-500 italic">NULL</span>
                                ) : typeof row[col] === 'object' ? (
                                  JSON.stringify(row[col])
                                ) : (
                                  String(row[col])
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="p-4 border-t border-gray-800 text-sm text-gray-400">
                      {result.row_count} row{result.row_count !== 1 ? 's' : ''} returned
                    </div>
                  </div>
                ) : (
                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-green-900/30 rounded-full flex items-center justify-center">
                        <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-medium text-gray-100">Query Executed Successfully</p>
                        <p className="text-sm text-gray-400">{result.message}</p>
                      </div>
                    </div>
                  </div>
                )
              ) : !error ? (
                <div className="flex-1 flex items-center justify-center text-gray-400 p-8">
                  <div className="text-center">
                    <svg className="w-12 h-12 mx-auto mb-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                    </svg>
                    <p>Enter a SQL query and click "Run Query" to see results</p>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {/* History Sidebar */}
        <div className="w-72 bg-gray-900 rounded-xl border border-gray-800 flex flex-col">
          <div className="p-4 border-b border-gray-800">
            <h2 className="font-semibold text-gray-100">Query History</h2>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {history.length === 0 ? (
              <div className="p-4 text-center text-gray-400 text-sm">
                No queries yet
              </div>
            ) : (
              <ul className="space-y-2">
                {history.map((item, i) => (
                  <li key={i}>
                    <button
                      onClick={() => setSql(item.sql)}
                      className="w-full text-left p-3 rounded-lg hover:bg-gray-800 transition-colors"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        {item.success ? (
                          <span className="w-2 h-2 rounded-full bg-green-500"></span>
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-red-500"></span>
                        )}
                        <span className="text-xs text-gray-400">
                          {item.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-100 font-mono truncate">{item.sql}</p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
