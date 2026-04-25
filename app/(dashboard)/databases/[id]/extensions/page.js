'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { extensionsApi } from '@lib/api';
import { useDatabaseStore } from '@/store';
import { useAuth } from '@/contexts/AuthContext';

const LIME   = '#C8FF00';
const TEAL   = '#00FFD1';
const VIOLET = '#A78BFA';
const ORANGE = '#F97316';
const RED    = '#EF4444';
const F      = "'IBM Plex Mono', monospace";
const S      = "'Instrument Serif', Georgia, serif";

const CATEGORY_COLOR = {
  search:    TEAL,
  uuid:      LIME,
  geo:       ORANGE,
  text:      VIOLET,
  stats:     '#F472B6',
  indexing:  '#38BDF8',
  math:      '#FB923C',
  ai:        LIME,
  default:   'rgba(255,255,255,.3)',
};
const catColor = (cat) => CATEGORY_COLOR[cat] || CATEGORY_COLOR.default;

function Panel({ children, accent = LIME, style: sx = {} }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,.04)',
      border: '1px solid rgba(255,255,255,.08)',
      borderRadius: 16, overflow: 'hidden', position: 'relative',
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

function ExtCard({ ext, onEnable, onDisable, loading }) {
  const [hover, setHover] = useState(false);
  const busy = loading === ext.name;
  const cc = catColor(ext.category);

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: hover ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.025)',
        border: `1px solid ${hover ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.07)'}`,
        borderRadius: 12, padding: '16px 18px',
        transition: 'all .2s cubic-bezier(.16,1,.3,1)',
        display: 'flex', alignItems: 'flex-start', gap: 14,
      }}
    >
      {/* Category dot */}
      <div style={{
        width: 36, height: 36, borderRadius: 10, flexShrink: 0,
        background: `${cc}12`, border: `1px solid ${cc}28`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginTop: 1,
      }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: cc, boxShadow: `0 0 8px ${cc}` }} />
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#fff', fontFamily: F, letterSpacing: .2 }}>
            {ext.name}
          </span>
          {ext.server_version && (
            <span style={{
              fontSize: 8, color: 'rgba(255,255,255,.2)', fontFamily: F,
              background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.08)',
              borderRadius: 4, padding: '1px 6px', letterSpacing: .8,
            }}>
              v{ext.server_version}
            </span>
          )}
          <span style={{
            fontSize: 7.5, color: cc, fontFamily: F, fontWeight: 700,
            background: `${cc}12`, border: `1px solid ${cc}22`,
            borderRadius: 4, padding: '1px 6px', letterSpacing: 1, textTransform: 'uppercase',
          }}>
            {ext.category || 'general'}
          </span>
          {ext.enabled && (
            <span style={{
              fontSize: 7.5, color: LIME, fontFamily: F, fontWeight: 700,
              background: `${LIME}12`, border: `1px solid ${LIME}28`,
              borderRadius: 4, padding: '1px 6px', letterSpacing: 1,
            }}>
              ENABLED
            </span>
          )}
        </div>
        <p style={{
          fontSize: 10.5, color: 'rgba(255,255,255,.3)', fontFamily: F,
          lineHeight: 1.6, margin: 0,
        }}>
          {ext.description}
        </p>
      </div>

      {/* Toggle button */}
      <div style={{ flexShrink: 0 }}>
        {ext.enabled ? (
          <button
            onClick={() => onDisable(ext.name)}
            disabled={busy}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.22)',
              borderRadius: 8, padding: '7px 13px',
              fontSize: 9.5, fontWeight: 700, letterSpacing: .8,
              fontFamily: F, color: RED, cursor: busy ? 'not-allowed' : 'pointer',
              transition: 'all .2s', opacity: busy ? .5 : 1,
            }}
            onMouseEnter={e => !busy && (e.currentTarget.style.background = 'rgba(239,68,68,.16)')}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,.08)'}
          >
            {busy ? <Spinner color={RED} /> : (
              <svg width="9" height="9" viewBox="0 0 24 24" fill="none"
                stroke={RED} strokeWidth={2.5} strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            )}
            Disable
          </button>
        ) : (
          <button
            onClick={() => onEnable(ext.name)}
            disabled={busy}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              background: `${LIME}10`, border: `1px solid ${LIME}28`,
              borderRadius: 8, padding: '7px 13px',
              fontSize: 9.5, fontWeight: 700, letterSpacing: .8,
              fontFamily: F, color: LIME, cursor: busy ? 'not-allowed' : 'pointer',
              transition: 'all .2s', opacity: busy ? .5 : 1,
            }}
            onMouseEnter={e => !busy && (e.currentTarget.style.background = `${LIME}1C`)}
            onMouseLeave={e => e.currentTarget.style.background = `${LIME}10`}
          >
            {busy ? <Spinner color={LIME} /> : (
              <svg width="9" height="9" viewBox="0 0 24 24" fill="none"
                stroke={LIME} strokeWidth={2.5} strokeLinecap="round">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
            )}
            Enable
          </button>
        )}
      </div>
    </div>
  );
}

