'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { databasesApi } from '@lib/api';

/* ── TOKENS ── */
const LIME   = '#C8FF00';
const TEAL   = '#00FFD1';
const RED    = '#EF4444';
const ORANGE = '#F97316';
const F      = "'IBM Plex Mono', monospace";

/* ── PANEL ── */
function Panel({ children, accent = LIME, style: sx = {} }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,.04)',
      border: '1px solid rgba(255,255,255,.08)',
      borderRadius: 16,
      overflow: 'hidden',
      position: 'relative',
      ...sx,
    }}>
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 1.5,
        background: `linear-gradient(90deg,transparent,${accent}28,transparent)`,
        pointerEvents: 'none',
      }} />
      {children}
    </div>
  );
}

/* ── COPY BUTTON ── */
function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy} style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      background: copied ? `${LIME}14` : 'rgba(255,255,255,.06)',
      border: `1px solid ${copied ? `${LIME}30` : 'rgba(255,255,255,.09)'}`,
      borderRadius: 7, padding: '5px 11px',
      fontSize: 9, fontWeight: 700, letterSpacing: 1.2,
      fontFamily: F, color: copied ? LIME : 'rgba(255,255,255,.35)',
      cursor: 'pointer', transition: 'all .2s', flexShrink: 0,
    }}>
      {copied ? (
        <>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
            stroke={LIME} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          COPIED
        </>
      ) : (
        <>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
          </svg>
          COPY
        </>
      )}
    </button>
  );
}

/* ── ROW ── */
function InfoRow({ label, value, mono = false, last = false, action }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '13px 0',
      borderBottom: last ? 'none' : '1px solid rgba(255,255,255,.05)',
      gap: 12,
    }}>
      <span style={{
        fontSize: 11, color: 'rgba(255,255,255,.35)',
        fontFamily: F, letterSpacing: .5, flexShrink: 0,
      }}>
        {label}
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
        <span style={{
          fontSize: 12, color: 'rgba(255,255,255,.8)',
          fontFamily: mono ? F : undefined,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {value}
        </span>
        {action}
      </div>
    </div>
  );
}

/* ── STATUS CHIP ── */
function StatusChip({ status }) {
  const map = {
    active:   { color: LIME,   label: 'Active'   },
    paused:   { color: ORANGE, label: 'Paused'   },
    error:    { color: RED,    label: 'Error'     },
    deleting: { color: RED,    label: 'Deleting'  },
  };
  const { color, label } = map[status] || { color: 'rgba(255,255,255,.3)', label: status };
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 10px', borderRadius: 999,
      background: `${color}14`, border: `1px solid ${color}30`,
      fontSize: 10, fontWeight: 700, fontFamily: F,
      letterSpacing: 1.5, color, textTransform: 'uppercase',
    }}>
      <span style={{
        width: 5, height: 5, borderRadius: '50%',
        background: color, boxShadow: `0 0 6px ${color}`,
        flexShrink: 0,
      }} />
      {label}
    </span>
  );
}

/* ── STORAGE BAR ── */
function StorageBar({ used, max }) {
  const pct = max > 0 ? Math.round((used / max) * 100) : 0;
  const color = pct > 82 ? RED : pct > 56 ? ORANGE : LIME;
  return (
    <div>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: 7,
      }}>
        <span style={{ fontSize: 11, color: 'rgba(255,255,255,.35)', fontFamily: F }}>
          Storage usage
        </span>
        <span style={{ fontSize: 11, color, fontFamily: F, fontWeight: 700 }}>
          {used} / {max} MB &nbsp;·&nbsp; {pct}%
        </span>
      </div>
      <div style={{
        height: 3, background: 'rgba(255,255,255,.07)', borderRadius: 2, overflow: 'hidden',
      }}>
        <div style={{
          width: `${Math.min(pct, 100)}%`, height: '100%',
          background: color, borderRadius: 2,
          boxShadow: `0 0 6px ${color}55`,
          transition: 'width 1.3s cubic-bezier(.16,1,.3,1)',
        }} />
      </div>
    </div>
  );
}

