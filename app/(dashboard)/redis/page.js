'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { redisApi } from '@/lib/api';
import { useBillingStore } from '@/store';

/* ── design tokens ── */
const RED    = '#FF4D4D';
const LIME   = '#C8FF00';
const TEAL   = '#00FFD1';
const VIOLET = '#A78BFA';
const ORANGE = '#F97316';
const DIM    = 'rgba(255,255,255,.28)';
const F      = "'IBM Plex Mono', monospace";
const S      = "'Instrument Serif', Georgia, serif";

const TIER_COLOR = { free: DIM, hobby: LIME, pro: TEAL };
const TIER_LABEL = { free: 'Free', hobby: 'Hobby', pro: 'Pro' };

/* ── helpers ── */
function fmtMb(mb) {
  if (mb == null) return '∞';
  return mb >= 1024 ? `${(mb / 1024).toFixed(mb % 1024 === 0 ? 0 : 1)} GB` : `${mb} MB`;
}

function Spinner({ color = RED, size = 14 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      border: `2px solid ${color}22`, borderTop: `2px solid ${color}`,
      animation: 'spin .7s linear infinite', flexShrink: 0,
    }} />
  );
}

function Bar({ pct, color = RED }) {
  const c = pct > 90 ? RED : pct > 70 ? ORANGE : color;
  return (
    <div style={{ height: 3, borderRadius: 2, background: 'rgba(255,255,255,.06)', overflow: 'hidden' }}>
      <div style={{ width: `${Math.min(pct, 100)}%`, height: '100%', background: c,
        borderRadius: 2, transition: 'width .4s', boxShadow: `0 0 6px ${c}55` }} />
    </div>
  );
}

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); })}
      style={{
        background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.1)',
        borderRadius: 5, color: copied ? LIME : DIM, fontSize: 9, padding: '3px 7px',
        cursor: 'pointer', fontFamily: F, letterSpacing: .5, transition: 'all .15s', flexShrink: 0,
      }}>
      {copied ? 'COPIED' : 'COPY'}
    </button>
  );
}

/* ── status badge ── */
function StatusBadge({ status }) {
  const map = {
    active:       { color: LIME,   label: 'ACTIVE' },
    paused:       { color: VIOLET, label: 'PAUSED' },
    provisioning: { color: TEAL,   label: 'PROVISIONING' },
    readonly:     { color: ORANGE, label: 'READONLY' },
    failed:       { color: RED,    label: 'FAILED' },
  };
  const { color, label } = map[status] || { color: DIM, label: (status || '').toUpperCase() };
  return (
    <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: 1.5, color,
      display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: color,
        boxShadow: `0 0 5px ${color}`, display: 'inline-block' }} />
      {label}
    </span>
  );
}