const TIER_COLOR = { free: 'rgba(255,255,255,.3)', hobby: LIME, pro: VIOLET };
const TIER_LABEL = { free: 'Free', hobby: 'Hobby', pro: 'Pro' };

function LockedCard({ ext }) {
  const [hover, setHover] = useState(false);
  const cc = catColor(ext.category);
  const tierColor = TIER_COLOR[ext.required_tier] || ORANGE;
  const tierLabel = TIER_LABEL[ext.required_tier] || ext.required_tier;

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: hover ? 'rgba(255,255,255,.03)' : 'rgba(255,255,255,.015)',
        border: `1px solid ${hover ? 'rgba(255,255,255,.09)' : 'rgba(255,255,255,.05)'}`,
        borderRadius: 12, padding: '16px 18px',
        transition: 'all .2s', position: 'relative', overflow: 'hidden',
        display: 'flex', alignItems: 'flex-start', gap: 14,
      }}
    >
      {/* Subtle lock overlay tint */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'rgba(0,0,0,.18)',
        pointerEvents: 'none',
      }} />

      {/* Category dot — dimmed */}
      <div style={{
        width: 36, height: 36, borderRadius: 10, flexShrink: 0,
        background: `${cc}08`, border: `1px solid ${cc}18`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginTop: 1, position: 'relative',
      }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: `${cc}55` }} />
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,.4)', fontFamily: F, letterSpacing: .2 }}>
            {ext.name}
          </span>
          {ext.server_version && (
            <span style={{
              fontSize: 8, color: 'rgba(255,255,255,.15)', fontFamily: F,
              background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.06)',
              borderRadius: 4, padding: '1px 6px', letterSpacing: .8,
            }}>
              v{ext.server_version}
            </span>
          )}
          <span style={{
            fontSize: 7.5, color: `${cc}77`, fontFamily: F, fontWeight: 700,
            background: `${cc}0A`, border: `1px solid ${cc}16`,
            borderRadius: 4, padding: '1px 6px', letterSpacing: 1, textTransform: 'uppercase',
          }}>
            {ext.category || 'general'}
          </span>
          {/* Required plan badge */}
          <span style={{
            fontSize: 7.5, color: tierColor, fontFamily: F, fontWeight: 700,
            background: `${tierColor}18`, border: `1px solid ${tierColor}35`,
            borderRadius: 4, padding: '1px 8px', letterSpacing: 1, textTransform: 'uppercase',
            display: 'inline-flex', alignItems: 'center', gap: 4,
          }}>
            <svg width="7" height="7" viewBox="0 0 24 24" fill="none"
              stroke={tierColor} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2"/>
              <path d="M7 11V7a5 5 0 0110 0v4"/>
            </svg>
            {tierLabel} plan
          </span>
        </div>
        <p style={{
          fontSize: 10.5, color: 'rgba(255,255,255,.2)', fontFamily: F,
          lineHeight: 1.6, margin: 0,
        }}>
          {ext.description}
        </p>
      </div>

      {/* Upgrade CTA */}
      <div style={{ flexShrink: 0, position: 'relative' }}>
        <Link href="/billing" style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          background: `${tierColor}12`, border: `1px solid ${tierColor}30`,
          borderRadius: 8, padding: '7px 13px',
          fontSize: 9.5, fontWeight: 700, letterSpacing: .8,
          fontFamily: F, color: tierColor, textDecoration: 'none',
          transition: 'all .2s',
          whiteSpace: 'nowrap',
        }}
          onMouseEnter={e => { e.currentTarget.style.background = `${tierColor}22`; e.currentTarget.style.borderColor = `${tierColor}55`; }}
          onMouseLeave={e => { e.currentTarget.style.background = `${tierColor}12`; e.currentTarget.style.borderColor = `${tierColor}30`; }}
        >
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none"
            stroke={tierColor} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
            <polyline points="18 15 12 9 6 15"/>
          </svg>
          Upgrade
        </Link>
      </div>
    </div>
  );
}

