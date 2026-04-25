'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { toolsApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useBillingStore } from '@/store';

/* ── constants ── */
const LIME   = '#C8FF00';
const TEAL   = '#00FFD1';
const VIOLET = '#A78BFA';
const ORANGE = '#F97316';
const RED    = '#EF4444';
const F      = "'IBM Plex Mono', monospace";
const S      = "'Instrument Serif', Georgia, serif";

/* ─────────────────────── tiny helpers ─────────────────────── */
function Panel({ children, accent = LIME, style: sx = {} }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,.03)',
      border: '1px solid rgba(255,255,255,.08)',
      borderRadius: 18, overflow: 'hidden', position: 'relative',
      ...sx,
    }}>
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 2,
        background: `linear-gradient(90deg,transparent,${accent}40,transparent)`,
        pointerEvents: 'none',
      }} />
      {children}
    </div>
  );
}

function Spinner({ color = LIME, size = 14 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      border: `2px solid ${color}22`,
      borderTop: `2px solid ${color}`,
      animation: 'spin .7s linear infinite', flexShrink: 0,
    }} />
  );
}

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
      style={{
        padding: '3px 9px', borderRadius: 6, fontSize: 8.5, fontWeight: 700,
        fontFamily: F, letterSpacing: .8, cursor: 'pointer', transition: 'all .15s',
        background: copied ? `${LIME}18` : 'rgba(255,255,255,.06)',
        border: `1px solid ${copied ? LIME + '40' : 'rgba(255,255,255,.1)'}`,
        color: copied ? LIME : 'rgba(255,255,255,.35)',
      }}
    >
      {copied ? 'COPIED' : 'COPY'}
    </button>
  );
}

function PaidBadge() {
  return (
    <span style={{
      fontSize: 8, fontWeight: 700, letterSpacing: 1.2, fontFamily: F,
      color: VIOLET, background: `${VIOLET}18`, border: `1px solid ${VIOLET}35`,
      borderRadius: 5, padding: '2px 8px', textTransform: 'uppercase',
    }}>
      Hobby & Pro
    </span>
  );
}

/* ─────────────────────── MIGRATION SECTION ─────────────────────── */
const STEPS = ['connect', 'estimate', 'confirm', 'migrating', 'done'];

