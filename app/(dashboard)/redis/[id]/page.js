'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { redisApi } from '@/lib/api';

/* ── design tokens ── */
const RED    = '#FF4D4D';
const LIME   = '#C8FF00';
const TEAL   = '#00FFD1';
const VIOLET = '#A78BFA';
const ORANGE = '#F97316';
const DIM    = 'rgba(255,255,255,.28)';
const F      = "'IBM Plex Mono', monospace";
const S      = "'Instrument Serif', Georgia, serif";

const TYPE_COLOR = {
  string: TEAL, list: LIME, hash: VIOLET,
  set: ORANGE, zset: '#60A5FA', unknown: DIM,
};

function fmtMb(mb) {
  if (mb == null) return '∞';
  return mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb} MB`;
}
function fmtUptime(s) {
  if (!s) return '—';
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}
function fmtNum(n) {
  if (n == null) return '—';
  return Number(n).toLocaleString();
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
    <div style={{ height: 4, borderRadius: 2, background: 'rgba(255,255,255,.06)', overflow: 'hidden' }}>
      <div style={{ width: `${Math.min(pct, 100)}%`, height: '100%', background: c,
        borderRadius: 2, transition: 'width .5s', boxShadow: `0 0 8px ${c}44` }} />
    </div>
  );
}

function CopyBtn({ text, small }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })}
      style={{
        background: 'rgba(255,255,255,.05)', border: '1px solid rgba(255,255,255,.1)',
        borderRadius: 5, color: copied ? LIME : DIM, fontSize: small ? 8 : 9,
        padding: small ? '2px 6px' : '3px 8px', cursor: 'pointer', fontFamily: F,
        letterSpacing: .5, transition: 'all .15s', flexShrink: 0,
      }}>
      {copied ? 'COPIED' : 'COPY'}
    </button>
  );
}

/* ── Stat card ── */
function StatCard({ label, value, sub, color = '#fff', bar, barColor }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,.025)', border: '1px solid rgba(255,255,255,.07)',
      borderRadius: 12, padding: '14px 16px',
    }}>
      <div style={{ fontSize: 8, color: DIM, letterSpacing: 2, textTransform: 'uppercase', fontFamily: F, marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 700, color, fontFamily: F, marginBottom: sub ? 2 : 0 }}>{value}</div>
      {sub && <div style={{ fontSize: 10, color: DIM, fontFamily: F }}>{sub}</div>}
      {bar != null && <div style={{ marginTop: 8 }}><Bar pct={bar} color={barColor || RED} /></div>}
    </div>
  );
}

/* ── Value viewer modal ── */
function ValueModal({ entry, onClose, onDelete }) {
  const [deleting, setDeleting] = useState(false);
  const lines = typeof entry.value === 'string'
    ? entry.value.split('\n')
    : entry.value == null ? ['(nil)'] : String(entry.value).split('\n');

  const handleDelete = async () => {
    if (!confirm(`Delete key "${entry.display_key}"?`)) return;
    setDeleting(true);
    try { await onDelete(entry.key); onClose(); }
    catch (e) { alert(e.detail || e.message || 'Delete failed'); setDeleting(false); }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 90, display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      background: 'rgba(0,0,0,.8)', backdropFilter: 'blur(8px)',
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: '#0d0d0d', border: '1px solid rgba(255,255,255,.1)',
        borderRadius: 18, padding: 24, width: 560, maxHeight: '80vh',
        display: 'flex', flexDirection: 'column', animation: 'fadeUp .2s ease',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: S, fontSize: 18, color: '#fff', fontStyle: 'italic',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 440 }}>
              {entry.display_key}
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 5, alignItems: 'center' }}>
              <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: 1.5, color: TYPE_COLOR[entry.type] || DIM }}>
                {(entry.type || '').toUpperCase()}
              </span>
              <span style={{ fontSize: 9, color: DIM, fontFamily: F }}>
                TTL: {entry.ttl === -1 ? 'no expiry' : entry.ttl === -2 ? 'expired' : `${entry.ttl}s`}
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
            <CopyBtn text={entry.value || ''} />
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: DIM, cursor: 'pointer', fontSize: 18 }}>✕</button>
          </div>
        </div>

        <pre style={{
          flex: 1, overflowY: 'auto', background: 'rgba(0,0,0,.5)',
          border: '1px solid rgba(255,255,255,.07)', borderRadius: 10,
          padding: '14px 16px', fontSize: 11, fontFamily: F,
          color: 'rgba(255,255,255,.8)', lineHeight: 1.7, whiteSpace: 'pre-wrap',
          wordBreak: 'break-all', margin: 0,
        }}>
          {lines.join('\n')}
        </pre>

        <button onClick={handleDelete} disabled={deleting} style={{
          marginTop: 14, padding: '9px 0', background: 'rgba(255,77,77,.08)',
          border: '1px solid rgba(255,77,77,.2)', borderRadius: 9,
          color: RED, fontSize: 11, fontFamily: F, cursor: deleting ? 'not-allowed' : 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        }}>
          {deleting ? <><Spinner size={10} /> Deleting…</> : 'Delete key'}
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════════════ */
export default function RedisDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [inst, setInst]         = useState(null);
  const [stats, setStats]       = useState(null);
  const [loadingInst, setLoadingInst] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);

  // Key browser state
  const [tab, setTab]           = useState('stats'); // 'stats' | 'keys'
  const [keys, setKeys]         = useState([]);
  const [keyCursor, setKeyCursor] = useState(0);
  const [keyPattern, setKeyPattern] = useState('*');
  const [loadingKeys, setLoadingKeys] = useState(false);
  const [hasMore, setHasMore]   = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [loadingValue, setLoadingValue]   = useState(false);
  const [flushing, setFlushing] = useState(false);
  const [flushConfirm, setFlushConfirm] = useState(false);

  const statsInterval = useRef(null);

  const fetchInst = useCallback(async () => {
    try {
      const data = await redisApi.get(id);
      setInst(data);
    } catch { router.push('/redis'); }
    finally { setLoadingInst(false); }
  }, [id]);

  const fetchStats = useCallback(async () => {
    try {
      const data = await redisApi.getStats(id);
      setStats(data);
    } catch {}
    finally { setLoadingStats(false); }
  }, [id]);

  useEffect(() => {
    fetchInst();
    fetchStats();
    statsInterval.current = setInterval(fetchStats, 10000); // refresh every 10s
    return () => clearInterval(statsInterval.current);
  }, [fetchInst, fetchStats]);

  const fetchKeys = useCallback(async (reset = false) => {
    setLoadingKeys(true);
    const cur = reset ? 0 : keyCursor;
    try {
      const data = await redisApi.listKeys(id, keyPattern, cur, 100);
      setKeys(prev => reset ? (data.keys || []) : [...prev, ...(data.keys || [])]);
      setKeyCursor(data.cursor || 0);
      setHasMore((data.cursor || 0) !== 0);
    } catch {}
    finally { setLoadingKeys(false); }
  }, [id, keyPattern, keyCursor]);

  useEffect(() => {
    if (tab === 'keys') fetchKeys(true);
  }, [tab]);

  const handleKeyClick = async (k) => {
    setLoadingValue(true);
    try {
      const data = await redisApi.getKeyValue(id, k.key);
      setSelectedEntry(data);
    } catch (e) {
      alert(e.detail || 'Failed to load value');
    } finally { setLoadingValue(false); }
  };

  const handleDeleteKey = async (key) => {
    await redisApi.deleteKey(id, key);
    setKeys(prev => prev.filter(k => k.key !== key));
  };

  const handleFlush = async () => {
    setFlushing(true);
    try {
      const res = await redisApi.flushKeys(id);
      setKeys([]);
      setFlushConfirm(false);
      await fetchStats();
      alert(`Flushed ${res.deleted_keys} key(s).`);
    } catch (e) {
      alert(e.detail || 'Flush failed');
    } finally { setFlushing(false); }
  };

  if (loadingInst) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <Spinner size={28} />
    </div>
  );

  if (!inst) return null;

  const memPct = stats?.memory_pct ?? 0;
  const connPct = stats && stats.max_connections > 0
    ? (stats.current_connections / stats.max_connections) * 100 : 0;

  return (
    <>
      <style>{`
        @keyframes spin    { to { transform:rotate(360deg); } }
        @keyframes fadeUp  { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:none; } }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,.1); border-radius: 4px; }
      `}</style>

      <div style={{ maxWidth: 960, margin: '0 auto', padding: '28px 24px', fontFamily: F }}>

        {/* ── Breadcrumb ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, fontSize: 11, color: DIM }}>
          <Link href="/redis" style={{ color: DIM, textDecoration: 'none' }}>Redis</Link>
          <span>/</span>
          <span style={{ color: '#fff' }}>{inst.instance_name}</span>
        </div>

        {/* ── Header ── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
          <div>
            <h1 style={{ fontFamily: S, fontSize: 32, fontWeight: 400, color: '#fff', margin: 0,
              fontStyle: 'italic', lineHeight: 1.1 }}>
              {inst.instance_name}
            </h1>
            <div style={{ display: 'flex', gap: 12, marginTop: 7, alignItems: 'center' }}>
              <span style={{
                fontSize: 9, fontWeight: 700, letterSpacing: 1.5,
                color: inst.status === 'active' ? LIME : inst.status === 'paused' ? VIOLET : ORANGE,
                display: 'inline-flex', alignItems: 'center', gap: 5,
              }}>
                <span style={{ width: 5, height: 5, borderRadius: '50%',
                  background: inst.status === 'active' ? LIME : inst.status === 'paused' ? VIOLET : ORANGE,
                  boxShadow: `0 0 5px ${inst.status === 'active' ? LIME : VIOLET}` }} />
                {(inst.status || '').toUpperCase()}
              </span>
              <span style={{ fontSize: 10, color: DIM }}>{inst.tier?.toUpperCase()} PLAN</span>
              {stats?.redis_version && (
                <span style={{ fontSize: 10, color: DIM }}>Redis {stats.redis_version}</span>
              )}
            </div>
          </div>

          {/* Flush button */}
          <button onClick={() => setFlushConfirm(true)} style={{
            padding: '9px 16px', background: 'rgba(255,77,77,.07)',
            border: '1px solid rgba(255,77,77,.2)', borderRadius: 9,
            color: RED, fontSize: 10, fontFamily: F, fontWeight: 700,
            cursor: 'pointer', letterSpacing: .5,
          }}>
            ⚠ Flush All Data
          </button>
        </div>

        {/* ── Stats grid ── */}
        {loadingStats ? (
          <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
            {[1,2,3,4,5,6].map(i => (
              <div key={i} style={{ flex: 1, height: 88, borderRadius: 12,
                background: 'rgba(255,255,255,.025)', border: '1px solid rgba(255,255,255,.07)' }} />
            ))}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 24, animation: 'fadeUp .3s ease' }}>
            <StatCard
              label="Memory used"
              value={fmtMb(stats?.used_memory_mb ?? inst.used_memory_mb)}
              sub={`of ${fmtMb(stats?.max_memory_mb ?? inst.max_memory_mb)} — ${memPct.toFixed(1)}%`}
              color={memPct > 90 ? RED : memPct > 70 ? ORANGE : TEAL}
              bar={memPct} barColor={TEAL}
            />
            <StatCard
              label="Connections"
              value={String(stats?.current_connections ?? inst.current_connections)}
              sub={`of ${stats?.max_connections ?? inst.max_connections} max — ${connPct.toFixed(1)}%`}
              color={connPct > 90 ? RED : connPct > 70 ? ORANGE : LIME}
              bar={connPct} barColor={LIME}
            />
            <StatCard
              label="Keys"
              value={fmtNum(stats?.key_count)}
              sub="in your namespace"
              color="#fff"
            />
            <StatCard
              label="Hit rate"
              value={stats?.hit_rate_pct != null ? `${stats.hit_rate_pct}%` : '—'}
              sub={`${fmtNum(stats?.keyspace_hits)} hits / ${fmtNum(stats?.keyspace_misses)} misses`}
              color={stats?.hit_rate_pct > 80 ? LIME : stats?.hit_rate_pct > 50 ? ORANGE : RED}
            />
            <StatCard
              label="Uptime"
              value={fmtUptime(stats?.uptime_seconds)}
              sub="Redis server"
              color="#fff"
            />
            <StatCard
              label="Commands"
              value={fmtNum(stats?.total_commands_processed)}
              sub="processed total"
              color="#fff"
            />
          </div>
        )}

        {/* ── Tabs ── */}
        <div style={{ display: 'flex', gap: 2, marginBottom: 20,
          background: 'rgba(255,255,255,.03)', borderRadius: 10, padding: 3, width: 'fit-content' }}>
          {[['stats', 'Overview'], ['keys', 'Key Browser']].map(([t, label]) => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: '7px 18px', borderRadius: 8, border: 'none', fontFamily: F,
              fontSize: 11, fontWeight: 700, cursor: 'pointer', transition: 'all .15s',
              background: tab === t ? 'rgba(255,255,255,.08)' : 'transparent',
              color: tab === t ? '#fff' : DIM,
            }}>
              {label}
            </button>
          ))}
        </div>

        {/* ── Overview tab ── */}
        {tab === 'stats' && (
          <div style={{ animation: 'fadeUp .2s ease' }}>
            {/* Instance details */}
            <div style={{
              background: 'rgba(255,255,255,.02)', border: '1px solid rgba(255,255,255,.07)',
              borderRadius: 14, padding: 20, marginBottom: 16,
            }}>
              <div style={{ fontSize: 10, color: DIM, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 16 }}>Instance Info</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
                {[
                  ['Host', inst.host],
                  ['Port', String(inst.port)],
                  ['Username', inst.instance_name],
                  ['Key prefix', `${inst.instance_name}:`],
                  ['Persistence', inst.persistence_enabled ? (inst.tier === 'pro' ? 'RDB + AOF' : 'RDB') : 'None'],
                  ['Tier', (inst.tier || '').toUpperCase()],
                ].map(([label, val]) => (
                  <div key={label}>
                    <div style={{ fontSize: 8, color: DIM, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 4 }}>{label}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 12, color: '#fff', fontFamily: F }}>{val}</span>
                      {['Host', 'Username', 'Key prefix'].includes(label) && <CopyBtn text={val} small />}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick actions */}
            <div style={{ display: 'flex', gap: 10 }}>
              <Link href="/redis" style={{
                padding: '10px 18px', background: 'rgba(255,255,255,.04)',
                border: '1px solid rgba(255,255,255,.08)', borderRadius: 9,
                color: DIM, fontSize: 11, fontFamily: F, fontWeight: 700,
                textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6,
              }}>
                ← All instances
              </Link>
              <button onClick={() => setTab('keys')} style={{
                padding: '10px 18px', background: 'rgba(0,255,209,.07)',
                border: '1px solid rgba(0,255,209,.2)', borderRadius: 9,
                color: TEAL, fontSize: 11, fontFamily: F, fontWeight: 700, cursor: 'pointer',
              }}>
                Browse Keys →
              </button>
            </div>
          </div>
        )}

        {/* ── Key browser tab ── */}
        {tab === 'keys' && (
          <div style={{ animation: 'fadeUp .2s ease' }}>
            {/* Search bar */}
            <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
              <input
                value={keyPattern}
                onChange={e => setKeyPattern(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && fetchKeys(true)}
                placeholder="Pattern, e.g. session:* or user:*"
                style={{
                  flex: 1, background: 'rgba(255,255,255,.04)',
                  border: '1px solid rgba(255,255,255,.1)', borderRadius: 9,
                  padding: '10px 14px', color: '#fff', fontSize: 12, fontFamily: F,
                  outline: 'none', transition: 'border-color .15s',
                }}
                onFocus={e => e.target.style.borderColor = 'rgba(0,255,209,.3)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,.1)'}
              />
              <button onClick={() => fetchKeys(true)} disabled={loadingKeys} style={{
                padding: '10px 18px', background: 'rgba(0,255,209,.08)',
                border: '1px solid rgba(0,255,209,.2)', borderRadius: 9,
                color: TEAL, fontSize: 11, fontFamily: F, fontWeight: 700,
                cursor: loadingKeys ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
                {loadingKeys ? <Spinner size={10} color={TEAL} /> : null}
                Search
              </button>
            </div>

            {/* Key list */}
            {keys.length === 0 && !loadingKeys ? (
              <div style={{
                textAlign: 'center', padding: '48px 24px',
                background: 'rgba(255,255,255,.02)', border: '1px solid rgba(255,255,255,.06)',
                borderRadius: 14, color: DIM, fontSize: 12, fontFamily: F,
              }}>
                No keys found matching <code style={{ color: TEAL }}>{keyPattern}</code>
              </div>
            ) : (
              <>
                <div style={{
                  background: 'rgba(255,255,255,.02)', border: '1px solid rgba(255,255,255,.07)',
                  borderRadius: 14, overflow: 'hidden',
                }}>
                  {/* Table header */}
                  <div style={{
                    display: 'grid', gridTemplateColumns: '1fr 80px 80px 32px',
                    padding: '9px 16px', borderBottom: '1px solid rgba(255,255,255,.06)',
                    fontSize: 8, color: DIM, letterSpacing: 2, textTransform: 'uppercase',
                  }}>
                    <span>Key</span><span>Type</span><span>TTL</span><span />
                  </div>

                  {keys.map((k, i) => (
                    <div
                      key={k.key}
                      onClick={() => handleKeyClick(k)}
                      style={{
                        display: 'grid', gridTemplateColumns: '1fr 80px 80px 32px',
                        padding: '10px 16px', cursor: 'pointer', transition: 'background .1s',
                        borderBottom: i < keys.length - 1 ? '1px solid rgba(255,255,255,.04)' : 'none',
                        alignItems: 'center',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,.03)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <span style={{
                        fontSize: 11, fontFamily: F, color: '#fff',
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      }}>
                        {k.display_key}
                      </span>
                      <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: 1, color: TYPE_COLOR[k.type] || DIM }}>
                        {(k.type || '').toUpperCase()}
                      </span>
                      <span style={{ fontSize: 10, color: DIM, fontFamily: F }}>
                        {k.ttl === -1 ? '∞' : k.ttl === -2 ? 'expired' : `${k.ttl}s`}
                      </span>
                      <span style={{ fontSize: 12, color: DIM, textAlign: 'center' }}>›</span>
                    </div>
                  ))}
                </div>

                {/* Load more */}
                {hasMore && (
                  <button onClick={() => fetchKeys(false)} disabled={loadingKeys} style={{
                    width: '100%', marginTop: 10, padding: '10px 0',
                    background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.08)',
                    borderRadius: 9, color: DIM, fontSize: 11, fontFamily: F,
                    cursor: loadingKeys ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  }}>
                    {loadingKeys ? <Spinner size={10} /> : null}
                    Load more
                  </button>
                )}
              </>
            )}

            {/* Value loading spinner overlay */}
            {loadingValue && (
              <div style={{
                position: 'fixed', inset: 0, zIndex: 80, display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                background: 'rgba(0,0,0,.6)',
              }}>
                <Spinner size={32} />
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Value modal ── */}
      {selectedEntry && (
        <ValueModal
          entry={selectedEntry}
          onClose={() => setSelectedEntry(null)}
          onDelete={handleDeleteKey}
        />
      )}

      {/* ── Flush confirm modal ── */}
      {flushConfirm && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 90, display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          background: 'rgba(0,0,0,.8)', backdropFilter: 'blur(8px)',
        }} onClick={() => setFlushConfirm(false)}>
          <div onClick={e => e.stopPropagation()} style={{
            background: '#0e0e0e', border: '1px solid rgba(255,77,77,.25)',
            borderRadius: 18, padding: 28, width: 400, animation: 'fadeUp .2s ease',
          }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2,
              background: `linear-gradient(90deg,transparent,${RED}55,transparent)`,
              borderRadius: '18px 18px 0 0', position: 'relative' }} />

            <div style={{ fontFamily: S, fontSize: 22, fontStyle: 'italic', color: '#fff', marginBottom: 10 }}>
              Flush all keys?
            </div>
            <div style={{ fontSize: 12, color: DIM, fontFamily: F, lineHeight: 1.6, marginBottom: 22 }}>
              This will permanently delete every key in <strong style={{ color: '#fff' }}>{inst.instance_name}</strong>.
              This cannot be undone.
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={handleFlush} disabled={flushing} style={{
                flex: 1, padding: '11px 0', background: RED, border: 'none',
                borderRadius: 9, color: '#fff', fontSize: 12, fontFamily: F,
                fontWeight: 700, cursor: flushing ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                opacity: flushing ? 0.8 : 1,
              }}>
                {flushing ? <><Spinner color="#fff" size={12} /> Flushing…</> : 'Yes, flush all'}
              </button>
              <button onClick={() => setFlushConfirm(false)} style={{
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
    </>
  );
}