function Spinner({ color = LIME }) {
  return (
    <div style={{
      width: 10, height: 10, borderRadius: '50%',
      border: `1.5px solid ${color}33`,
      borderTop: `1.5px solid ${color}`,
      animation: 'spin .7s linear infinite',
    }} />
  );
}

function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);

  const color = type === 'success' ? LIME : RED;
  return (
    <div style={{
      position: 'fixed', bottom: 28, right: 28, zIndex: 9999,
      background: '#0e0e0e', border: `1px solid ${color}30`,
      borderRadius: 12, padding: '12px 18px',
      display: 'flex', alignItems: 'center', gap: 10,
      boxShadow: `0 8px 32px rgba(0,0,0,.6), 0 0 0 1px ${color}12`,
      animation: 'fadeUp .3s ease both',
      fontFamily: F, fontSize: 11, color: 'rgba(255,255,255,.7)',
      maxWidth: 320,
    }}>
      <div style={{ width: 7, height: 7, borderRadius: '50%', background: color, flexShrink: 0, boxShadow: `0 0 8px ${color}` }} />
      {message}
    </div>
  );
}

export default function ExtensionsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { loading: authLoading } = useAuth();
  const { fetchDatabase, currentDatabase } = useDatabaseStore();

  const [data, setData] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [toast, setToast] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setTimeout(() => setMounted(true), 80); }, []);

  useEffect(() => {
    if (!authLoading && id) loadAll();
  }, [authLoading, id]);

  const loadAll = async () => {
    try {
      await Promise.all([
        currentDatabase ? Promise.resolve() : fetchDatabase(id),
        loadExtensions(),
      ]);
    } catch (e) {
      console.error(e);
    } finally {
      setPageLoading(false);
    }
  };

  const loadExtensions = async () => {
    const result = await extensionsApi.list(id);
    setData(result);
  };

  const handleEnable = async (name) => {
    setActionLoading(name);
    try {
      await extensionsApi.enable(id, name);
      await loadExtensions();
      setToast({ message: `${name} enabled successfully`, type: 'success' });
    } catch (e) {
      setToast({ message: e.detail || `Failed to enable ${name}`, type: 'error' });
    } finally {
      setActionLoading(null);
    }
  };

  const handleDisable = async (name) => {
    setActionLoading(name);
    try {
      await extensionsApi.disable(id, name);
      await loadExtensions();
      setToast({ message: `${name} disabled`, type: 'success' });
    } catch (e) {
      setToast({ message: e.detail || `Failed to disable ${name}`, type: 'error' });
    } finally {
      setActionLoading(null);
    }
  };

  if (pageLoading) return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Instrument+Serif:ital@0;1&display=swap');
        @keyframes spin { to{ transform:rotate(360deg); } }
      `}</style>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '60vh', flexDirection: 'column', gap: 14, fontFamily: F,
      }}>
        <div style={{
          width: 30, height: 30, borderRadius: '50%',
          border: `2px solid rgba(255,255,255,.07)`,
          borderTop: `2px solid ${VIOLET}`,
          animation: 'spin .8s linear infinite',
        }} />
        <span style={{ fontSize: 10, color: 'rgba(255,255,255,.2)', letterSpacing: 2 }}>
          LOADING EXTENSIONS
        </span>
      </div>
    </>
  );

  const db = currentDatabase;
  const available = data?.available || [];
  const locked = data?.locked || [];
  const summary = data?.summary || {};

  const availableNotEnabled = available.filter(e => !e.enabled);
  const enabledFromAvailable = available.filter(e => e.enabled);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Instrument+Serif:ital@0;1&display=swap');
        *, *::before, *::after { box-sizing:border-box; }
        @keyframes spin    { to{ transform:rotate(360deg); } }
        @keyframes fadeUp  { from{ opacity:0; transform:translateY(10px); } to{ opacity:1; transform:none; } }
        @keyframes ping    { 75%,100%{ transform:scale(2.2); opacity:0; } }
        ::selection { background:rgba(167,139,250,.18); }
        ::-webkit-scrollbar { width:2px; }
        ::-webkit-scrollbar-thumb { background:${VIOLET}40; border-radius:2px; }
      `}</style>

      <div style={{
        fontFamily: F, color: '#fff',
        padding: '28px 28px 80px',
        opacity: mounted ? 1 : 0,
        transition: 'opacity .4s ease',
      }}>

        {/* BREADCRUMB */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 28 }}>
          <Link href="/databases" style={{
            fontSize: 9.5, color: 'rgba(255,255,255,.22)', textDecoration: 'none',
            fontFamily: F, letterSpacing: 1.8, textTransform: 'uppercase', fontWeight: 600,
            transition: 'color .2s',
          }}
            onMouseEnter={e => e.currentTarget.style.color = VIOLET}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,.22)'}
          >
            Databases
          </Link>
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none"
            stroke="rgba(255,255,255,.14)" strokeWidth={2.5} strokeLinecap="round">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
          <Link href={`/databases/${id}`} style={{
            fontSize: 9.5, color: 'rgba(255,255,255,.22)', textDecoration: 'none',
            fontFamily: F, letterSpacing: 1.8, textTransform: 'uppercase', fontWeight: 600,
            transition: 'color .2s',
          }}
            onMouseEnter={e => e.currentTarget.style.color = VIOLET}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,.22)'}
          >
            {db?.db_name || id}
          </Link>
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none"
            stroke="rgba(255,255,255,.14)" strokeWidth={2.5} strokeLinecap="round">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
          <span style={{
            fontSize: 9.5, color: VIOLET, letterSpacing: 1.8,
            textTransform: 'uppercase', fontWeight: 700,
          }}>
            Extensions
          </span>
        </div>

        {/* HEADER */}
        <div style={{
          display: 'flex', alignItems: 'flex-start',
          justifyContent: 'space-between', gap: 20,
          marginBottom: 28, flexWrap: 'wrap',
          animation: 'fadeUp .5s ease both',
        }}>
          <div>
            <h1 style={{
              fontFamily: S, fontSize: 'clamp(26px,4vw,38px)', fontWeight: 400,
              letterSpacing: '-.025em', lineHeight: 1.05, color: '#fff', margin: '0 0 8px',
            }}>
              PostgreSQL Extensions
            </h1>
            <p style={{
              fontSize: 11, color: 'rgba(255,255,255,.2)', fontFamily: F,
              lineHeight: 1.7, margin: 0, maxWidth: 480,
            }}>
              Enable powerful extensions like pgvector for AI, PostGIS for geo, and more. Availability depends on your plan.
            </p>
          </div>

          {/* Summary pills */}
          {data && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {[
                { label: 'Available', value: summary.total_available, color: LIME },
                { label: 'Enabled',   value: summary.total_enabled,   color: TEAL },
                { label: 'Locked',    value: summary.total_locked,     color: ORANGE },
              ].map(({ label, value, color }) => (
                <div key={label} style={{
                  background: 'rgba(255,255,255,.04)',
                  border: '1px solid rgba(255,255,255,.07)',
                  borderRadius: 10, padding: '8px 14px', textAlign: 'center',
                }}>
                  <div style={{ fontSize: 18, fontFamily: S, color: '#fff', lineHeight: 1 }}>{value}</div>
                  <div style={{ fontSize: 8.5, color, fontFamily: F, letterSpacing: 1.2, marginTop: 3, textTransform: 'uppercase' }}>{label}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {!data ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'rgba(255,255,255,.2)', fontFamily: F, fontSize: 12 }}>
            Failed to load extensions. Make sure your database is active.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* ENABLED SECTION */}
            {enabledFromAvailable.length > 0 && (
              <Panel accent={LIME} style={{ animation: 'fadeUp .4s ease .05s both' }}>
                <div style={{
                  padding: '14px 22px', borderBottom: '1px solid rgba(255,255,255,.05)',
                  display: 'flex', alignItems: 'center', gap: 10,
                }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: LIME, boxShadow: `0 0 8px ${LIME}`, display: 'block' }} />
                  <span style={{ fontFamily: S, fontSize: 18, color: '#fff' }}>
                    Enabled ({enabledFromAvailable.length})
                  </span>
                </div>
                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {enabledFromAvailable.map(ext => (
                    <ExtCard
                      key={ext.name}
                      ext={ext}
                      onEnable={handleEnable}
                      onDisable={handleDisable}
                      loading={actionLoading}
                    />
                  ))}
                </div>
              </Panel>
            )}

            {/* AVAILABLE SECTION */}
            {availableNotEnabled.length > 0 && (
              <Panel accent={VIOLET} style={{ animation: 'fadeUp .4s ease .1s both' }}>
                <div style={{
                  padding: '14px 22px', borderBottom: '1px solid rgba(255,255,255,.05)',
                  display: 'flex', alignItems: 'center', gap: 10,
                }}>
                  <span style={{
                    fontFamily: S, fontSize: 18, color: '#fff',
                  }}>
                    Available on Your Plan ({availableNotEnabled.length})
                  </span>
                </div>
                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {availableNotEnabled.map(ext => (
                    <ExtCard
                      key={ext.name}
                      ext={ext}
                      onEnable={handleEnable}
                      onDisable={handleDisable}
                      loading={actionLoading}
                    />
                  ))}
                </div>
              </Panel>
            )}

            {/* LOCKED — grouped by required tier */}
            {locked.length > 0 && (() => {
              const byTier = locked.reduce((acc, ext) => {
                (acc[ext.required_tier] = acc[ext.required_tier] || []).push(ext);
                return acc;
              }, {});
              const tierOrder = ['hobby', 'pro'];
              return tierOrder.filter(t => byTier[t]).map((tier, i) => (
                <Panel key={tier} accent={TIER_COLOR[tier]} style={{ animation: `fadeUp .4s ease ${.15 + i * .05}s both` }}>
                  <div style={{
                    padding: '14px 22px', borderBottom: '1px solid rgba(255,255,255,.05)',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                        stroke={TIER_COLOR[tier]} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="11" width="18" height="11" rx="2"/>
                        <path d="M7 11V7a5 5 0 0110 0v4"/>
                      </svg>
                      <span style={{ fontFamily: S, fontSize: 18, color: 'rgba(255,255,255,.5)' }}>
                        Requires {TIER_LABEL[tier]} ({byTier[tier].length})
                      </span>
                    </div>
                    <Link href="/billing" style={{
                      display: 'inline-flex', alignItems: 'center', gap: 5,
                      fontSize: 9.5, color: TIER_COLOR[tier], fontFamily: F, fontWeight: 700,
                      textDecoration: 'none', letterSpacing: .8, transition: 'color .2s',
                      background: `${TIER_COLOR[tier]}12`, border: `1px solid ${TIER_COLOR[tier]}30`,
                      borderRadius: 8, padding: '6px 12px',
                    }}
                      onMouseEnter={e => e.currentTarget.style.background = `${TIER_COLOR[tier]}22`}
                      onMouseLeave={e => e.currentTarget.style.background = `${TIER_COLOR[tier]}12`}
                    >
                      Upgrade to {TIER_LABEL[tier]} →
                    </Link>
                  </div>
                  <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {byTier[tier].map(ext => (
                      <LockedCard key={ext.name} ext={ext} />
                    ))}
                  </div>
                </Panel>
              ));
            })()}

            {/* EMPTY STATE */}
            {available.length === 0 && locked.length === 0 && (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <div style={{ fontFamily: S, fontSize: 20, color: 'rgba(255,255,255,.2)', marginBottom: 8 }}>
                  No extensions found
                </div>
                <p style={{ fontSize: 11, color: 'rgba(255,255,255,.12)', fontFamily: F, lineHeight: 1.7 }}>
                  Make sure your database is active and the server has extensions installed.
                </p>
              </div>
            )}


          </div>
        )}
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </>
  );
}