function MigrationTool({ currentTier }) {
  const [step, setStep]       = useState('connect');
  const [url, setUrl]         = useState('');
  const [dbName, setDbName]   = useState('');
  const [estimate, setEst]    = useState(null);
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  const handleEstimate = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;
    setError(null);
    setLoading(true);
    try {
      const data = await toolsApi.migrateEstimate(url.trim());
      setEst(data);
      setStep('estimate');
    } catch (err) {
      setError(err.message || 'Could not reach source database.');
    } finally {
      setLoading(false);
    }
  };

  const handleMigrate = async () => {
    setError(null);
    setLoading(true);
    setStep('migrating');
    try {
      const data = await toolsApi.migrateStart(url.trim(), dbName.trim() || undefined);
      setResult(data);
      setStep('done');
    } catch (err) {
      setError(err.message || 'Migration failed.');
      setStep('estimate');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => { setStep('connect'); setUrl(''); setDbName(''); setEst(null); setResult(null); setError(null); };

  /* progress bar */
  const stepIdx = STEPS.indexOf(step);
  const progress = Math.round((stepIdx / (STEPS.length - 1)) * 100);

  return (
    <div>
      {/* Progress bar */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          {['Connect', 'Analyse', 'Confirm', 'Migrating', 'Done'].map((label, i) => {
            const active = i === stepIdx;
            const done   = i < stepIdx;
            return (
              <div key={label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, flex: 1 }}>
                <div style={{
                  width: 26, height: 26, borderRadius: '50%',
                  background: done ? LIME : active ? `${LIME}22` : 'rgba(255,255,255,.06)',
                  border: `2px solid ${done || active ? LIME : 'rgba(255,255,255,.1)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all .3s',
                }}>
                  {done ? (
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth={3} strokeLinecap="round">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  ) : active && step === 'migrating' ? (
                    <Spinner color={LIME} size={10} />
                  ) : (
                    <span style={{ fontSize: 8.5, fontFamily: F, fontWeight: 700, color: done || active ? '#000' : 'rgba(255,255,255,.2)' }}>
                      {i + 1}
                    </span>
                  )}
                </div>
                <span style={{ fontSize: 7.5, fontFamily: F, letterSpacing: .8, color: done || active ? LIME : 'rgba(255,255,255,.2)', textTransform: 'uppercase', fontWeight: 600 }}>
                  {label}
                </span>
              </div>
            );
          })}
        </div>
        <div style={{ height: 2, background: 'rgba(255,255,255,.06)', borderRadius: 2, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progress}%`, background: LIME, borderRadius: 2, transition: 'width .4s ease' }} />
        </div>
      </div>

      {error && (
        <div style={{
          marginBottom: 18, padding: '10px 16px', borderRadius: 10,
          background: `${RED}10`, border: `1px solid ${RED}30`,
          fontSize: 11, color: RED, fontFamily: F,
        }}>
          {error}
        </div>
      )}

      {/* ── STEP: connect ── */}
      {step === 'connect' && (
        <form onSubmit={handleEstimate}>
          <label style={{ display: 'block', marginBottom: 18 }}>
            <div style={{ fontSize: 8.5, letterSpacing: 1.8, color: 'rgba(255,255,255,.25)', fontFamily: F, fontWeight: 600, marginBottom: 8, textTransform: 'uppercase' }}>
              Source Database URL
            </div>
            <input
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="postgresql://user:password@host:5432/dbname"
              autoComplete="off"
              style={{
                width: '100%', padding: '12px 16px',
                background: 'rgba(0,0,0,.4)', border: '1px solid rgba(255,255,255,.1)',
                borderRadius: 12, color: '#fff', fontSize: 12, fontFamily: F,
                letterSpacing: .3, outline: 'none', transition: 'border .2s',
              }}
              onFocus={e => e.target.style.borderColor = `${LIME}60`}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,.1)'}
            />
            <div style={{ fontSize: 9.5, color: 'rgba(255,255,255,.2)', fontFamily: F, marginTop: 6 }}>
              Supports Postgres, Supabase, Railway, Render, Neon, and any standard pg:// URL
            </div>
          </label>
          <button
            type="submit"
            disabled={loading || !url.trim()}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '11px 24px', background: url.trim() ? LIME : 'rgba(255,255,255,.06)',
              border: 'none', borderRadius: 12, cursor: loading || !url.trim() ? 'not-allowed' : 'pointer',
              fontSize: 11, fontWeight: 700, fontFamily: F, letterSpacing: .8,
              color: url.trim() ? '#080808' : 'rgba(255,255,255,.2)',
              transition: 'all .2s', opacity: loading ? .7 : 1,
            }}
          >
            {loading ? <><Spinner color="#080808" size={11} /> Analysing…</> : 'Analyse Source →'}
          </button>
        </form>
      )}

      {/* ── STEP: estimate ── */}
      {step === 'estimate' && estimate && (
        <div>
          {/* Size card */}
          <div style={{
            background: 'rgba(0,0,0,.3)', border: '1px solid rgba(255,255,255,.08)',
            borderRadius: 14, padding: '20px 22px', marginBottom: 20,
          }}>
            <div style={{ fontSize: 10, letterSpacing: 1.8, color: 'rgba(255,255,255,.25)', fontFamily: F, fontWeight: 600, marginBottom: 16, textTransform: 'uppercase' }}>
              Source Analysis
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px,1fr))', gap: 14 }}>
              {[
                { label: 'Database Size', value: estimate.source.size_formatted, color: TEAL },
                { label: 'Tables', value: estimate.source.table_count, color: VIOLET },
                { label: 'Your Plan Limit', value: `${estimate.plan.max_storage_mb} MB`, color: estimate.fits_plan ? LIME : ORANGE },
                { label: 'Databases Used', value: `${estimate.plan.current_db_count} / ${estimate.plan.max_databases}`, color: estimate.can_create_db ? LIME : RED },
              ].map(({ label, value, color }) => (
                <div key={label} style={{
                  background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.06)',
                  borderRadius: 10, padding: '12px 14px',
                }}>
                  <div style={{ fontSize: 8, letterSpacing: 1.5, color: 'rgba(255,255,255,.2)', fontFamily: F, marginBottom: 5, textTransform: 'uppercase' }}>{label}</div>
                  <div style={{ fontSize: 18, fontFamily: S, color }}>{value}</div>
                </div>
              ))}
            </div>
          </div>

          {estimate.can_proceed ? (
            <>
              {/* Status green */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px',
                background: `${LIME}0C`, border: `1px solid ${LIME}28`, borderRadius: 12, marginBottom: 20,
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={LIME} strokeWidth={2.5} strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                <span style={{ fontSize: 11, color: LIME, fontFamily: F }}>Source fits your plan. Ready to migrate.</span>
              </div>

              {/* Optional name */}
              <label style={{ display: 'block', marginBottom: 20 }}>
                <div style={{ fontSize: 8.5, letterSpacing: 1.8, color: 'rgba(255,255,255,.25)', fontFamily: F, fontWeight: 600, marginBottom: 8, textTransform: 'uppercase' }}>
                  New Database Name <span style={{ color: 'rgba(255,255,255,.15)' }}>(optional)</span>
                </div>
                <input
                  value={dbName}
                  onChange={e => setDbName(e.target.value)}
                  placeholder="e.g. myapp-prod"
                  style={{
                    width: '100%', padding: '11px 14px',
                    background: 'rgba(0,0,0,.4)', border: '1px solid rgba(255,255,255,.1)',
                    borderRadius: 10, color: '#fff', fontSize: 12, fontFamily: F, outline: 'none',
                  }}
                  onFocus={e => e.target.style.borderColor = `${LIME}60`}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,.1)'}
                />
              </label>

              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={reset} style={{
                  padding: '10px 20px', background: 'transparent', border: '1px solid rgba(255,255,255,.1)',
                  borderRadius: 10, color: 'rgba(255,255,255,.4)', fontSize: 11, fontFamily: F, cursor: 'pointer',
                }}>← Back</button>
                <button onClick={() => setStep('confirm')} style={{
                  flex: 1, padding: '11px 24px', background: LIME, border: 'none',
                  borderRadius: 10, cursor: 'pointer', fontSize: 11, fontWeight: 700, fontFamily: F, color: '#080808',
                }}>
                  Continue to Confirm →
                </button>
              </div>
            </>
          ) : (
            <>
              <div style={{
                display: 'flex', alignItems: 'flex-start', gap: 10, padding: '14px 16px',
                background: `${ORANGE}0C`, border: `1px solid ${ORANGE}28`, borderRadius: 12, marginBottom: 20,
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={ORANGE} strokeWidth={2.5} strokeLinecap="round" style={{ flexShrink: 0, marginTop: 1 }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                <span style={{ fontSize: 11, color: ORANGE, fontFamily: F, lineHeight: 1.6 }}>{estimate.blocker}</span>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={reset} style={{ padding: '10px 20px', background: 'transparent', border: '1px solid rgba(255,255,255,.1)', borderRadius: 10, color: 'rgba(255,255,255,.4)', fontSize: 11, fontFamily: F, cursor: 'pointer' }}>← Back</button>
                <Link href="/billing" style={{
                  flex: 1, textAlign: 'center', padding: '11px 24px',
                  background: `${VIOLET}18`, border: `1px solid ${VIOLET}40`,
                  borderRadius: 10, color: VIOLET, fontSize: 11, fontWeight: 700, fontFamily: F, textDecoration: 'none',
                  display: 'block',
                }}>
                  Upgrade Plan →
                </Link>
              </div>
            </>
          )}
        </div>
      )}

      {/* ── STEP: confirm ── */}
      {step === 'confirm' && estimate && (
        <div>
          <div style={{
            background: 'rgba(0,0,0,.35)', border: '1px solid rgba(255,255,255,.08)',
            borderRadius: 14, padding: '20px 22px', marginBottom: 20,
          }}>
            <div style={{ fontSize: 10, letterSpacing: 1.8, color: 'rgba(255,255,255,.25)', fontFamily: F, fontWeight: 600, marginBottom: 14, textTransform: 'uppercase' }}>
              Migration Summary
            </div>
            {[
              ['Source', url.length > 60 ? url.slice(0, 57) + '…' : url],
              ['Size', estimate.source.size_formatted],
              ['Tables', estimate.source.table_count],
              ['Target Name', dbName || '(auto-generated)'],
            ].map(([k, v]) => (
              <div key={k} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '9px 0', borderBottom: '1px solid rgba(255,255,255,.05)',
              }}>
                <span style={{ fontSize: 10, color: 'rgba(255,255,255,.3)', fontFamily: F }}>{k}</span>
                <span style={{ fontSize: 10.5, color: 'rgba(255,255,255,.7)', fontFamily: F, maxWidth: '55%', textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{String(v)}</span>
              </div>
            ))}
          </div>

          <div style={{
            padding: '12px 16px', background: 'rgba(255,255,255,.03)',
            border: '1px solid rgba(255,255,255,.07)', borderRadius: 10, marginBottom: 20,
            fontSize: 10.5, color: 'rgba(255,255,255,.3)', fontFamily: F, lineHeight: 1.7,
          }}>
            A new database will be provisioned and your data will be imported in the background.
            Your source database is untouched — this is a copy, not a move.
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setStep('estimate')} style={{ padding: '10px 20px', background: 'transparent', border: '1px solid rgba(255,255,255,.1)', borderRadius: 10, color: 'rgba(255,255,255,.4)', fontSize: 11, fontFamily: F, cursor: 'pointer' }}>← Back</button>
            <button onClick={handleMigrate} disabled={loading} style={{
              flex: 1, padding: '11px 0', background: LIME, border: 'none', borderRadius: 10,
              cursor: loading ? 'not-allowed' : 'pointer', fontSize: 11, fontWeight: 700, fontFamily: F, color: '#080808',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}>
              {loading ? <><Spinner color="#080808" size={11} /> Starting…</> : 'Start Migration →'}
            </button>
          </div>
        </div>
      )}

      {/* ── STEP: migrating ── */}
      {step === 'migrating' && (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%',
            border: `3px solid ${LIME}22`, borderTop: `3px solid ${LIME}`,
            animation: 'spin .9s linear infinite', margin: '0 auto 20px',
          }} />
          <div style={{ fontFamily: S, fontSize: 20, color: '#fff', marginBottom: 8 }}>Migrating your database…</div>
          <p style={{ fontSize: 10.5, color: 'rgba(255,255,255,.25)', fontFamily: F, lineHeight: 1.7, maxWidth: 360, margin: '0 auto' }}>
            This runs in the background. You can safely leave this page — your database will appear in the Databases list when done.
          </p>
        </div>
      )}

      {/* ── STEP: done ── */}
      {step === 'done' && result && (
        <div>
          <div style={{
            textAlign: 'center', padding: '32px 0 24px',
          }}>
            <div style={{
              width: 52, height: 52, borderRadius: '50%',
              background: `${LIME}18`, border: `2px solid ${LIME}50`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px',
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={LIME} strokeWidth={2.5} strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <div style={{ fontFamily: S, fontSize: 22, color: '#fff', marginBottom: 6 }}>Migration started!</div>
            <p style={{ fontSize: 10.5, color: 'rgba(255,255,255,.3)', fontFamily: F, lineHeight: 1.7, maxWidth: 340, margin: '0 auto 24px' }}>
              Your data is being imported in the background. Check the Databases page — it'll be ready in a few minutes.
            </p>
          </div>
          <div style={{
            background: 'rgba(0,0,0,.3)', border: '1px solid rgba(255,255,255,.07)',
            borderRadius: 12, padding: '16px 18px', marginBottom: 20,
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <div>
              <div style={{ fontSize: 8, letterSpacing: 1.5, color: 'rgba(255,255,255,.2)', fontFamily: F, marginBottom: 4, textTransform: 'uppercase' }}>New Database</div>
              <div style={{ fontSize: 13, color: '#fff', fontFamily: F }}>{result.target_database?.db_name}</div>
            </div>
            <Link href={`/databases/${result.target_database?.id}`} style={{
              padding: '8px 16px', background: `${LIME}18`, border: `1px solid ${LIME}40`,
              borderRadius: 8, color: LIME, fontSize: 10, fontWeight: 700, fontFamily: F,
              textDecoration: 'none',
            }}>
              View Database →
            </Link>
          </div>
          <button onClick={reset} style={{
            width: '100%', padding: '10px 0', background: 'transparent',
            border: '1px solid rgba(255,255,255,.08)', borderRadius: 10,
            color: 'rgba(255,255,255,.35)', fontSize: 11, fontFamily: F, cursor: 'pointer',
          }}>
            Migrate Another Database
          </button>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────── EXTERNAL EXPLORER ─────────────────────── */
function ExternalExplorer() {
  const [url, setUrl]             = useState('');
  const [connected, setConnected] = useState(false);
  const [dbInfo, setDbInfo]       = useState(null);
  const [tables, setTables]       = useState([]);
  const [activeTable, setActive]  = useState(null);
  const [tableData, setTableData] = useState(null);
  const [query, setQuery]         = useState('');
  const [queryResult, setQResult] = useState(null);
  const [tab, setTab]             = useState('tables'); // 'tables' | 'query'
  const [loading, setLoading]     = useState(false);
  const [tableLoading, setTLoad]  = useState(false);
  const [qLoading, setQLoad]      = useState(false);
  const [error, setError]         = useState(null);
  const [qError, setQError]       = useState(null);
  const connectedUrl              = useRef('');

  const handleConnect = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;
    setError(null);
    setLoading(true);
    try {
      const data = await toolsApi.explorerConnect(url.trim());
      connectedUrl.current = url.trim();
      setDbInfo(data.stats);
      setTables(data.tables || []);
      setConnected(true);
      setActive(null);
      setTableData(null);
      setQuery('SELECT * FROM ');
    } catch (err) {
      setError(err.message || 'Could not connect.');
    } finally {
      setLoading(false);
    }
  };

  const handleTableClick = async (tableName) => {
    setActive(tableName);
    setTLoad(true);
    setTableData(null);
    try {
      const data = await toolsApi.explorerTableData(connectedUrl.current, tableName);
      setTableData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setTLoad(false);
    }
  };

  const handleQuery = async (e) => {
    e.preventDefault();
    setQError(null);
    setQLoad(true);
    try {
      const data = await toolsApi.explorerQuery(connectedUrl.current, query);
      setQResult(data);
    } catch (err) {
      setQError(err.message);
    } finally {
      setQLoad(false);
    }
  };

  const disconnect = () => {
    setConnected(false); setDbInfo(null); setTables([]); setActive(null);
    setTableData(null); setQResult(null); setError(null); setQError(null);
    connectedUrl.current = '';
  };

  if (!connected) {
    return (
      <form onSubmit={handleConnect}>
        {error && (
          <div style={{ marginBottom: 16, padding: '10px 16px', borderRadius: 10, background: `${RED}10`, border: `1px solid ${RED}30`, fontSize: 11, color: RED, fontFamily: F }}>
            {error}
          </div>
        )}
        <label style={{ display: 'block', marginBottom: 20 }}>
          <div style={{ fontSize: 8.5, letterSpacing: 1.8, color: 'rgba(255,255,255,.25)', fontFamily: F, fontWeight: 600, marginBottom: 8, textTransform: 'uppercase' }}>
            External Database URL
          </div>
          <input
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder="postgresql://user:password@host:5432/dbname"
            autoComplete="off"
            style={{
              width: '100%', padding: '12px 16px',
              background: 'rgba(0,0,0,.4)', border: '1px solid rgba(255,255,255,.1)',
              borderRadius: 12, color: '#fff', fontSize: 12, fontFamily: F, outline: 'none',
            }}
            onFocus={e => e.target.style.borderColor = `${TEAL}60`}
            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,.1)'}
          />
          <div style={{ fontSize: 9.5, color: 'rgba(255,255,255,.18)', fontFamily: F, marginTop: 6 }}>
            Read-only. No data is stored on our servers.
          </div>
        </label>
        <button
          type="submit"
          disabled={loading || !url.trim()}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '11px 24px', background: url.trim() ? TEAL : 'rgba(255,255,255,.06)',
            border: 'none', borderRadius: 12, cursor: loading || !url.trim() ? 'not-allowed' : 'pointer',
            fontSize: 11, fontWeight: 700, fontFamily: F, letterSpacing: .8,
            color: url.trim() ? '#080808' : 'rgba(255,255,255,.2)', transition: 'all .2s',
          }}
        >
          {loading ? <><Spinner color="#080808" size={11} /> Connecting…</> : 'Connect →'}
        </button>
      </form>
    );
  }

  /* ── connected view ── */
  return (
    <div>
      {/* Connected header bar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px 16px', background: `${TEAL}0A`, border: `1px solid ${TEAL}22`,
        borderRadius: 10, marginBottom: 20, gap: 12,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: TEAL, boxShadow: `0 0 6px ${TEAL}`, flexShrink: 0 }} />
          <span style={{ fontSize: 10.5, color: 'rgba(255,255,255,.6)', fontFamily: F, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {connectedUrl.current.replace(/:[^:@]+@/, ':••••@')}
          </span>
        </div>
        <button onClick={disconnect} style={{
          padding: '4px 12px', background: 'transparent', border: '1px solid rgba(255,255,255,.1)',
          borderRadius: 6, color: 'rgba(255,255,255,.3)', fontSize: 9.5, fontFamily: F, cursor: 'pointer', flexShrink: 0,
        }}>
          Disconnect
        </button>
      </div>

      {/* Stats row */}
      {dbInfo && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(120px,1fr))', gap: 10, marginBottom: 20 }}>
          {[
            { label: 'Size', value: dbInfo.size_formatted },
            { label: 'Tables', value: dbInfo.table_count },
            { label: 'Connections', value: dbInfo.active_connections },
          ].map(({ label, value }) => (
            <div key={label} style={{
              background: 'rgba(0,0,0,.3)', border: '1px solid rgba(255,255,255,.06)',
              borderRadius: 10, padding: '10px 14px',
            }}>
              <div style={{ fontSize: 8, letterSpacing: 1.5, color: 'rgba(255,255,255,.2)', fontFamily: F, marginBottom: 4, textTransform: 'uppercase' }}>{label}</div>
              <div style={{ fontSize: 17, fontFamily: S, color: TEAL }}>{value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Tab switcher */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
        {['tables', 'query'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: '6px 16px', borderRadius: 8,
            background: tab === t ? `${TEAL}18` : 'transparent',
            border: `1px solid ${tab === t ? TEAL + '44' : 'rgba(255,255,255,.1)'}`,
            color: tab === t ? TEAL : 'rgba(255,255,255,.3)',
            fontSize: 10, fontWeight: 700, fontFamily: F, cursor: 'pointer', letterSpacing: .8, textTransform: 'capitalize',
          }}>
            {t === 'tables' ? 'Browse Tables' : 'SQL Query'}
          </button>
        ))}
      </div>

      {/* ── TABLES TAB ── */}
      {tab === 'tables' && (
        <div style={{ display: 'flex', gap: 14, minHeight: 320 }}>
          {/* Table list */}
          <div style={{
            width: 180, flexShrink: 0,
            background: 'rgba(0,0,0,.3)', border: '1px solid rgba(255,255,255,.06)',
            borderRadius: 12, overflow: 'hidden',
          }}>
            <div style={{ padding: '10px 14px', borderBottom: '1px solid rgba(255,255,255,.05)', fontSize: 8.5, letterSpacing: 1.5, color: 'rgba(255,255,255,.2)', fontFamily: F, fontWeight: 600, textTransform: 'uppercase' }}>
              Tables ({tables.length})
            </div>
            <div style={{ overflowY: 'auto', maxHeight: 400 }}>
              {tables.map(t => (
                <button key={t.name} onClick={() => handleTableClick(t.name)} style={{
                  width: '100%', textAlign: 'left', padding: '9px 14px',
                  background: activeTable === t.name ? `${TEAL}12` : 'transparent',
                  borderLeft: `2px solid ${activeTable === t.name ? TEAL : 'transparent'}`,
                  border: 'none', cursor: 'pointer', transition: 'all .15s',
                  display: 'flex', flexDirection: 'column', gap: 2,
                }}>
                  <span style={{ fontSize: 10.5, color: activeTable === t.name ? TEAL : 'rgba(255,255,255,.55)', fontFamily: F }}>{t.name}</span>
                  {t.row_count != null && (
                    <span style={{ fontSize: 8.5, color: 'rgba(255,255,255,.2)', fontFamily: F }}>{t.row_count} rows</span>
                  )}
                </button>
              ))}
              {tables.length === 0 && (
                <div style={{ padding: '16px 14px', fontSize: 10, color: 'rgba(255,255,255,.2)', fontFamily: F }}>No tables found</div>
              )}
            </div>
          </div>

          {/* Table data */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {!activeTable && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', flexDirection: 'column', gap: 8 }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth={1.5} strokeLinecap="round"><path d="M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18"/></svg>
                <span style={{ fontSize: 10, color: 'rgba(255,255,255,.15)', fontFamily: F }}>Select a table to browse</span>
              </div>
            )}
            {tableLoading && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200, gap: 10 }}>
                <Spinner color={TEAL} />
                <span style={{ fontSize: 10, color: 'rgba(255,255,255,.2)', fontFamily: F }}>Loading…</span>
              </div>
            )}
            {tableData && !tableLoading && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span style={{ fontSize: 12, color: '#fff', fontFamily: F, fontWeight: 700 }}>{activeTable}</span>
                  <span style={{ fontSize: 9, color: 'rgba(255,255,255,.2)', fontFamily: F }}>{tableData.row_count} rows total · showing {tableData.data?.rows?.length ?? 0}</span>
                </div>
                <div style={{ overflowX: 'auto', borderRadius: 10, border: '1px solid rgba(255,255,255,.07)' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10.5, fontFamily: F }}>
                    <thead>
                      <tr style={{ background: 'rgba(255,255,255,.04)' }}>
                        {(tableData.data?.columns || tableData.columns || []).map(col => (
                          <th key={col} style={{ padding: '9px 14px', textAlign: 'left', color: 'rgba(255,255,255,.35)', fontWeight: 600, letterSpacing: .8, fontSize: 9, textTransform: 'uppercase', borderBottom: '1px solid rgba(255,255,255,.07)', whiteSpace: 'nowrap' }}>{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {(tableData.data?.rows || tableData.rows || []).map((row, i) => (
                        <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,.04)', transition: 'background .1s' }}
                          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,.02)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                        >
                          {Object.values(row).map((val, j) => (
                            <td key={j} style={{ padding: '8px 14px', color: 'rgba(255,255,255,.5)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {val === null ? <span style={{ color: 'rgba(255,255,255,.15)', fontStyle: 'italic' }}>null</span> : String(val)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── QUERY TAB ── */}
      {tab === 'query' && (
        <form onSubmit={handleQuery}>
          <div style={{ marginBottom: 12 }}>
            <textarea
              value={query}
              onChange={e => setQuery(e.target.value)}
              rows={5}
              placeholder="SELECT * FROM users LIMIT 20;"
              style={{
                width: '100%', padding: '12px 14px',
                background: 'rgba(0,0,0,.45)', border: '1px solid rgba(255,255,255,.1)',
                borderRadius: 10, color: TEAL, fontSize: 12, fontFamily: F,
                letterSpacing: .3, lineHeight: 1.6, outline: 'none', resize: 'vertical',
              }}
              onFocus={e => e.target.style.borderColor = `${TEAL}50`}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,.1)'}
            />
            <div style={{ fontSize: 9, color: 'rgba(255,255,255,.15)', fontFamily: F, marginTop: 5 }}>
              Read-only · SELECT only
            </div>
          </div>

          {qError && (
            <div style={{ marginBottom: 12, padding: '9px 14px', borderRadius: 8, background: `${RED}10`, border: `1px solid ${RED}28`, fontSize: 11, color: RED, fontFamily: F }}>{qError}</div>
          )}

          <button type="submit" disabled={qLoading || !query.trim()} style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '9px 20px', background: query.trim() ? TEAL : 'rgba(255,255,255,.06)',
            border: 'none', borderRadius: 9, cursor: qLoading || !query.trim() ? 'not-allowed' : 'pointer',
            fontSize: 10.5, fontWeight: 700, fontFamily: F, color: query.trim() ? '#080808' : 'rgba(255,255,255,.2)',
            marginBottom: queryResult ? 16 : 0,
          }}>
            {qLoading ? <><Spinner color="#080808" size={10} /> Running…</> : '▶  Run Query'}
          </button>

          {queryResult && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span style={{ fontSize: 9.5, color: 'rgba(255,255,255,.25)', fontFamily: F }}>{queryResult.row_count} row{queryResult.row_count !== 1 ? 's' : ''} returned</span>
                <CopyBtn text={JSON.stringify(queryResult.rows, null, 2)} />
              </div>
              <div style={{ overflowX: 'auto', borderRadius: 10, border: '1px solid rgba(255,255,255,.07)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10.5, fontFamily: F }}>
                  <thead>
                    <tr style={{ background: 'rgba(255,255,255,.04)' }}>
                      {queryResult.columns.map(col => (
                        <th key={col} style={{ padding: '9px 14px', textAlign: 'left', color: 'rgba(255,255,255,.35)', fontWeight: 600, letterSpacing: .8, fontSize: 9, textTransform: 'uppercase', borderBottom: '1px solid rgba(255,255,255,.07)', whiteSpace: 'nowrap' }}>{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {queryResult.rows.map((row, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,.04)' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,.02)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        {Object.values(row).map((val, j) => (
                          <td key={j} style={{ padding: '8px 14px', color: 'rgba(255,255,255,.5)', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {val === null ? <span style={{ color: 'rgba(255,255,255,.15)', fontStyle: 'italic' }}>null</span> : String(val)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </form>
      )}
    </div>
  );
}

/* ─────────────────────── PAGE ─────────────────────── */
export default function ToolsPage() {
  const [mounted, setMounted] = useState(false);
  const { user, loading: authLoading } = useAuth();
  const { currentPlan, fetchCurrentPlan } = useBillingStore();

  useEffect(() => { setTimeout(() => setMounted(true), 60); }, []);
  useEffect(() => { if (!authLoading) fetchCurrentPlan().catch(() => {}); }, [authLoading]);

  const tier = currentPlan?.tier || user?.user_metadata?.tier || 'free';
  const isPaid = tier === 'hobby' || tier === 'pro';

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap');
        *, *::before, *::after { box-sizing: border-box; }
        @keyframes spin   { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:none; } }
        ::selection { background: rgba(0,255,209,.15); }
        ::-webkit-scrollbar { width: 3px; height: 3px; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,.12); border-radius: 3px; }
      `}</style>

      <div style={{
        fontFamily: F, color: '#fff',
        padding: '28px 0 80px',
        opacity: mounted ? 1 : 0,
        transition: 'opacity .4s ease',
      }}>

        {/* ── PAGE HEADER ── */}
        <div style={{ marginBottom: 36, animation: 'fadeUp .5s ease both' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 11,
              background: `${LIME}14`, border: `1px solid ${LIME}28`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={LIME} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"/>
              </svg>
            </div>
            <h1 style={{ fontFamily: S, fontSize: 'clamp(26px,4vw,36px)', fontWeight: 400, letterSpacing: '-.02em', margin: 0 }}>
              Tools
            </h1>
          </div>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,.25)', fontFamily: F, lineHeight: 1.7, margin: 0, maxWidth: 520 }}>
            Import databases from any Postgres provider, and explore external databases directly from your browser.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

          {/* ══ MIGRATION CARD ══ */}
          <Panel accent={LIME} style={{ animation: 'fadeUp .45s ease .05s both' }}>
            {/* Header */}
            <div style={{
              padding: '20px 26px', borderBottom: '1px solid rgba(255,255,255,.06)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12,
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 9,
                    background: `${LIME}14`, border: `1px solid ${LIME}28`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={LIME} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
                      <path d="M9 18H5a2 2 0 01-2-2V8a2 2 0 012-2h4"/>
                    </svg>
                  </div>
                  <span style={{ fontFamily: S, fontSize: 20, color: '#fff' }}>Database Migration</span>
                </div>
                <p style={{ fontSize: 10.5, color: 'rgba(255,255,255,.25)', fontFamily: F, margin: 0, lineHeight: 1.6, maxWidth: 440 }}>
                  Move your Postgres database from Supabase, Railway, Render, Neon, or any provider. We check the size fits your plan before starting.
                </p>
              </div>
              {/* Feature pills */}
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {['Free to use', 'Source untouched', 'Background import'].map(f => (
                  <span key={f} style={{
                    fontSize: 8.5, color: LIME, fontFamily: F, fontWeight: 700,
                    background: `${LIME}0E`, border: `1px solid ${LIME}22`,
                    borderRadius: 6, padding: '3px 9px', letterSpacing: .8,
                  }}>{f}</span>
                ))}
              </div>
            </div>
            <div style={{ padding: '26px 26px' }}>
              <MigrationTool currentTier={tier} />
            </div>
          </Panel>

          {/* ══ EXTERNAL EXPLORER CARD ══ */}
          <Panel accent={TEAL} style={{ animation: 'fadeUp .45s ease .1s both', position: 'relative' }}>
            {/* Header */}
            <div style={{
              padding: '20px 26px', borderBottom: '1px solid rgba(255,255,255,.06)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12,
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 9,
                    background: `${TEAL}14`, border: `1px solid ${TEAL}28`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={TEAL} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                    </svg>
                  </div>
                  <span style={{ fontFamily: S, fontSize: 20, color: '#fff' }}>External DB Explorer</span>
                  <PaidBadge />
                </div>
                <p style={{ fontSize: 10.5, color: 'rgba(255,255,255,.25)', fontFamily: F, margin: 0, lineHeight: 1.6, maxWidth: 440 }}>
                  Connect any Postgres database URL and browse its tables, schema, and run read-only queries — directly in your browser.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {['Read-only', 'No data stored', 'Live queries'].map(f => (
                  <span key={f} style={{
                    fontSize: 8.5, color: TEAL, fontFamily: F, fontWeight: 700,
                    background: `${TEAL}0E`, border: `1px solid ${TEAL}22`,
                    borderRadius: 6, padding: '3px 9px', letterSpacing: .8,
                  }}>{f}</span>
                ))}
              </div>
            </div>

            <div style={{ padding: '26px 26px' }}>
              {isPaid ? (
                <ExternalExplorer />
              ) : (
                /* Upgrade gate */
                <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                  <div style={{
                    width: 52, height: 52, borderRadius: '50%',
                    background: `${VIOLET}14`, border: `1px solid ${VIOLET}30`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 18px',
                  }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={VIOLET} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2"/>
                      <path d="M7 11V7a5 5 0 0110 0v4"/>
                    </svg>
                  </div>
                  <div style={{ fontFamily: S, fontSize: 20, color: '#fff', marginBottom: 8 }}>Hobby & Pro feature</div>
                  <p style={{ fontSize: 11, color: 'rgba(255,255,255,.25)', fontFamily: F, lineHeight: 1.7, maxWidth: 320, margin: '0 auto 24px' }}>
                    Upgrade to Hobby or Pro to connect and explore any external Postgres database directly from CocoDB.
                  </p>
                  <Link href="/billing" style={{
                    display: 'inline-flex', alignItems: 'center', gap: 7,
                    padding: '11px 24px', background: VIOLET, border: 'none',
                    borderRadius: 12, color: '#fff', fontSize: 11, fontWeight: 700,
                    fontFamily: F, textDecoration: 'none', letterSpacing: .8,
                  }}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round"><polyline points="18 15 12 9 6 15"/></svg>
                    Upgrade Plan
                  </Link>
                </div>
              )}
            </div>
          </Panel>

        </div>
      </div>
    </>
  );
}