/* ── upgrade notice banner ── */
function UpgradeBanner({ tier, reason }) {
  return (
    <div style={{
      background: 'rgba(167,139,250,.06)', border: '1px solid rgba(167,139,250,.2)',
      borderRadius: 12, padding: '14px 18px', marginBottom: 24,
      display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16,
    }}>
      <div>
        <div style={{ fontSize: 12, color: VIOLET, fontWeight: 700, fontFamily: F, marginBottom: 3 }}>
          {tier === 'free' ? 'Free plan: 1 Redis instance' : `${TIER_LABEL[tier]} plan limit reached`}
        </div>
        <div style={{ fontSize: 11, color: DIM, fontFamily: F }}>{reason}</div>
      </div>
      <Link href="/billing" style={{
        padding: '8px 16px', background: LIME, borderRadius: 8, flexShrink: 0,
        color: '#080808', fontSize: 10, fontWeight: 700, fontFamily: F,
        textDecoration: 'none', letterSpacing: .5,
      }}>
        Upgrade →
      </Link>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   CONNECTION DRAWER  (slides up from bottom)
══════════════════════════════════════════════════════════ */
function ConnectionDrawer({ instance, onClose }) {
  const [conn, setConn] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fw, setFw] = useState('ioredis');

  useEffect(() => {
    redisApi.getConnection(instance.id)
      .then(setConn).catch(console.error).finally(() => setLoading(false));
  }, [instance.id]);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 80, display: 'flex',
      alignItems: 'flex-end', justifyContent: 'center',
      background: 'rgba(0,0,0,.65)', backdropFilter: 'blur(6px)',
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        width: '100%', maxWidth: 700,
        background: '#0c0c0c', border: '1px solid rgba(255,255,255,.09)',
        borderBottom: 'none', borderRadius: '20px 20px 0 0',
        padding: '28px 28px 32px', maxHeight: '82vh', overflowY: 'auto',
        animation: 'slideUp .25s cubic-bezier(.16,1,.3,1)',
      }}>
        {/* header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
          <div>
            <div style={{ fontFamily: S, fontSize: 21, color: '#fff', fontStyle: 'italic' }}>
              Connect to <span style={{ color: RED }}>{instance.instance_name}</span>
            </div>
            <div style={{ fontSize: 10, color: DIM, fontFamily: F, marginTop: 3 }}>
              All keys must be prefixed with <code style={{ color: RED }}>{instance.instance_name}:</code>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: DIM, cursor: 'pointer', fontSize: 20, lineHeight: 1 }}>✕</button>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><Spinner size={22} /></div>
        ) : conn ? (
          <>
            {/* Connection URL */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 9, color: DIM, letterSpacing: 2, textTransform: 'uppercase', fontFamily: F, marginBottom: 6 }}>Connection URL</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8,
                background: 'rgba(255,77,77,.05)', border: '1px solid rgba(255,77,77,.18)',
                borderRadius: 10, padding: '11px 14px' }}>
                <code style={{ flex: 1, fontSize: 11, color: RED, fontFamily: F, wordBreak: 'break-all', lineHeight: 1.5 }}>{conn.url}</code>
                <CopyBtn text={conn.url} />
              </div>
            </div>

            {/* Credential grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginBottom: 20 }}>
              {[
                ['Host', conn.host],
                ['Port', String(conn.port)],
                ['Username', conn.username],
                ['Memory', fmtMb(conn.max_memory_mb)],
              ].map(([label, val]) => (
                <div key={label} style={{ background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.07)',
                  borderRadius: 9, padding: '10px 13px' }}>
                  <div style={{ fontSize: 8, color: DIM, letterSpacing: 2, textTransform: 'uppercase', fontFamily: F, marginBottom: 4 }}>{label}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <div style={{ fontSize: 11, color: '#fff', fontFamily: F, wordBreak: 'break-all', flex: 1 }}>{val}</div>
                    {(label === 'Username' || label === 'Host') && <CopyBtn text={val} />}
                  </div>
                </div>
              ))}
            </div>

            {/* Key prefix note */}
            <div style={{
              background: 'rgba(0,255,209,.04)', border: '1px solid rgba(0,255,209,.12)',
              borderRadius: 9, padding: '10px 14px', marginBottom: 20,
              fontSize: 11, color: 'rgba(0,255,209,.7)', fontFamily: F, lineHeight: 1.6,
            }}>
              ⚠ Your ACL user can only access keys starting with{' '}
              <code style={{ background: 'rgba(0,255,209,.1)', padding: '1px 5px', borderRadius: 4 }}>
                {conn.key_prefix}
              </code>
              . Commands on other keys will be denied.
            </div>

            {/* Framework pills */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
              {conn.frameworks && Object.entries(conn.frameworks).map(([key, meta]) => (
                <button key={key} onClick={() => setFw(key)} style={{
                  background: fw === key ? 'rgba(255,77,77,.12)' : 'rgba(255,255,255,.04)',
                  border: `1px solid ${fw === key ? 'rgba(255,77,77,.4)' : 'rgba(255,255,255,.08)'}`,
                  borderRadius: 7, padding: '5px 12px', fontSize: 10, fontFamily: F,
                  color: fw === key ? RED : DIM, cursor: 'pointer', transition: 'all .15s',
                }}>
                  {meta.label}
                </button>
              ))}
            </div>

            {/* Snippet */}
            {conn.frameworks?.[fw] && (
              <div style={{ position: 'relative' }}>
                <pre style={{
                  background: 'rgba(0,0,0,.5)', border: '1px solid rgba(255,255,255,.07)',
                  borderRadius: 11, padding: '16px 16px 16px 16px', margin: 0, overflowX: 'auto',
                  fontSize: 11, fontFamily: F, color: 'rgba(255,255,255,.72)', lineHeight: 1.75,
                  whiteSpace: 'pre',
                }}>
                  {conn.frameworks[fw].snippet}
                </pre>
                <div style={{ position: 'absolute', top: 10, right: 10 }}>
                  <CopyBtn text={conn.frameworks[fw].snippet} />
                </div>
              </div>
            )}
          </>
        ) : (
          <div style={{ color: RED, fontFamily: F, fontSize: 12, padding: '20px 0' }}>Failed to load connection info.</div>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   REGEN PASSWORD RESULT MODAL
══════════════════════════════════════════════════════════ */
function RegenResultModal({ result, onClose }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 90, display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      background: 'rgba(0,0,0,.8)', backdropFilter: 'blur(8px)',
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: '#0e0e0e', border: '1px solid rgba(255,77,77,.2)',
        borderRadius: 18, padding: 28, width: 460, position: 'relative',
        animation: 'fadeUp .2s ease',
      }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2,
          background: `linear-gradient(90deg,transparent,${RED}55,transparent)`,
          borderRadius: '18px 18px 0 0' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <div style={{
            width: 38, height: 38, borderRadius: '50%',
            background: 'rgba(255,77,77,.12)', border: '1px solid rgba(255,77,77,.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={RED} strokeWidth={2} strokeLinecap="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>
          <div>
            <div style={{ fontFamily: S, fontSize: 18, color: '#fff', fontStyle: 'italic' }}>New password generated</div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,.3)', fontFamily: F, marginTop: 2 }}>
              Copy it now — it won't be shown again
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 9, color: DIM, letterSpacing: 2, textTransform: 'uppercase', fontFamily: F, marginBottom: 6 }}>New Connection URL</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8,
            background: 'rgba(255,77,77,.05)', border: '1px solid rgba(255,77,77,.15)',
            borderRadius: 9, padding: '10px 14px' }}>
            <code style={{ flex: 1, fontSize: 10, color: RED, fontFamily: F, wordBreak: 'break-all', lineHeight: 1.6 }}>{result.url}</code>
            <CopyBtn text={result.url} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 18 }}>
          {[['Username', result.username], ['Password', result.password]].map(([label, val]) => (
            <div key={label} style={{ background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.07)', borderRadius: 9, padding: '10px 13px' }}>
              <div style={{ fontSize: 8, color: DIM, letterSpacing: 2, textTransform: 'uppercase', fontFamily: F, marginBottom: 4 }}>{label}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <code style={{ fontSize: 11, color: '#fff', fontFamily: F, wordBreak: 'break-all', flex: 1 }}>{val}</code>
                <CopyBtn text={val} />
              </div>
            </div>
          ))}
        </div>

        <div style={{
          background: 'rgba(249,115,22,.06)', border: '1px solid rgba(249,115,22,.18)',
          borderRadius: 9, padding: '10px 14px', marginBottom: 20,
          fontSize: 11, color: 'rgba(249,115,22,.85)', fontFamily: F, lineHeight: 1.6,
        }}>
          ⚠ All existing connections were terminated. Update your app's connection string immediately.
        </div>

        <button onClick={onClose} style={{
          width: '100%', padding: '11px 0', background: RED, border: 'none',
          borderRadius: 9, color: '#fff', fontSize: 12, fontFamily: F, fontWeight: 700, cursor: 'pointer',
        }}>
          Done — I've copied it
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   INSTANCE CARD
══════════════════════════════════════════════════════════ */
function InstanceCard({ inst, onConnect, onDelete, onRegenResult, onResume, onManage }) {
  const memPct = inst.max_memory_mb > 0 ? (inst.used_memory_mb / inst.max_memory_mb) * 100 : 0;
  const connPct = inst.max_connections > 0 ? (inst.current_connections / inst.max_connections) * 100 : 0;
  const [deleting, setDeleting] = useState(false);
  const [regening, setRegening] = useState(false);
  const [resuming, setResuming] = useState(false);
  const isPaused = inst.status === 'paused';
  const isFailed = inst.status === 'failed';

  const handleDelete = async () => {
    if (!confirm(`Delete ${inst.instance_name}? All keys will be lost.`)) return;
    setDeleting(true);
    try { await onDelete(inst.id); } catch { setDeleting(false); }
  };

  const handleRegen = async () => {
    if (!confirm('Regenerate the password? All existing connections will be killed immediately.')) return;
    setRegening(true);
    try {
      const result = await redisApi.regenPassword(inst.id);
      onRegenResult(result);
    } catch (e) {
      alert(e.detail || e.message || 'Failed to regenerate password.');
    } finally { setRegening(false); }
  };

  const handleResume = async () => {
    setResuming(true);
    try { await onResume(inst.id); }
    catch (e) { alert(e.detail || e.message || 'Failed to resume instance.'); }
    finally { setResuming(false); }
  };

  return (
    <div style={{
      background: isPaused ? 'rgba(167,139,250,.03)' : 'rgba(255,255,255,.02)',
      border: `1px solid ${isPaused ? 'rgba(167,139,250,.15)' : isFailed ? 'rgba(255,77,77,.2)' : 'rgba(255,255,255,.07)'}`,
      borderRadius: 16, padding: 20, position: 'relative', overflow: 'hidden',
      transition: 'border-color .2s', opacity: isPaused ? 0.85 : 1,
    }}
      onMouseEnter={e => { if (!isPaused) e.currentTarget.style.borderColor = 'rgba(255,77,77,.2)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = isPaused ? 'rgba(167,139,250,.15)' : isFailed ? 'rgba(255,77,77,.2)' : 'rgba(255,255,255,.07)'; }}
    >
      {/* top accent */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1,
        background: `linear-gradient(90deg,transparent,${isPaused ? VIOLET : RED}35,transparent)` }} />

      {/* header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', fontFamily: F, marginBottom: 5,
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {inst.instance_name}
          </div>
          <StatusBadge status={inst.status} />
        </div>
        <span style={{ fontSize: 8, letterSpacing: 2, color: TIER_COLOR[inst.tier] || DIM,
          fontFamily: F, textTransform: 'uppercase', fontWeight: 700, paddingTop: 2, flexShrink: 0, marginLeft: 8 }}>
          {TIER_LABEL[inst.tier] || inst.tier}
        </span>
      </div>

      {/* Paused notice */}
      {isPaused && (
        <div style={{
          background: 'rgba(167,139,250,.08)', border: '1px solid rgba(167,139,250,.2)',
          borderRadius: 8, padding: '8px 12px', marginBottom: 14,
          fontSize: 10, color: VIOLET, fontFamily: F, lineHeight: 1.5,
        }}>
          Instance is paused — connections are rejected. Resume to re-enable.
        </div>
      )}

      {/* Memory bar */}
      <div style={{ marginBottom: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
          <span style={{ fontSize: 9, color: DIM, fontFamily: F, letterSpacing: 1 }}>MEMORY</span>
          <span style={{ fontSize: 9, fontFamily: F, color: memPct > 90 ? RED : memPct > 70 ? ORANGE : DIM }}>
            {fmtMb(inst.used_memory_mb)} / {fmtMb(inst.max_memory_mb)}
          </span>
        </div>
        <Bar pct={memPct} color={TEAL} />
      </div>

      {/* Connections bar */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
          <span style={{ fontSize: 9, color: DIM, fontFamily: F, letterSpacing: 1 }}>CONNECTIONS</span>
          <span style={{ fontSize: 9, fontFamily: F, color: connPct > 80 ? ORANGE : DIM }}>
            {inst.current_connections} / {inst.max_connections}
          </span>
        </div>
        <Bar pct={connPct} color={LIME} />
      </div>

      {/* Info row */}
      <div style={{ display: 'flex', gap: 14, marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 8, color: DIM, fontFamily: F, letterSpacing: 1, marginBottom: 2 }}>PERSISTENCE</div>
          <div style={{ fontSize: 11, fontFamily: F, color: inst.persistence_enabled ? LIME : DIM }}>
            {inst.persistence_enabled ? (inst.tier === 'pro' ? 'RDB+AOF' : 'RDB') : 'None'}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 8, color: DIM, fontFamily: F, letterSpacing: 1, marginBottom: 2 }}>ENDPOINT</div>
          <div style={{ fontSize: 10, fontFamily: F, color: '#fff' }}>
            {inst.host}:{inst.port}
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: 8 }}>
        {isPaused ? (
          /* Paused: resume is the primary action */
          <button onClick={handleResume} disabled={resuming} style={{
            flex: 1, padding: '8px 0', background: 'rgba(167,139,250,.12)',
            border: '1px solid rgba(167,139,250,.3)', borderRadius: 8,
            color: VIOLET, fontSize: 10, fontFamily: F, fontWeight: 700,
            cursor: resuming ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          }}>
            {resuming ? <><Spinner color={VIOLET} size={10} /> Resuming…</> : '▶ Resume'}
          </button>
        ) : (
          /* Active: connect is primary */
          <button onClick={() => onConnect(inst)} style={{
            flex: 1, padding: '8px 0', background: 'rgba(255,77,77,.1)',
            border: '1px solid rgba(255,77,77,.25)', borderRadius: 8,
            color: RED, fontSize: 10, fontFamily: F, fontWeight: 700,
            cursor: 'pointer', transition: 'all .15s',
          }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,77,77,.18)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,77,77,.1)'}>
            Connect
          </button>
        )}

        {/* Regen password — only for active instances */}
        {!isPaused && (
          <button onClick={handleRegen} disabled={regening} title="Regenerate password" style={{
            padding: '8px 11px', background: 'rgba(255,255,255,.03)',
            border: '1px solid rgba(255,255,255,.08)', borderRadius: 8,
            color: 'rgba(255,255,255,.3)', cursor: regening ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .15s',
          }}
            onMouseEnter={e => { if (!regening) { e.currentTarget.style.color = TEAL; e.currentTarget.style.borderColor = 'rgba(0,255,209,.25)'; } }}
            onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,.3)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,.08)'; }}>
            {regening
              ? <Spinner size={10} color={TEAL} />
              : <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            }
          </button>
        )}

        {/* Manage */}
        <button onClick={() => onManage(inst.id)} title="Manage instance" style={{
          padding: '8px 11px', background: 'rgba(255,255,255,.03)',
          border: '1px solid rgba(255,255,255,.08)', borderRadius: 8,
          color: 'rgba(255,255,255,.3)', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .15s',
        }}
          onMouseEnter={e => { e.currentTarget.style.color = TEAL; e.currentTarget.style.borderColor = 'rgba(0,255,209,.25)'; }}
          onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,.3)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,.08)'; }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 010 14.14M4.93 4.93a10 10 0 000 14.14"/></svg>
        </button>

        {/* Delete */}
        <button onClick={handleDelete} disabled={deleting} title="Delete instance" style={{
          padding: '8px 11px', background: 'rgba(255,255,255,.03)',
          border: '1px solid rgba(255,255,255,.08)', borderRadius: 8,
          color: 'rgba(255,255,255,.3)', cursor: deleting ? 'not-allowed' : 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .15s',
        }}
          onMouseEnter={e => { if (!deleting) { e.currentTarget.style.color = RED; e.currentTarget.style.borderColor = 'rgba(255,77,77,.25)'; } }}
          onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,.3)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,.08)'; }}>
          {deleting
            ? <Spinner size={10} color={RED} />
            : <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>
          }
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════════════ */
export default function RedisPage() {
  const router = useRouter();
  const { currentPlan, getCurrentPlanLimits, fetchPlans, fetchCurrentPlan } = useBillingStore();
  const tier = (currentPlan?.tier || 'free').toLowerCase();

  useEffect(() => {
    fetchPlans().catch(() => {});
    fetchCurrentPlan().catch(() => {});
  }, []);

  const limits = getCurrentPlanLimits();
  const planColor = tier === 'pro' ? TEAL : tier === 'hobby' ? LIME : DIM;
  const planInfo = {
    instances: limits.redis_instances  ?? 1,
    memoryMb:  limits.redis_memory_mb  ?? 25,
    conn:      limits.redis_connections ?? 10,
    persist:   limits.redis_persistence ?? false,
  };

  const [instances, setInstances]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [creating, setCreating]     = useState(false);
  const [nameInput, setNameInput]   = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [createError, setCreateError] = useState('');
  const [connecting, setConnecting] = useState(null);
  const [regenResult, setRegenResult] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    redisApi.list()
      .then(d => setInstances(d.instances || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const activeCount = instances.filter(i => !['deleting', 'paused'].includes(i.status)).length;
  const canCreate = activeCount < planInfo.instances;
  const atCap = !canCreate && instances.filter(i => i.status !== 'deleting').length > 0;

  const handleCreate = async () => {
    setCreating(true); setCreateError('');
    try {
      const inst = await redisApi.create(nameInput.trim() || undefined);
      setInstances(prev => [inst, ...prev]);
      setShowCreate(false); setNameInput('');
    } catch (e) {
      setCreateError(e.detail || e.message || 'Failed to create instance.');
    } finally { setCreating(false); }
  };

  const handleDelete = async (id) => {
    await redisApi.delete(id);
    setInstances(prev => prev.filter(i => i.id !== id));
  };

  const handleResume = async (id) => {
    const updated = await redisApi.resume(id);
    setInstances(prev => prev.map(i => i.id === id ? updated : i));
  };

  return (
    <>
      <style>{`
        @keyframes spin    { to { transform:rotate(360deg); } }
        @keyframes fadeUp  { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:none; } }
        @keyframes slideUp { from { opacity:0; transform:translateY(30px); } to { opacity:1; transform:none; } }
      `}</style>

      <div style={{ maxWidth: 920, margin: '0 auto', padding: '32px 24px', fontFamily: F }}>

        {/* ── Page header ── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
          <div>
            <h1 style={{ fontFamily: S, fontSize: 38, fontWeight: 400, color: '#fff', margin: 0, fontStyle: 'italic', lineHeight: 1.1 }}>
              Redis.{' '}
              <span style={{ color: RED }}>Instant cache.</span>
            </h1>
            <p style={{ color: DIM, fontSize: 12, marginTop: 7, fontFamily: F, maxWidth: 440 }}>
              In-memory key-value store. Sessions, caches, rate-limiting, pub/sub — all in one place.
            </p>
          </div>
          <button
            onClick={() => canCreate && setShowCreate(true)}
            disabled={!canCreate}
            style={{
              display: 'flex', alignItems: 'center', gap: 7, padding: '10px 18px',
              background: canCreate ? 'rgba(255,77,77,.12)' : 'rgba(255,255,255,.04)',
              border: `1px solid ${canCreate ? 'rgba(255,77,77,.3)' : 'rgba(255,255,255,.08)'}`,
              borderRadius: 10, color: canCreate ? RED : DIM,
              fontSize: 11, fontWeight: 700, letterSpacing: .5,
              cursor: canCreate ? 'pointer' : 'not-allowed', transition: 'all .15s', flexShrink: 0,
            }}>
            + New Instance
          </button>
        </div>

        {/* ── Plan banner ── */}
        <div style={{
          background: `${planColor}07`, border: `1px solid ${planColor}18`,
          borderRadius: 14, padding: '14px 20px', marginBottom: 24,
          display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 16,
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1,
            background: `linear-gradient(90deg,transparent,${planColor}40,transparent)` }} />
          {[
            ['Plan', TIER_LABEL[tier] || tier],
            ['Instances', `${planInfo.instances} included`],
            ['Memory', fmtMb(planInfo.memoryMb) + ' / instance'],
            ['Connections', String(planInfo.conn) + ' max'],
            ['Persistence', planInfo.persist ? (tier === 'pro' ? 'RDB + AOF' : 'RDB snapshots') : 'None (in-memory)'],
          ].map(([label, val]) => (
            <div key={label}>
              <div style={{ fontSize: 8, color: DIM, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 4 }}>{label}</div>
              <div style={{ fontSize: 12, color: planColor, fontWeight: 700 }}>{val}</div>
            </div>
          ))}
        </div>

        {/* ── Limit / upgrade banner ── */}
        {atCap && (
          <UpgradeBanner
            tier={tier}
            reason={
              tier === 'free'
                ? 'Upgrade to Hobby or Pro for more instances, larger memory, and persistence.'
                : tier === 'hobby'
                  ? 'Upgrade to Pro to get 3 Redis instances, 2 GB memory, and RDB+AOF persistence.'
                  : 'Your Pro plan includes 3 Redis instances. Contact support for additional capacity.'
            }
          />
        )}

        {/* ── Create modal ── */}
        {showCreate && (
          <div style={{
            position: 'fixed', inset: 0, zIndex: 70, display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,.72)', backdropFilter: 'blur(6px)',
          }} onClick={() => { setShowCreate(false); setCreateError(''); }}>
            <div onClick={e => e.stopPropagation()} style={{
              background: '#0e0e0e', border: '1px solid rgba(255,255,255,.1)',
              borderRadius: 18, padding: 28, width: 420, animation: 'fadeUp .2s ease', position: 'relative',
            }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2,
                background: `linear-gradient(90deg,transparent,${RED}50,transparent)`,
                borderRadius: '18px 18px 0 0' }} />

              <h3 style={{ fontFamily: S, fontStyle: 'italic', fontSize: 23, color: '#fff', margin: '0 0 18px' }}>
                New Redis Instance
              </h3>

              <div style={{ marginBottom: 18 }}>
                <label style={{ fontSize: 9, color: DIM, letterSpacing: 2, textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>
                  Name suffix (optional)
                </label>
                <input
                  value={nameInput}
                  onChange={e => setNameInput(e.target.value)}
                  placeholder="e.g. cache, sessions, ratelimit"
                  autoFocus
                  style={{
                    width: '100%', background: 'rgba(255,255,255,.04)',
                    border: '1px solid rgba(255,255,255,.1)', borderRadius: 8,
                    padding: '10px 12px', color: '#fff', fontSize: 12, fontFamily: F,
                    outline: 'none', boxSizing: 'border-box', transition: 'border-color .15s',
                  }}
                  onFocus={e => e.target.style.borderColor = 'rgba(255,77,77,.35)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,.1)'}
                  onKeyDown={e => e.key === 'Enter' && handleCreate()}
                />
              </div>

              {/* Plan limits for this instance */}
              <div style={{
                background: 'rgba(255,77,77,.05)', border: '1px solid rgba(255,77,77,.12)',
                borderRadius: 9, padding: '12px 14px', marginBottom: 20,
              }}>
                <div style={{ fontSize: 9, color: DIM, letterSpacing: 2, textTransform: 'uppercase', fontFamily: F, marginBottom: 10 }}>
                  This instance will get
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
                  {[
                    ['Memory', fmtMb(planInfo.memoryMb)],
                    ['Connections', String(planInfo.conn)],
                    ['Persistence', planInfo.persist ? (tier === 'pro' ? 'RDB+AOF' : 'RDB') : 'None'],
                  ].map(([label, val]) => (
                    <div key={label}>
                      <div style={{ fontSize: 8, color: DIM, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 3 }}>{label}</div>
                      <div style={{ fontSize: 13, color: RED, fontWeight: 700 }}>{val}</div>
                    </div>
                  ))}
                </div>
              </div>

              {createError && (
                <div style={{ color: RED, fontSize: 11, marginBottom: 14, fontFamily: F,
                  background: 'rgba(255,77,77,.06)', border: '1px solid rgba(255,77,77,.15)',
                  borderRadius: 7, padding: '8px 12px' }}>
                  {createError}
                </div>
              )}

              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={handleCreate} disabled={creating} style={{
                  flex: 1, padding: '11px 0', background: RED, border: 'none',
                  borderRadius: 9, color: '#fff', fontSize: 12, fontFamily: F,
                  fontWeight: 700, cursor: creating ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  opacity: creating ? 0.8 : 1,
                }}>
                  {creating ? <><Spinner color="#fff" size={12} /> Creating…</> : 'Create Instance'}
                </button>
                <button onClick={() => { setShowCreate(false); setCreateError(''); }} style={{
                  padding: '11px 16px', background: 'rgba(255,255,255,.04)',
                  border: '1px solid rgba(255,255,255,.08)', borderRadius: 9,
                  color: DIM, fontSize: 12, fontFamily: F, cursor: 'pointer',
                }}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Instances grid ── */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 70 }}>
            <Spinner size={26} />
          </div>
        ) : instances.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '64px 24px',
            background: 'rgba(255,255,255,.02)', border: '1px solid rgba(255,255,255,.06)',
            borderRadius: 20, animation: 'fadeUp .3s ease',
          }}>
            <div style={{ fontSize: 46, marginBottom: 14 }}>⚡</div>
            <div style={{ fontFamily: S, fontStyle: 'italic', fontSize: 24, color: '#fff', marginBottom: 8 }}>
              No Redis instances yet
            </div>
            <div style={{ color: DIM, fontSize: 12, marginBottom: 24, maxWidth: 320, margin: '0 auto 24px' }}>
              Create your first instance. Your {TIER_LABEL[tier]} plan includes{' '}
              {fmtMb(planInfo.memoryMb)} memory
              {planInfo.persist ? ' with persistence' : ' (in-memory only)'}.
            </div>
            <button onClick={() => setShowCreate(true)} style={{
              padding: '11px 24px', background: RED, border: 'none',
              borderRadius: 9, color: '#fff', fontSize: 12, fontFamily: F,
              fontWeight: 700, cursor: 'pointer',
            }}>
              + Create Instance
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(285px,1fr))', gap: 16, animation: 'fadeUp .3s ease' }}>
            {instances.map(inst => (
              <InstanceCard
                key={inst.id}
                inst={inst}
                onConnect={i => setConnecting(i)}
                onDelete={handleDelete}
                onResume={handleResume}
                onRegenResult={setRegenResult}
                onManage={id => router.push(`/redis/${id}`)}
              />
            ))}
          </div>
        )}
      </div>

      {connecting && <ConnectionDrawer instance={connecting} onClose={() => setConnecting(null)} />}
      {regenResult && <RegenResultModal result={regenResult} onClose={() => setRegenResult(null)} />}
    </>
  );
}
