'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { redisApi } from '@/lib/api';
import { useBillingStore } from '@/store';

/* ── tokens ── */
const RED    = '#FF4D4D';
const LIME   = '#C8FF00';
const TEAL   = '#00FFD1';
const VIOLET = '#A78BFA';
const DIM    = 'rgba(255,255,255,.28)';
const F      = "'IBM Plex Mono', monospace";
const S      = "'Instrument Serif', Georgia, serif";

const TIER_COLOR = { free: DIM, hobby: LIME, pro: TEAL };
const TIER_LABEL = { free: 'Free', hobby: 'Hobby', pro: 'Pro' };

/* ── helpers ── */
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
  return (
    <div style={{ height: 3, borderRadius: 2, background: 'rgba(255,255,255,.06)', overflow: 'hidden' }}>
      <div style={{ width: `${Math.min(pct, 100)}%`, height: '100%', background: color,
        borderRadius: 2, transition: 'width .4s', boxShadow: `0 0 6px ${color}60` }} />
    </div>
  );
}

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); });
  };
  return (
    <button onClick={copy} style={{
      background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.1)',
      borderRadius: 5, color: copied ? LIME : DIM, fontSize: 9, padding: '3px 7px',
      cursor: 'pointer', fontFamily: F, letterSpacing: .5, transition: 'all .15s', flexShrink: 0,
    }}>
      {copied ? 'COPIED' : 'COPY'}
    </button>
  );
}

/* ── plan limits display ── */
const PLAN_INFO = {
  free:  { instances: 1, memory: '25 MB',  conn: 10,  persist: false, color: DIM },
  hobby: { instances: 1, memory: '256 MB', conn: 20,  persist: true,  color: LIME },
  pro:   { instances: 3, memory: '2 GB',   conn: 100, persist: true,  color: TEAL },
};

/* ── status badge ── */
function StatusBadge({ status }) {
  const map = {
    active:       { color: LIME,   label: 'ACTIVE' },
    paused:       { color: VIOLET, label: 'PAUSED' },
    provisioning: { color: TEAL,   label: 'PROVISIONING' },
    readonly:     { color: '#F97316', label: 'READONLY' },
    failed:       { color: RED,    label: 'FAILED' },
  };
  const { color, label } = map[status] || { color: DIM, label: status?.toUpperCase() };
  return (
    <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: 1.5, color,
      display: 'flex', alignItems: 'center', gap: 4 }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: color,
        boxShadow: `0 0 5px ${color}`, display: 'inline-block' }} />
      {label}
    </span>
  );
}