/* ════════════════════════════════════════
   PAGE
════════════════════════════════════════ */
export default function DatabaseSettingsPage() {
  const { id }     = useParams();
  const router     = useRouter();
  const [database, setDatabase]               = useState(null);
  const [loading,  setLoading]                = useState(true);
  const [deleting, setDeleting]               = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteInputFocus,  setDeleteInputFocus]  = useState(false);

  useEffect(() => { loadDatabase(); }, [id]);

  const loadDatabase = async () => {
    try {
      const dbData = await databasesApi.get(id);
      setDatabase(dbData);
    } catch (err) {
      console.error('Failed to load database:', err);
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
    } catch (err) {
      console.error('Failed to delete database:', err);
      setDeleting(false);
    }
  };

  /* ── Loading skeleton ── */
  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: 260, gap: 10,
      }}>
        <div style={{
          width: 18, height: 18, border: `2px solid ${LIME}33`,
          borderTopColor: LIME, borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
        <span style={{ fontSize: 11, color: 'rgba(255,255,255,.25)', fontFamily: F, letterSpacing: 2 }}>
          LOADING…
        </span>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  if (!database) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <div style={{ fontSize: 13, color: 'rgba(255,255,255,.4)', fontFamily: F, marginBottom: 16 }}>
          Database not found
        </div>
        <Link href="/databases" style={{
          fontSize: 11, color: LIME, fontFamily: F, letterSpacing: 1,
          textDecoration: 'none', borderBottom: `1px solid ${LIME}40`,
        }}>
          ← Back to databases
        </Link>
      </div>
    );
  }

  const matchConfirm = deleteConfirmText === database.db_name;

  return (
    <>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
        @keyframes ping {
          0%   { transform: scale(1);   opacity: .5 }
          75%  { transform: scale(1.8); opacity: 0  }
          100% { transform: scale(1.8); opacity: 0  }
        }
        @keyframes modalIn {
          from { opacity: 0; transform: translateY(16px) scale(.97) }
          to   { opacity: 1; transform: none }
        }
      `}</style>

      <div style={{ maxWidth: 720 }}>

        {/* Breadcrumb */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 7,
          marginBottom: 28, fontFamily: F,
        }}>
          {[
            { label: 'Databases', href: '/databases' },
            { label: database.db_name, href: `/databases/${id}` },
            { label: 'Settings', href: null },
          ].map((crumb, i, arr) => (
            <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              {crumb.href ? (
                <Link href={crumb.href} style={{
                  fontSize: 10, color: 'rgba(255,255,255,.28)',
                  textDecoration: 'none', letterSpacing: 1.5,
                  textTransform: 'uppercase', fontWeight: 600,
                  transition: 'color .2s',
                }}
                  onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,.7)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,.28)'}
                >
                  {crumb.label}
                </Link>
              ) : (
                <span style={{
                  fontSize: 10, color: 'rgba(255,255,255,.65)',
                  letterSpacing: 1.5, textTransform: 'uppercase', fontWeight: 600,
                }}>
                  {crumb.label}
                </span>
              )}
              {i < arr.length - 1 && (
                <svg width="8" height="8" viewBox="0 0 24 24" fill="none"
                  stroke="rgba(255,255,255,.18)" strokeWidth={2.5}
                  strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              )}
            </span>
          ))}
        </div>

        {/* Page title */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{
            fontSize: 22, fontWeight: 400, color: '#fff',
            letterSpacing: '-.02em', marginBottom: 4,
            fontFamily: "'Instrument Serif', Georgia, serif",
          }}>
            Database Settings
          </h1>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,.25)', fontFamily: F }}>
            {database.db_name}
          </p>
        </div>

        {/* ── General Info ── */}
        <Panel accent={LIME} style={{ marginBottom: 16 }}>
          <div style={{ padding: '18px 22px 6px' }}>
            <div style={{
              fontSize: 9, letterSpacing: 2.5, fontWeight: 700,
              color: 'rgba(255,255,255,.3)', textTransform: 'uppercase',
              fontFamily: F, marginBottom: 14,
            }}>
              General Information
            </div>
            <InfoRow label="Database Name" value={database.db_name} mono />
            <InfoRow label="Database ID"   value={database.id}      mono action={<CopyBtn text={database.id} />} />
            <InfoRow label="Status"        value={<StatusChip status={database.status} />} />
            <InfoRow label="Created"       value={new Date(database.created_at).toLocaleString()} />
            <InfoRow label="Last Updated"  value={new Date(database.updated_at).toLocaleString()} last />
          </div>
          <div style={{ height: 6 }} />
        </Panel>

        {/* ── Usage Limits ── */}
        <Panel accent={TEAL} style={{ marginBottom: 16 }}>
          <div style={{ padding: '18px 22px 20px' }}>
            <div style={{
              fontSize: 9, letterSpacing: 2.5, fontWeight: 700,
              color: 'rgba(255,255,255,.3)', textTransform: 'uppercase',
              fontFamily: F, marginBottom: 14,
            }}>
              Usage &amp; Limits
            </div>

            <InfoRow label="Max Storage"       value={`${database.max_storage_mb} MB`}  mono />
            <InfoRow label="Current Storage"   value={`${database.storage_mb} MB`}      mono />
            <InfoRow label="Max Connections"   value={`${database.max_connections}`}    mono />
            <InfoRow label="Max Rows / Table"
              value={
                !database.max_rows_per_table || database.max_rows_per_table === -1
                  ? 'Unlimited'
                  : database.max_rows_per_table.toLocaleString()
              }
              mono last
            />

            <div style={{ marginTop: 18 }}>
              <StorageBar used={database.storage_mb} max={database.max_storage_mb} />
            </div>

            <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid rgba(255,255,255,.05)' }}>
              <Link href="/billing" style={{
                fontSize: 10, color: TEAL, fontFamily: F,
                fontWeight: 700, letterSpacing: 1, textDecoration: 'none',
                transition: 'opacity .2s',
              }}
                onMouseEnter={e => e.currentTarget.style.opacity = '.7'}
                onMouseLeave={e => e.currentTarget.style.opacity = '1'}
              >
                Upgrade plan for higher limits →
              </Link>
            </div>
          </div>
        </Panel>

        {/* ── Danger Zone ── */}
        <Panel accent={RED} style={{ borderColor: `${RED}28` }}>
          <div style={{ padding: '18px 22px 22px' }}>
            <div style={{
              fontSize: 9, letterSpacing: 2.5, fontWeight: 700,
              color: `${RED}99`, textTransform: 'uppercase',
              fontFamily: F, marginBottom: 16,
            }}>
              Danger Zone
            </div>

            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              gap: 16, padding: '14px 16px',
              background: `${RED}07`, border: `1px solid ${RED}18`,
              borderRadius: 12,
            }}>
              <div>
                <div style={{
                  fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,.8)',
                  fontFamily: F, marginBottom: 4,
                }}>
                  Delete Database
                </div>
                <div style={{
                  fontSize: 11, color: 'rgba(255,255,255,.3)', fontFamily: F, lineHeight: 1.5,
                }}>
                  Permanently deletes all data. Cannot be undone.
                </div>
              </div>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                style={{
                  padding: '9px 18px', background: `${RED}14`,
                  border: `1px solid ${RED}40`, borderRadius: 9,
                  fontSize: 11, fontWeight: 700, fontFamily: F,
                  letterSpacing: .8, color: RED, cursor: 'pointer',
                  transition: 'all .2s', flexShrink: 0,
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = `${RED}25`;
                  e.currentTarget.style.borderColor = `${RED}70`;
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = `${RED}14`;
                  e.currentTarget.style.borderColor = `${RED}40`;
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </Panel>
      </div>

      {/* ── Delete Confirm Modal ── */}
      {showDeleteConfirm && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 999,
          background: 'rgba(0,0,0,.72)',
          backdropFilter: 'blur(10px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '0 20px',
        }}>
          <div style={{
            width: '100%', maxWidth: 460,
            background: 'rgba(18,14,24,.96)',
            border: `1px solid ${RED}30`,
            borderRadius: 20,
            padding: '28px 28px 24px',
            position: 'relative',
            animation: 'modalIn .3s cubic-bezier(.16,1,.3,1)',
            boxShadow: `0 40px 100px -20px rgba(0,0,0,.8), 0 0 0 1px rgba(255,255,255,.04) inset`,
          }}>
            {/* top accent */}
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, height: 1.5,
              background: `linear-gradient(90deg,transparent,${RED}50,transparent)`,
              borderRadius: '20px 20px 0 0',
            }} />

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 9,
                background: `${RED}14`, border: `1px solid ${RED}30`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                  stroke={RED} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                  <path d="M10 11v6M14 11v6" />
                  <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
                </svg>
              </div>
              <div>
                <h3 style={{
                  fontSize: 14, fontWeight: 700, fontFamily: F, color: '#fff',
                  letterSpacing: .3,
                }}>
                  Delete Database
                </h3>
                <p style={{ fontSize: 10, color: 'rgba(255,255,255,.28)', fontFamily: F, marginTop: 2 }}>
                  This action is irreversible
                </p>
              </div>
            </div>

            <p style={{
              fontSize: 12, color: 'rgba(255,255,255,.45)', fontFamily: F,
              lineHeight: 1.65, marginBottom: 20,
            }}>
              Permanently deletes{' '}
              <span style={{ color: '#fff', fontWeight: 700 }}>{database.db_name}</span>{' '}
              and all its data. All connections will be terminated immediately.
            </p>

            <div style={{ marginBottom: 20 }}>
              <label style={{
                display: 'block', fontSize: 10, fontFamily: F, fontWeight: 700,
                letterSpacing: 1, color: 'rgba(255,255,255,.35)',
                textTransform: 'uppercase', marginBottom: 8,
              }}>
                Type &nbsp;<span style={{ color: RED }}>{database.db_name}</span>&nbsp; to confirm
              </label>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={e => setDeleteConfirmText(e.target.value)}
                onFocus={() => setDeleteInputFocus(true)}
                onBlur={() => setDeleteInputFocus(false)}
                placeholder={database.db_name}
                style={{
                  width: '100%', padding: '10px 14px',
                  background: 'rgba(255,255,255,.04)',
                  border: `1px solid ${deleteInputFocus ? `${RED}50` : 'rgba(255,255,255,.1)'}`,
                  borderRadius: 10, outline: 'none',
                  fontSize: 12, fontFamily: F, color: '#fff',
                  boxShadow: deleteInputFocus ? `0 0 0 3px ${RED}14` : 'none',
                  transition: 'all .2s', boxSizing: 'border-box',
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={handleDelete}
                disabled={deleting || !matchConfirm}
                style={{
                  flex: 1, padding: '11px 0',
                  background: matchConfirm ? RED : `${RED}20`,
                  border: `1px solid ${matchConfirm ? RED : `${RED}30`}`,
                  borderRadius: 10, fontSize: 11, fontWeight: 700,
                  fontFamily: F, letterSpacing: 1,
                  color: matchConfirm ? '#fff' : `${RED}55`,
                  cursor: matchConfirm && !deleting ? 'pointer' : 'not-allowed',
                  transition: 'all .2s',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                }}
              >
                {deleting ? (
                  <>
                    <div style={{
                      width: 12, height: 12,
                      border: '2px solid rgba(255,255,255,.3)',
                      borderTopColor: '#fff', borderRadius: '50%',
                      animation: 'spin .8s linear infinite',
                    }} />
                    DELETING…
                  </>
                ) : 'DELETE DATABASE'}
              </button>
              <button
                onClick={() => { setShowDeleteConfirm(false); setDeleteConfirmText(''); }}
                style={{
                  flex: 1, padding: '11px 0',
                  background: 'rgba(255,255,255,.04)',
                  border: '1px solid rgba(255,255,255,.1)',
                  borderRadius: 10, fontSize: 11, fontWeight: 700,
                  fontFamily: F, letterSpacing: 1,
                  color: 'rgba(255,255,255,.45)', cursor: 'pointer',
                  transition: 'all .2s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,.07)';
                  e.currentTarget.style.color = '#fff';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,.04)';
                  e.currentTarget.style.color = 'rgba(255,255,255,.45)';
                }}
              >
                CANCEL
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
