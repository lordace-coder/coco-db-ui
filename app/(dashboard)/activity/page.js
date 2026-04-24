'use client';

import { useState, useEffect } from 'react';
import { useActivityStore } from '@/store';
import { useAuth } from '@/contexts/AuthContext';

const LIME = '#c8ff00';
const TEAL = '#00ffd1';
const ORANGE = '#f97316';
const DARK_BG = '#050505';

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
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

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

  const getActionColor = (action) => {
    if (action?.includes('create')) return LIME;
    if (action?.includes('delete')) return '#ef4444';
    if (action?.includes('update') || action?.includes('resume')) return TEAL;
    return 'rgba(255,255,255,0.4)';
  };

  const getActionIcon = (action) => {
    const color = getActionColor(action);
    if (action?.includes('create')) {
      return (
        <svg width="14" height="14" fill="none" stroke={color} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      );
    }
    if (action?.includes('delete')) {
      return (
        <svg width="14" height="14" fill="none" stroke={color} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      );
    }
    if (action?.includes('update') || action?.includes('resume')) {
      return (
        <svg width="14" height="14" fill="none" stroke={color} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      );
    }
    return (
      <svg width="14" height="14" fill="none" stroke={color} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    );
  };

  const stats = [
    { label: 'Actions (7 days)', value: summary?.total_actions_7d || 0, color: LIME },
    { label: 'DBs Created', value: summary?.databases_created_7d || 0, color: TEAL },
    { label: 'DBs Deleted', value: summary?.databases_deleted_7d || 0, color: '#ef4444' },
    { label: 'Active Warnings', value: summary?.active_warnings || 0, color: ORANGE },
  ];

  if ((loading || authLoading) && logs.length === 0 && warnings.length === 0) {
    return (
      <div style={{
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'IBM Plex Mono', monospace",
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: 36,
            height: 36,
            border: `2px solid rgba(255,255,255,0.07)`,
            borderTop: `2px solid ${LIME}`,
            borderRadius: '50%',
            margin: '0 auto 14px',
            animation: 'spin .8s linear infinite',
          }} />
          <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11, letterSpacing: '1.5px' }}>
            LOADING ACTIVITY
          </p>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{
      fontFamily: "'IBM Plex Mono', monospace",
      padding: '0 0 60px',
      opacity: mounted ? 1 : 0,
      transform: mounted ? 'none' : 'translateY(12px)',
      transition: 'opacity .5s cubic-bezier(.16,1,.3,1), transform .5s cubic-bezier(.16,1,.3,1)',
    }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: none; }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>

      {/* Page Header */}
      <div style={{ marginBottom: 28 }}>
        <p style={{
          fontSize: 9,
          letterSpacing: '3px',
          color: 'rgba(255,255,255,0.2)',
          textTransform: 'uppercase',
          fontWeight: 600,
          marginBottom: 8,
        }}>
          Dashboard
        </p>
        <h1 style={{
          fontFamily: "'Instrument Serif', Georgia, serif",
          fontSize: 'clamp(28px, 4vw, 42px)',
          fontWeight: 400,
          color: '#fff',
          letterSpacing: '-.03em',
          margin: 0,
          lineHeight: 1.1,
        }}>
          Activity
        </h1>
        <p style={{
          fontSize: 11,
          color: 'rgba(255,255,255,0.35)',
          marginTop: 6,
          letterSpacing: '.3px',
        }}>
          View your activity logs and warnings
        </p>
      </div>

      {/* Summary Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: 10,
        marginBottom: 28,
      }}>
        {stats.map((stat, i) => (
          <div key={stat.label} style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 14,
            padding: '18px 20px',
            animation: `fadeUp .38s ease ${i * 0.07 + 0.1}s both`,
          }}>
            <p style={{
              fontSize: 8.5,
              letterSpacing: '2px',
              color: 'rgba(255,255,255,0.25)',
              textTransform: 'uppercase',
              fontWeight: 600,
              marginBottom: 10,
            }}>
              {stat.label}
            </p>
            <p style={{
              fontSize: 28,
              fontWeight: 700,
              color: stat.value > 0 ? stat.color : 'rgba(255,255,255,0.15)',
              lineHeight: 1,
              letterSpacing: '-1px',
            }}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Tabs Container */}
      <div style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: 16,
        overflow: 'hidden',
        animation: 'fadeUp .38s ease .35s both',
      }}>
        {/* Tab Headers */}
        <div style={{
          display: 'flex',
          gap: 0,
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          padding: '0 20px',
        }}>
          {[
            { key: 'logs', label: 'Activity Logs' },
            { key: 'warnings', label: 'Warnings', count: warnings.length },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: '14px 16px',
                background: 'none',
                border: 'none',
                borderBottom: `2px solid ${activeTab === tab.key ? LIME : 'transparent'}`,
                marginBottom: -1,
                cursor: 'pointer',
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '1.2px',
                textTransform: 'uppercase',
                color: activeTab === tab.key ? LIME : 'rgba(255,255,255,0.3)',
                fontFamily: "'IBM Plex Mono', monospace",
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                transition: 'color .2s',
              }}
            >
              {tab.label}
              {tab.count > 0 && (
                <span style={{
                  fontSize: 8,
                  background: `${ORANGE}22`,
                  border: `1px solid ${ORANGE}33`,
                  color: ORANGE,
                  borderRadius: 100,
                  padding: '1px 6px',
                  fontWeight: 700,
                  letterSpacing: '0.5px',
                }}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div style={{ padding: '20px 20px' }}>

          {/* Logs Tab */}
          {activeTab === 'logs' && (
            <div>
              {logs.length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '56px 24px',
                }}>
                  <div style={{
                    width: 48,
                    height: 48,
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 16px',
                  }}>
                    <svg width="20" height="20" fill="none" stroke="rgba(255,255,255,0.2)" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginBottom: 6, fontWeight: 600 }}>No activity yet</p>
                  <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.2)', letterSpacing: '.3px' }}>Your activity logs will appear here.</p>
                </div>
              ) : (
                <div>
                  {logs.map((log, i) => {
                    const color = getActionColor(log.action);
                    return (
                      <div key={log.id} style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 14,
                        padding: '14px 0',
                        borderBottom: i < logs.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                        animation: `fadeUp .32s ease ${i * 0.05 + 0.1}s both`,
                      }}>
                        <div style={{
                          width: 32,
                          height: 32,
                          background: `${color}10`,
                          border: `1px solid ${color}22`,
                          borderRadius: 8,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}>
                          {getActionIcon(log.action)}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{
                            fontSize: 12,
                            color: 'rgba(255,255,255,0.8)',
                            marginBottom: 5,
                            lineHeight: 1.5,
                          }}>
                            {log.description}
                          </p>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                            <span style={{
                              fontSize: 9,
                              color: 'rgba(255,255,255,0.2)',
                              letterSpacing: '0.5px',
                            }}>
                              {new Date(log.created_at).toLocaleString()}
                            </span>
                            {log.ip_address && (
                              <span style={{
                                fontSize: 9,
                                color: 'rgba(255,255,255,0.15)',
                                letterSpacing: '0.5px',
                              }}>
                                IP: {log.ip_address}
                              </span>
                            )}
                          </div>
                        </div>
                        <div style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          background: `${color}0E`,
                          border: `1px solid ${color}22`,
                          borderRadius: 100,
                          padding: '3px 9px',
                          fontSize: 8,
                          color: color,
                          fontWeight: 700,
                          letterSpacing: '1.2px',
                          textTransform: 'uppercase',
                          flexShrink: 0,
                        }}>
                          {log.action?.split('_')[0] || 'action'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Warnings Tab */}
          {activeTab === 'warnings' && (
            <div>
              {warnings.length > 0 && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                  <button
                    onClick={handleResolveAll}
                    disabled={loading}
                    style={{
                      background: 'none',
                      border: `1px solid rgba(255,255,255,0.08)`,
                      borderRadius: 8,
                      padding: '7px 14px',
                      fontSize: 9,
                      fontWeight: 700,
                      letterSpacing: '1.2px',
                      textTransform: 'uppercase',
                      color: 'rgba(255,255,255,0.4)',
                      fontFamily: "'IBM Plex Mono', monospace",
                      cursor: loading ? 'not-allowed' : 'pointer',
                      opacity: loading ? 0.5 : 1,
                      transition: 'all .2s',
                    }}
                  >
                    Resolve All
                  </button>
                </div>
              )}

              {warnings.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '56px 24px' }}>
                  <div style={{
                    width: 48,
                    height: 48,
                    background: `${LIME}10`,
                    border: `1px solid ${LIME}22`,
                    borderRadius: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 16px',
                  }}>
                    <svg width="20" height="20" fill="none" stroke={LIME} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginBottom: 6, fontWeight: 600 }}>All clear!</p>
                  <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.2)', letterSpacing: '.3px' }}>No active warnings to show.</p>
                </div>
              ) : (
                <div>
                  {warnings.map((warning, i) => (
                    <div key={warning.id} style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: 14,
                      padding: '14px 0',
                      borderBottom: i < warnings.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                      animation: `fadeUp .32s ease ${i * 0.05 + 0.1}s both`,
                    }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, flex: 1, minWidth: 0 }}>
                        <div style={{
                          width: 32,
                          height: 32,
                          background: `${ORANGE}10`,
                          border: `1px solid ${ORANGE}22`,
                          borderRadius: 8,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}>
                          <svg width="14" height="14" fill="none" stroke={ORANGE} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{
                            fontSize: 12,
                            color: 'rgba(255,255,255,0.8)',
                            marginBottom: 5,
                            lineHeight: 1.5,
                          }}>
                            {warning.message}
                          </p>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              background: `${ORANGE}0E`,
                              border: `1px solid ${ORANGE}22`,
                              borderRadius: 100,
                              padding: '2px 8px',
                              fontSize: 8,
                              color: ORANGE,
                              fontWeight: 700,
                              letterSpacing: '1.2px',
                              textTransform: 'uppercase',
                            }}>
                              {warning.warning_type}
                            </span>
                            <span style={{
                              fontSize: 9,
                              color: 'rgba(255,255,255,0.2)',
                              letterSpacing: '0.5px',
                            }}>
                              {new Date(warning.created_at).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleResolveWarning(warning.id)}
                        disabled={loading}
                        style={{
                          background: `${LIME}10`,
                          border: `1px solid ${LIME}25`,
                          borderRadius: 8,
                          padding: '6px 12px',
                          fontSize: 9,
                          fontWeight: 700,
                          letterSpacing: '1px',
                          textTransform: 'uppercase',
                          color: LIME,
                          fontFamily: "'IBM Plex Mono', monospace",
                          cursor: loading ? 'not-allowed' : 'pointer',
                          opacity: loading ? 0.5 : 1,
                          flexShrink: 0,
                          transition: 'all .2s',
                        }}
                      >
                        Resolve
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