/* ── connection drawer ── */
function ConnectionDrawer({ instance, onClose }) {
  const [conn, setConn] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fw, setFw] = useState('ioredis');

  useEffect(() => {
    redisApi.getConnection(instance.id)
      .then(setConn)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [instance.id]);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 80, display: 'flex', alignItems: 'flex-end',
      background: 'rgba(0,0,0,.6)', backdropFilter: 'blur(6px)',
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        width: '100%', maxWidth: 680, margin: '0 auto',
        background: '#0e0e0e', border: '1px solid rgba(255,255,255,.08)',
        borderBottom: 'none', borderRadius: '18px 18px 0 0',
        padding: 28, maxHeight: '80vh', overflowY: 'auto',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <span style={{ fontFamily: S, fontSize: 20, color: '#fff', fontStyle: 'italic' }}>
            Connect to <span style={{ color: RED }}>{instance.instance_name}</span>
          </span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: DIM, cursor: 'pointer', fontSize: 18 }}>✕</button>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><Spinner /></div>
        ) : conn ? (
          <>
            {/* Connection URL */}
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 9, color: DIM, letterSpacing: 2, textTransform: 'uppercase', fontFamily: F, marginBottom: 6 }}>Connection URL</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8,
                background: 'rgba(255,77,77,.05)', border: '1px solid rgba(255,77,77,.15)',
                borderRadius: 9, padding: '10px 14px' }}>
                <code style={{ flex: 1, fontSize: 11, color: RED, fontFamily: F, wordBreak: 'break-all' }}>
                  {conn.url}
                </code>
                <CopyBtn text={conn.url} />
              </div>
            </div>

            {/* Stats row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 20 }}>
              {[
                ['Host', conn.host],
                ['Port', conn.port],
                ['Memory', `${conn.max_memory_mb} MB`],
              ].map(([label, val]) => (
                <div key={label} style={{ background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.07)',
                  borderRadius: 9, padding: '10px 13px' }}>
                  <div style={{ fontSize: 8, color: DIM, letterSpacing: 2, textTransform: 'uppercase', fontFamily: F, marginBottom: 4 }}>{label}</div>
                  <div style={{ fontSize: 12, color: '#fff', fontFamily: F }}>{val}</div>
                </div>
              ))}
            </div>

            {/* Framework pills */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
              {conn.frameworks && Object.entries(conn.frameworks).map(([key, meta]) => (
                <button key={key} onClick={() => setFw(key)} style={{
                  background: fw === key ? 'rgba(255,77,77,.12)' : 'rgba(255,255,255,.04)',
                  border: `1px solid ${fw === key ? 'rgba(255,77,77,.4)' : 'rgba(255,255,255,.08)'}`,
                  borderRadius: 7, padding: '5px 11px', fontSize: 10, fontFamily: F,
                  color: fw === key ? RED : DIM, cursor: 'pointer', transition: 'all .15s',
                }}>
                  {meta.label}
                </button>
              ))}
            </div>

            {/* Code snippet */}
            {conn.frameworks?.[fw] && (
              <div style={{ position: 'relative' }}>
                <pre style={{
                  background: 'rgba(0,0,0,.4)', border: '1px solid rgba(255,255,255,.07)',
                  borderRadius: 10, padding: 16, margin: 0, overflowX: 'auto',
                  fontSize: 11, fontFamily: F, color: 'rgba(255,255,255,.7)', lineHeight: 1.7,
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
          <div style={{ color: RED, fontFamily: F, fontSize: 12 }}>Failed to load connection info.</div>
        )}
      </div>
    </div>
  );
}

/* ── instance card ── */
function InstanceCard({ inst, onConnect, onDelete }) {
  const memPct = inst.max_memory_mb > 0 ? (inst.used_memory_mb / inst.max_memory_mb) * 100 : 0;
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm(`Delete ${inst.instance_name}? This cannot be undone.`)) return;
    setDeleting(true);
    try { await onDelete(inst.id); } catch { setDeleting(false); }
  };

  return (
    <div style={{
      background: 'rgba(255,255,255,.02)', border: '1px solid rgba(255,255,255,.07)',
      borderRadius: 16, padding: 20, position: 'relative', overflow: 'hidden',
      transition: 'border-color .2s',
    }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(255,77,77,.2)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,.07)'}
    >
      {/* top accent */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1,
        background: `linear-gradient(90deg,transparent,${RED}35,transparent)` }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', fontFamily: F, marginBottom: 4 }}>
            {inst.instance_name}
          </div>
          <StatusBadge status={inst.status} />
        </div>
        <span style={{ fontSize: 8, letterSpacing: 2, color: TIER_COLOR[inst.tier] || DIM,
          fontFamily: F, textTransform: 'uppercase', fontWeight: 700, paddingTop: 2 }}>
          {TIER_LABEL[inst.tier] || inst.tier}
        </span>
      </div>

      {/* Memory bar */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
          <span style={{ fontSize: 9, color: DIM, fontFamily: F, letterSpacing: 1 }}>MEMORY</span>
          <span style={{ fontSize: 9, fontFamily: F, color: memPct > 80 ? RED : DIM }}>
            {inst.used_memory_mb} / {inst.max_memory_mb} MB
          </span>
        </div>
        <Bar pct={memPct} color={memPct > 80 ? RED : TEAL} />
      </div>

      {/* Connections */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 8, color: DIM, fontFamily: F, letterSpacing: 1, marginBottom: 2 }}>CONNECTIONS</div>
          <div style={{ fontSize: 11, fontFamily: F, color: '#fff' }}>
            {inst.current_connections} / {inst.max_connections}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 8, color: DIM, fontFamily: F, letterSpacing: 1, marginBottom: 2 }}>PERSISTENCE</div>
          <div style={{ fontSize: 11, fontFamily: F, color: inst.persistence_enabled ? LIME : DIM }}>
            {inst.persistence_enabled ? 'Enabled' : 'None'}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 8, color: DIM, fontFamily: F, letterSpacing: 1, marginBottom: 2 }}>HOST</div>
          <div style={{ fontSize: 11, fontFamily: F, color: '#fff' }}>
            {inst.host}:{inst.port}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={() => onConnect(inst)} style={{
          flex: 1, padding: '8px 0', background: 'rgba(255,77,77,.1)',
          border: '1px solid rgba(255,77,77,.25)', borderRadius: 8,
          color: RED, fontSize: 10, fontFamily: F, fontWeight: 700,
          letterSpacing: .5, cursor: 'pointer', transition: 'all .15s',
        }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,77,77,.18)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,77,77,.1)'; }}>
          Connect
        </button>
        <button onClick={handleDelete} disabled={deleting} style={{
          padding: '8px 14px', background: 'rgba(255,255,255,.03)',
          border: '1px solid rgba(255,255,255,.08)', borderRadius: 8,
          color: 'rgba(255,255,255,.3)', fontSize: 10, fontFamily: F,
          cursor: deleting ? 'not-allowed' : 'pointer', transition: 'all .15s',
        }}
          onMouseEnter={e => { if (!deleting) e.currentTarget.style.color = RED; }}
          onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,.3)'; }}>
          {deleting ? '…' : 'Delete'}
        </button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   MAIN PAGE
═══════════════════════════════════════════ */
export default function RedisPage() {
  const { plan } = useBillingStore();
  const tier = (plan?.tier || 'free').toLowerCase();
  const planInfo = PLAN_INFO[tier] || PLAN_INFO.free;

  const [instances, setInstances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState('');
  const [connecting, setConnecting] = useState(null);

  const load = () => {
    setLoading(true);
    redisApi.list()
      .then(d => setInstances(d.instances || []))
      .catch(() => setError('Failed to load Redis instances.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    setCreating(true);
    setError('');
    try {
      const inst = await redisApi.create(nameInput.trim() || undefined);
      setInstances(prev => [inst, ...prev]);
      setShowCreate(false);
      setNameInput('');
    } catch (e) {
      setError(e.detail || e.message || 'Failed to create Redis instance.');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    await redisApi.delete(id);
    setInstances(prev => prev.filter(i => i.id !== id));
  };

  const canCreate = instances.filter(i => i.status !== 'deleting').length < planInfo.instances;

  return (
    <>
      <style>{`
        @keyframes spin { to { transform:rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:none; } }
      `}</style>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px', fontFamily: F }}>

        {/* ── Header ── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
          <div>
            <h1 style={{ fontFamily: S, fontSize: 36, fontWeight: 400, color: '#fff', margin: 0, fontStyle: 'italic' }}>
              Redis. <span style={{ color: RED }}>Fast cache.</span>
            </h1>
            <p style={{ color: DIM, fontSize: 12, marginTop: 6, fontFamily: F }}>
              In-memory key-value store for sessions, caching, and real-time data.
            </p>
          </div>
          <button
            onClick={() => { if (!canCreate) return; setShowCreate(true); }}
            disabled={!canCreate}
            style={{
              display: 'flex', alignItems: 'center', gap: 7, padding: '10px 18px',
              background: canCreate ? 'rgba(255,77,77,.12)' : 'rgba(255,255,255,.04)',
              border: `1px solid ${canCreate ? 'rgba(255,77,77,.3)' : 'rgba(255,255,255,.08)'}`,
              borderRadius: 10, color: canCreate ? RED : DIM,
              fontSize: 11, fontFamily: F, fontWeight: 700, letterSpacing: .5,
              cursor: canCreate ? 'pointer' : 'not-allowed', transition: 'all .15s',
            }}>
            + New Instance
          </button>
        </div>

        {/* ── Plan banner ── */}
        <div style={{
          background: `${planInfo.color}08`, border: `1px solid ${planInfo.color}18`,
          borderRadius: 14, padding: '14px 18px', marginBottom: 28,
          display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16,
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1,
            background: `linear-gradient(90deg,transparent,${planInfo.color}35,transparent)` }} />
          {[
            ['Plan', TIER_LABEL[tier] || tier],
            ['Instances', `${planInfo.instances} included`],
            ['Memory / instance', planInfo.memory],
            ['Persistence', planInfo.persist ? 'RDB snapshots' : 'None (in-memory)'],
          ].map(([label, val]) => (
            <div key={label}>
              <div style={{ fontSize: 8, color: DIM, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 4 }}>{label}</div>
              <div style={{ fontSize: 12, color: planInfo.color, fontWeight: 700 }}>{val}</div>
            </div>
          ))}
        </div>

        {/* ── Limit notice when at cap ── */}
        {!canCreate && tier === 'free' && (
          <div style={{
            background: 'rgba(167,139,250,.06)', border: '1px solid rgba(167,139,250,.2)',
            borderRadius: 12, padding: '14px 18px', marginBottom: 24,
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <div>
              <div style={{ fontSize: 12, color: VIOLET, fontWeight: 700, marginBottom: 3 }}>Free plan: 1 Redis instance included</div>
              <div style={{ fontSize: 11, color: DIM }}>Upgrade to Hobby or Pro to get more instances with persistence and higher memory limits.</div>
            </div>
            <Link href="/billing" style={{
              padding: '8px 16px', background: LIME, borderRadius: 8,
              color: '#080808', fontSize: 10, fontWeight: 700, fontFamily: F,
              textDecoration: 'none', letterSpacing: .5, flexShrink: 0, marginLeft: 16,
            }}>
              Upgrade →
            </Link>
          </div>
        )}

        {/* ── Create modal ── */}
        {showCreate && (
          <div style={{
            position: 'fixed', inset: 0, zIndex: 70, display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,.7)', backdropFilter: 'blur(6px)',
          }} onClick={() => setShowCreate(false)}>
            <div onClick={e => e.stopPropagation()} style={{
              background: '#0e0e0e', border: '1px solid rgba(255,255,255,.1)',
              borderRadius: 18, padding: 28, width: 400, animation: 'fadeUp .2s ease',
            }}>
              <h3 style={{ fontFamily: S, fontStyle: 'italic', fontSize: 22, color: '#fff', margin: '0 0 18px' }}>
                New Redis Instance
              </h3>
              <div style={{ marginBottom: 18 }}>
                <label style={{ fontSize: 9, color: DIM, letterSpacing: 2, textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>
                  Name (optional)
                </label>
                <input
                  value={nameInput}
                  onChange={e => setNameInput(e.target.value)}
                  placeholder="e.g. cache, sessions"
                  style={{
                    width: '100%', background: 'rgba(255,255,255,.04)',
                    border: '1px solid rgba(255,255,255,.1)', borderRadius: 8,
                    padding: '10px 12px', color: '#fff', fontSize: 12, fontFamily: F,
                    outline: 'none', boxSizing: 'border-box',
                  }}
                  onKeyDown={e => e.key === 'Enter' && handleCreate()}
                />
              </div>
              {/* Plan summary */}
              <div style={{
                background: 'rgba(255,77,77,.05)', border: '1px solid rgba(255,77,77,.12)',
                borderRadius: 9, padding: '10px 14px', marginBottom: 20,
                fontSize: 11, color: DIM, lineHeight: 1.7,
              }}>
                <span style={{ color: RED, fontWeight: 700 }}>{planInfo.memory}</span> memory ·{' '}
                <span style={{ color: RED, fontWeight: 700 }}>{planInfo.persist ? 'RDB' : 'No'}</span> persistence ·{' '}
                <span style={{ color: RED, fontWeight: 700 }}>{planInfo.connections}</span> max connections
              </div>
              {error && <div style={{ color: RED, fontSize: 11, marginBottom: 14, fontFamily: F }}>{error}</div>}
              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={handleCreate} disabled={creating} style={{
                  flex: 1, padding: '10px 0', background: RED, border: 'none',
                  borderRadius: 9, color: '#fff', fontSize: 12, fontFamily: F,
                  fontWeight: 700, cursor: creating ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}>
                  {creating ? <><Spinner color="#fff" />&nbsp;Creating…</> : 'Create Instance'}
                </button>
                <button onClick={() => setShowCreate(false)} style={{
                  padding: '10px 16px', background: 'rgba(255,255,255,.04)',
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
          <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
            <Spinner size={24} />
          </div>
        ) : error && !instances.length ? (
          <div style={{ textAlign: 'center', color: RED, padding: 60, fontFamily: F, fontSize: 12 }}>{error}</div>
        ) : instances.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '60px 24px',
            background: 'rgba(255,255,255,.02)', border: '1px solid rgba(255,255,255,.06)',
            borderRadius: 18, animation: 'fadeUp .3s ease',
          }}>
            <div style={{ fontSize: 40, marginBottom: 14 }}>⚡</div>
            <div style={{ fontFamily: S, fontStyle: 'italic', fontSize: 22, color: '#fff', marginBottom: 8 }}>
              No Redis instances yet
            </div>
            <div style={{ color: DIM, fontSize: 12, marginBottom: 20 }}>
              Create your first instance to start caching.
            </div>
            <button onClick={() => setShowCreate(true)} style={{
              padding: '10px 22px', background: RED, border: 'none',
              borderRadius: 9, color: '#fff', fontSize: 12, fontFamily: F,
              fontWeight: 700, cursor: 'pointer',
            }}>
              + Create Instance
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 16, animation: 'fadeUp .3s ease' }}>
            {instances.map(inst => (
              <InstanceCard
                key={inst.id}
                inst={inst}
                onConnect={i => setConnecting(i)}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Connection drawer ── */}
      {connecting && (
        <ConnectionDrawer
          instance={connecting}
          onClose={() => setConnecting(null)}
        />
      )}
    </>
  );
}
