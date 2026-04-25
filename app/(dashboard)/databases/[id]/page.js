'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useDatabaseStore } from '@/store';
import { useAuth } from '@/contexts/AuthContext';
import { databasesApi } from '@lib/api';

/* ── TOKENS ── */
const LIME   = '#C8FF00';
const TEAL   = '#00FFD1';
const VIOLET = '#A78BFA';
const ORANGE = '#F97316';
const RED    = '#EF4444';
const F      = "'IBM Plex Mono', monospace";
const S      = "'Instrument Serif', Georgia, serif";

/* ── STATUS ── */
const STATUS_MAP = {
  active:       { color: LIME,   label: 'Active',       pulse: true  },
  paused:       { color: ORANGE, label: 'Paused',       pulse: false },
  provisioning: { color: TEAL,   label: 'Provisioning', pulse: true  },
  error:        { color: RED,    label: 'Error',        pulse: false },
  readonly:     { color: VIOLET, label: 'Read-only',    pulse: false },
  deleting:     { color: RED,    label: 'Deleting',     pulse: false },
};
const getS = (s) => STATUS_MAP[s] || { color: '#6b7280', label: s, pulse: false };

/* ── MICRO COMPONENTS ── */

function StatusDot({ status, size = 6 }) {
  const { color, pulse } = getS(status);
  return (
    <span style={{ position:'relative', display:'inline-flex', alignItems:'center', justifyContent:'center' }}>
      {pulse && (
        <span style={{
          position:'absolute', inset:0, borderRadius:'50%',
          background:color, opacity:.28,
          animation:'ping 2.2s cubic-bezier(0,0,.2,1) infinite',
        }} />
      )}
      <span style={{
        width:size, height:size, borderRadius:'50%',
        background:color, display:'block',
        boxShadow:`0 0 8px ${color}99`, flexShrink:0,
      }} />
    </span>
  );
}

function Bar({ pct, color }) {
  const c = color || (pct > 82 ? ORANGE : pct > 56 ? TEAL : LIME);
  return (
    <div style={{ height:2.5, background:'rgba(255,255,255,.07)', borderRadius:2, overflow:'hidden' }}>
      <div style={{
        width:`${Math.min(pct,100)}%`, height:'100%',
        background:c, borderRadius:2,
        boxShadow:`0 0 6px ${c}55`,
        transition:'width 1.3s cubic-bezier(.16,1,.3,1)',
      }} />
    </div>
  );
}

function Skel({ w='100%', h=14, r=6 }) {
  return (
    <div style={{
      width:w, height:h, borderRadius:r,
      background:'linear-gradient(90deg,rgba(255,255,255,.04) 0%,rgba(255,255,255,.09) 50%,rgba(255,255,255,.04) 100%)',
      backgroundSize:'200% 100%', animation:'shimmer 1.7s ease infinite',
    }} />
  );
}

function Panel({ children, accent=LIME, style:sx={} }) {
  return (
    <div style={{
      background:'rgba(255,255,255,.04)',
      border:'1px solid rgba(255,255,255,.08)',
      borderRadius:16, overflow:'hidden', position:'relative',
      ...sx,
    }}>
      <div style={{
        position:'absolute', top:0, left:0, right:0, height:1.5,
        background:`linear-gradient(90deg,transparent,${accent}28,transparent)`,
        pointerEvents:'none',
      }} />
      {children}
    </div>
  );
}

function CopyBtn({ text, label = '' }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy} style={{
      display:'inline-flex', alignItems:'center', gap:5,
      background: copied ? `${LIME}14` : 'rgba(255,255,255,.06)',
      border:`1px solid ${copied ? `${LIME}30` : 'rgba(255,255,255,.09)'}`,
      borderRadius:7, padding:'5px 11px',
      fontSize:9, fontWeight:700, letterSpacing:1.2,
      fontFamily:F, color: copied ? LIME : 'rgba(255,255,255,.35)',
      cursor:'pointer', transition:'all .2s', flexShrink:0,
    }}>
      {copied ? (
        <>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
            stroke={LIME} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          COPIED
        </>
      ) : (
        <>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
            <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
          </svg>
          {label || 'COPY'}
        </>
      )}
    </button>
  );
}

/* Action tile */
function ActionTile({ href, icon, label, sub, color=LIME }) {
  const [h, setH] = useState(false);
  return (
    <Link href={href} style={{ textDecoration:'none' }}>
      <div
        onMouseEnter={() => setH(true)}
        onMouseLeave={() => setH(false)}
        style={{
          display:'flex', alignItems:'center', gap:12,
          padding:'14px 16px', borderRadius:12,
          background: h ? `${color}08` : 'rgba(255,255,255,.03)',
          border:`1px solid ${h ? `${color}28` : 'rgba(255,255,255,.07)'}`,
          transition:'all .22s cubic-bezier(.16,1,.3,1)',
          transform: h ? 'translateY(-1px)' : 'none',
          cursor:'pointer',
        }}
      >
        <div style={{
          width:34, height:34, borderRadius:9,
          background: h ? `${color}14` : 'rgba(255,255,255,.05)',
          border:`1px solid ${h ? `${color}28` : 'rgba(255,255,255,.08)'}`,
          display:'flex', alignItems:'center', justifyContent:'center',
          flexShrink:0, transition:'all .22s',
        }}>
          {icon(h ? color : 'rgba(255,255,255,.3)')}
        </div>
        <div>
          <div style={{
            fontSize:12, fontWeight:600, fontFamily:F,
            color: h ? '#fff' : 'rgba(255,255,255,.65)',
            letterSpacing:.2, transition:'color .2s',
          }}>
            {label}
          </div>
          <div style={{ fontSize:9.5, color:'rgba(255,255,255,.2)', fontFamily:F, marginTop:1 }}>
            {sub}
          </div>
        </div>
        <svg width="9" height="9" viewBox="0 0 24 24" fill="none"
          stroke={h ? color : 'rgba(255,255,255,.15)'}
          strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
          style={{ marginLeft:'auto', transition:'stroke .2s', flexShrink:0 }}>
          <polyline points="9 18 15 12 9 6"/>
        </svg>
      </div>
    </Link>
  );
}

/* ════════════════════════════════════════
   PAGE
════════════════════════════════════════ */
export default function DatabaseDetailPage() {
  const { id }              = useParams();
  const router              = useRouter();
  const { loading: authLoading } = useAuth();
  const { fetchDatabase, currentDatabase } = useDatabaseStore();

  const [connectionInfo,        setConnectionInfo]        = useState(null);
  const [loading,               setLoading]               = useState(true);
  const [showConnectionString,  setShowConnectionString]  = useState(false);
  const [deleting,              setDeleting]              = useState(false);
  const [showDeleteModal,       setShowDeleteModal]       = useState(false);
  const [deleteConfirm,         setDeleteConfirm]         = useState('');
  const [activeTab,             setActiveTab]             = useState('overview');
  const [mounted,               setMounted]               = useState(false);
  const [resuming,              setResuming]              = useState(false);
  const [activeFramework,       setActiveFramework]       = useState('drizzle');

  useEffect(() => {
    if (!authLoading && id) loadData();
  }, [authLoading, id]);

  useEffect(() => { setTimeout(() => setMounted(true), 80); }, []);

  const loadData = async () => {
    try {
      const [_, connData] = await Promise.all([
        fetchDatabase(id),
        databasesApi.getConnectionString(id),
      ]);
      setConnectionInfo(connData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await databasesApi.delete(id);
      router.push('/databases');
    } catch (e) {
      console.error(e);
      setDeleting(false);
    }
  };

  const handleResume = async () => {
    setResuming(true);
    try {
      await databasesApi.resume(id);
      await loadData();
    } catch (e) {
      console.error(e);
    } finally {
      setResuming(false);
    }
  };

  /* ── LOADING ── */
  if (loading) return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Instrument+Serif:ital@0;1&display=swap');
        @keyframes spin    { to{ transform:rotate(360deg); } }
        @keyframes shimmer { 0%{ background-position:-200% 0; } 100%{ background-position:200% 0; } }
      `}</style>
      <div style={{
        display:'flex', alignItems:'center', justifyContent:'center',
        height:'60vh', flexDirection:'column', gap:14,
        fontFamily:F,
      }}>
        <div style={{
          width:30, height:30, borderRadius:'50%',
          border:`2px solid rgba(255,255,255,.07)`,
          borderTop:`2px solid ${LIME}`,
          animation:'spin .8s linear infinite',
        }} />
        <span style={{ fontSize:10, color:'rgba(255,255,255,.2)', letterSpacing:2 }}>
          LOADING DATABASE
        </span>
      </div>
    </>
  );

  /* ── NOT FOUND ── */
  if (!currentDatabase) return (
    <div style={{
      display:'flex', flexDirection:'column', alignItems:'center',
      justifyContent:'center', height:'50vh', gap:12,
      fontFamily:F,
    }}>
      <div style={{
        fontSize:32, fontFamily:S, fontStyle:'italic',
        color:'rgba(255,255,255,.2)',
      }}>
        Not found.
      </div>
      <Link href="/databases" style={{
        fontSize:10, color:LIME, textDecoration:'none',
        letterSpacing:1.5, fontWeight:700, textTransform:'uppercase',
      }}>
        ← Back to Databases
      </Link>
    </div>
  );

  const db             = currentDatabase;
  const { color: statusColor } = getS(db.status);
  const storagePct     = db.max_storage_mb > 0 ? Math.round((db.storage_mb / db.max_storage_mb) * 100) : 0;
  const connPct        = db.max_connections > 0 ? Math.round((db.current_connections / db.max_connections) * 100) : 0;
  const storageColor   = storagePct > 82 ? ORANGE : storagePct > 56 ? TEAL : LIME;
  const connColor      = connPct    > 82 ? ORANGE : connPct    > 56 ? TEAL : LIME;
  const maskedConn     = connectionInfo?.connection_string?.replace(/:[^:@]+@/, ':••••••••@');
  const canDelete      = deleteConfirm === db.db_name;

  const TABS = ['overview', 'connection', 'extensions', 'backups'];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Instrument+Serif:ital@0;1&display=swap');
        *, *::before, *::after { box-sizing:border-box; }

        @keyframes ping    { 75%,100%{ transform:scale(2.4); opacity:0; } }
        @keyframes fadeUp  { from{ opacity:0; transform:translateY(12px); } to{ opacity:1; transform:none; } }
        @keyframes shimmer { 0%{ background-position:-200% 0; } 100%{ background-position:200% 0; } }
        @keyframes spin    { to{ transform:rotate(360deg); } }
        @keyframes fadeIn  { from{ opacity:0; } to{ opacity:1; } }

        .tab-btn { background:none; border:none; cursor:pointer;
                   font-family:${F}; font-size:9.5px; font-weight:700;
                   letter-spacing:2px; text-transform:uppercase;
                   padding:10px 0; transition:color .2s; position:relative; }

        .info-row { border-bottom:1px solid rgba(255,255,255,.04); }
        .info-row:last-child { border-bottom:none; }

        .conn-field-row { border-bottom:1px solid rgba(255,255,255,.04); }
        .conn-field-row:last-child { border-bottom:none; }

        .del-input {
          width:100%; padding:11px 14px; background:rgba(255,255,255,.04);
          border:1px solid rgba(255,255,255,.08); border-radius:9px;
          font-family:${F}; font-size:12px; color:#fff; outline:none;
          transition:border-color .2s;
        }
        .del-input:focus { border-color:rgba(239,68,68,.4); }
        .del-input::placeholder { color:rgba(255,255,255,.18); }

        ::-webkit-scrollbar { width:2px; height:2px; }
        ::-webkit-scrollbar-thumb { background:${LIME}40; border-radius:2px; }
        ::selection { background:rgba(200,255,0,.16); }

        @media(max-width:860px){
          .metric-grid { grid-template-columns:1fr 1fr !important; }
          .ov-grid     { grid-template-columns:1fr !important; }
        }
        @media(max-width:480px){
          .metric-grid { grid-template-columns:1fr !important; }
        }
      `}</style>

      <div style={{
        fontFamily:F, color:'#fff',
        padding:'28px 28px 80px',
        opacity:  mounted ? 1 : 0,
        transition:'opacity .4s ease',
      }}>

        {/* ── BREADCRUMB ── */}
        <div style={{
          display:'flex', alignItems:'center', gap:7, marginBottom:28,
        }}>
          <Link href="/databases" style={{
            fontSize:9.5, color:'rgba(255,255,255,.22)', textDecoration:'none',
            fontFamily:F, letterSpacing:1.8, textTransform:'uppercase', fontWeight:600,
            transition:'color .2s',
          }}
            onMouseEnter={e => e.currentTarget.style.color = LIME}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,.22)'}
          >
            Databases
          </Link>
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none"
            stroke="rgba(255,255,255,.14)" strokeWidth={2.5} strokeLinecap="round">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
          <span style={{
            fontSize:9.5, color:LIME, letterSpacing:1.8,
            textTransform:'uppercase', fontWeight:700,
          }}>
            {db.db_name}
          </span>
        </div>

        {/* ── PAGE HEADER ── */}
        <div style={{
          display:'flex', alignItems:'flex-start',
          justifyContent:'space-between', gap:20,
          marginBottom:28, flexWrap:'wrap',
          animation:'fadeUp .5s ease both',
        }}>
          {/* Left — name + status */}
          <div style={{ display:'flex', alignItems:'center', gap:16, minWidth:0 }}>
            {/* DB icon block */}
            <div style={{
              width:52, height:52, borderRadius:14, flexShrink:0,
              background:`${statusColor}10`,
              border:`1px solid ${statusColor}25`,
              display:'flex', alignItems:'center', justifyContent:'center',
              boxShadow:`0 0 30px ${statusColor}10`,
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                stroke={statusColor} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                <ellipse cx="12" cy="5" rx="9" ry="3"/>
                <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/>
                <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/>
              </svg>
            </div>

            <div>
              <h1 style={{
                fontFamily:S, fontSize:'clamp(22px,3.5vw,34px)', fontWeight:400,
                letterSpacing:'-.025em', lineHeight:1.05, color:'#fff', margin:0,
              }}>
                {db.db_name}
              </h1>
              <div style={{
                display:'flex', alignItems:'center', gap:10, marginTop:7, flexWrap:'wrap',
              }}>
                {/* Status pill */}
                <div style={{
                  display:'inline-flex', alignItems:'center', gap:6,
                  background:`${statusColor}0E`,
                  border:`1px solid ${statusColor}28`,
                  borderRadius:100, padding:'4px 11px',
                }}>
                  <StatusDot status={db.status} />
                  <span style={{
                    fontSize:9, color:statusColor, fontWeight:700,
                    letterSpacing:1.5, textTransform:'uppercase', fontFamily:F,
                  }}>
                    {getS(db.status).label}
                  </span>
                </div>

                {/* Meta chips */}
                {[
                  db.region || 'us-east-1',
                  `Created ${new Date(db.created_at).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}`,
                ].map((m, i) => (
                  <span key={i} style={{
                    fontSize:9.5, color:'rgba(255,255,255,.22)',
                    fontFamily:F, letterSpacing:.3,
                  }}>
                    {m}
                  </span>
                ))}
                {/* PG version badge */}
                <span style={{
                  display:'inline-flex', alignItems:'center', gap:4,
                  background:'rgba(0,255,209,.07)',
                  border:'1px solid rgba(0,255,209,.2)',
                  borderRadius:100, padding:'3px 9px',
                  fontSize:8.5, color:TEAL, fontWeight:700,
                  letterSpacing:1.2, textTransform:'uppercase', fontFamily:F,
                }}>
                  PG {db.pg_version || '16'}
                </span>
              </div>
            </div>
          </div>

          {/* Right — action buttons */}
          <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
            {db.status === 'paused' && (
              <button
                onClick={handleResume}
                disabled={resuming}
                style={{
                  display:'inline-flex', alignItems:'center', gap:7,
                  background:`${TEAL}14`, border:`1px solid ${TEAL}30`,
                  borderRadius:9, padding:'9px 16px',
                  fontSize:11, fontWeight:700, letterSpacing:.5,
                  fontFamily:F, color:TEAL, cursor:'pointer',
                  transition:'all .2s',
                  opacity: resuming ? .6 : 1,
                }}
                onMouseEnter={e => !resuming && (e.currentTarget.style.background = `${TEAL}22`)}
                onMouseLeave={e => e.currentTarget.style.background = `${TEAL}14`}
              >
                {resuming ? (
                  <div style={{
                    width:11, height:11, borderRadius:'50%',
                    border:`1.5px solid ${TEAL}44`, borderTop:`1.5px solid ${TEAL}`,
                    animation:'spin .7s linear infinite',
                  }} />
                ) : (
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                    stroke={TEAL} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="5 3 19 12 5 21 5 3"/>
                  </svg>
                )}
                {resuming ? 'Resuming…' : 'Resume'}
              </button>
            )}

            <Link href={`/databases/${id}/tables`} style={{
              display:'inline-flex', alignItems:'center', gap:7,
              background:LIME, color:'#080808', borderRadius:9,
              padding:'9px 18px', fontSize:11, fontWeight:700,
              letterSpacing:.5, textDecoration:'none', fontFamily:F,
              boxShadow:`0 4px 18px ${LIME}1A`, transition:'all .2s',
            }}
              onMouseEnter={e => { e.currentTarget.style.background='#d4f500'; e.currentTarget.style.boxShadow=`0 4px 28px ${LIME}40`; }}
              onMouseLeave={e => { e.currentTarget.style.background=LIME; e.currentTarget.style.boxShadow=`0 4px 18px ${LIME}1A`; }}
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                stroke="#080808" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/>
                <line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="9" x2="9" y2="21"/>
              </svg>
              Open Explorer
            </Link>

            <button
              onClick={() => setShowDeleteModal(true)}
              style={{
                display:'inline-flex', alignItems:'center', justifyContent:'center',
                width:36, height:36, borderRadius:9,
                background:'rgba(255,255,255,.04)',
                border:'1px solid rgba(255,255,255,.08)',
                cursor:'pointer', transition:'all .2s', color:'rgba(255,255,255,.3)',
              }}
              onMouseEnter={e => { e.currentTarget.style.background='rgba(239,68,68,.1)'; e.currentTarget.style.borderColor='rgba(239,68,68,.3)'; e.currentTarget.style.color='#EF4444'; }}
              onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,.04)'; e.currentTarget.style.borderColor='rgba(255,255,255,.08)'; e.currentTarget.style.color='rgba(255,255,255,.3)'; }}
              title="Delete database"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                <path d="M10 11v6M14 11v6"/>
                <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
              </svg>
            </button>
          </div>
        </div>

        {/* ── METRIC CARDS ── */}
        <div className="metric-grid" style={{
          display:'grid', gridTemplateColumns:'repeat(4,1fr)',
          gap:12, marginBottom:16,
        }}>
          {/* Storage */}
          <Panel accent={storageColor} style={{
            padding:'18px 20px',
            animation:'fadeUp .45s ease .08s both',
          }}>
            <div style={{
              fontSize:8.5, letterSpacing:2.5, color:'rgba(255,255,255,.2)',
              textTransform:'uppercase', fontWeight:600, marginBottom:12,
            }}>
              Storage
            </div>
            {!db.max_storage_mb || db.max_storage_mb < 1 ? (
              <div style={{ fontFamily:S, fontSize:26, color:'rgba(255,255,255,.3)' }}>—</div>
            ) : (
              <>
                <div style={{
                  fontFamily:S, fontSize:32, color:'#fff',
                  lineHeight:1, letterSpacing:'-.02em', marginBottom:10,
                }}>
                  {db.storage_mb}
                  <span style={{ fontSize:14, color:'rgba(255,255,255,.3)', fontFamily:F, marginLeft:4 }}>
                    MB
                  </span>
                </div>
                <Bar pct={storagePct} color={storageColor} />
                <div style={{ fontSize:9, color:`${storageColor}70`, marginTop:5, fontFamily:F, fontWeight:600 }}>
                  {storagePct}% of {db.max_storage_mb} MB
                </div>
              </>
            )}
          </Panel>

          {/* Connections */}
          <Panel accent={connColor} style={{
            padding:'18px 20px',
            animation:'fadeUp .45s ease .14s both',
          }}>
            <div style={{
              fontSize:8.5, letterSpacing:2.5, color:'rgba(255,255,255,.2)',
              textTransform:'uppercase', fontWeight:600, marginBottom:12,
            }}>
              Connections
            </div>
            <div style={{
              fontFamily:S, fontSize:32, color:'#fff',
              lineHeight:1, letterSpacing:'-.02em', marginBottom:10,
            }}>
              {db.current_connections}
              <span style={{ fontSize:14, color:'rgba(255,255,255,.3)', fontFamily:F, marginLeft:4 }}>
                / {db.max_connections}
              </span>
            </div>
            <Bar pct={connPct} color={connColor} />
            <div style={{ fontSize:9, color:`${connColor}70`, marginTop:5, fontFamily:F, fontWeight:600 }}>
              {connPct}% capacity
            </div>
          </Panel>

          {/* Region */}
          <Panel accent={VIOLET} style={{
            padding:'18px 20px',
            animation:'fadeUp .45s ease .2s both',
          }}>
            <div style={{
              fontSize:8.5, letterSpacing:2.5, color:'rgba(255,255,255,.2)',
              textTransform:'uppercase', fontWeight:600, marginBottom:12,
            }}>
              Region
            </div>
            <div style={{
              fontFamily:S, fontSize:22, color:'#fff',
              lineHeight:1.2, letterSpacing:'-.02em', marginBottom:6,
            }}>
              {db.region || 'us-east-1'}
            </div>
            <div style={{ fontSize:9, color:`${VIOLET}70`, fontFamily:F, fontWeight:600 }}>
              Production
            </div>
          </Panel>

          {/* Plan */}
          <Panel accent={TEAL} style={{
            padding:'18px 20px',
            animation:'fadeUp .45s ease .26s both',
          }}>
            <div style={{
              fontSize:8.5, letterSpacing:2.5, color:'rgba(255,255,255,.2)',
              textTransform:'uppercase', fontWeight:600, marginBottom:12,
            }}>
              Plan
            </div>
            <div style={{
              fontFamily:S, fontSize:22, color:'#fff',
              lineHeight:1.2, letterSpacing:'-.02em',
              textTransform:'capitalize', marginBottom:6,
            }}>
              {db.plan || 'Free'}
            </div>
            <Link href="/billing" style={{
              fontSize:9, color:`${TEAL}70`, fontFamily:F, fontWeight:700,
              textDecoration:'none', letterSpacing:.8, transition:'color .2s',
            }}
              onMouseEnter={e => e.currentTarget.style.color = TEAL}
              onMouseLeave={e => e.currentTarget.style.color = `${TEAL}70`}
            >
              Upgrade →
            </Link>
          </Panel>
        </div>

        {/* ── TABS ── */}
        <div style={{
          display:'flex', gap:28, marginBottom:18,
          borderBottom:'1px solid rgba(255,255,255,.06)',
          animation:'fadeUp .5s ease .3s both',
        }}>
          {TABS.map(tab => {
            const active = activeTab === tab;
            return (
              <button key={tab} className="tab-btn"
                onClick={() => setActiveTab(tab)}
                style={{
                  color: active ? LIME : 'rgba(255,255,255,.25)',
                  paddingBottom:10, marginBottom:-1,
                  borderBottom:`2px solid ${active ? LIME : 'transparent'}`,
                  transition:'color .2s, border-color .2s',
                }}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            );
          })}
        </div>

        {/* ══ OVERVIEW TAB ══ */}
        {activeTab === 'overview' && (
          <div className="ov-grid" style={{
            display:'grid', gridTemplateColumns:'1fr 300px', gap:14,
            animation:'fadeUp .4s ease both',
          }}>
            {/* Quick actions */}
            <Panel accent={LIME}>
              <div style={{
                padding:'14px 20px', borderBottom:'1px solid rgba(255,255,255,.05)',
                display:'flex', alignItems:'center', gap:9,
              }}>
                <span style={{ fontFamily:S, fontSize:18, color:'#fff' }}>Quick Actions</span>
              </div>
              <div style={{ padding:'16px', display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                <ActionTile
                  href={`/databases/${id}/tables`}
                  label="Tables"
                  sub="View and edit data"
                  color={LIME}
                  icon={c => (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                      stroke={c} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="18" height="18" rx="2"/>
                      <line x1="3" y1="9" x2="21" y2="9"/>
                      <line x1="3" y1="15" x2="21" y2="15"/>
                      <line x1="9" y1="9" x2="9" y2="21"/>
                    </svg>
                  )}
                />
                <ActionTile
                  href={`/databases/${id}/sql`}
                  label="SQL Editor"
                  sub="Run queries"
                  color={TEAL}
                  icon={c => (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                      stroke={c} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="4 17 10 11 4 5"/>
                      <line x1="12" y1="19" x2="20" y2="19"/>
                    </svg>
                  )}
                />
                <ActionTile
                  href={`/databases/${id}/settings`}
                  label="Settings"
                  sub="Configure limits"
                  color={VIOLET}
                  icon={c => (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                      stroke={c} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="3"/>
                      <path d="M19.07 4.93a10 10 0 010 14.14M4.93 4.93a10 10 0 000 14.14"/>
                    </svg>
                  )}
                />
                <ActionTile
                  href={`/databases/${id}/settings`}
                  label="Backups"
                  sub="Restore data"
                  color={ORANGE}
                  icon={c => (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                      stroke={c} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                      <polyline points="17 8 12 3 7 8"/>
                      <line x1="12" y1="3" x2="12" y2="15"/>
                    </svg>
                  )}
                />
              </div>
            </Panel>

            {/* DB Info */}
            <Panel accent={TEAL}>
              <div style={{
                padding:'14px 20px', borderBottom:'1px solid rgba(255,255,255,.05)',
              }}>
                <span style={{ fontFamily:S, fontSize:18, color:'#fff' }}>Database Info</span>
              </div>
              <div>
                {[
                  { label:'ID',       value: db.id,           mono:true  },
                  { label:'Name',     value: db.db_name,      mono:true  },
                  { label:'Type',     value: `PostgreSQL ${db.pg_version || '16'}`, mono:false },
                  { label:'Plan',     value: db.plan || 'Free', mono:false },
                  { label:'Region',   value: db.region || 'us-east-1', mono:false },
                  { label:'Created',  value: new Date(db.created_at).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}), mono:false },
                ].map((row, i) => (
                  <div key={i} className="info-row" style={{ padding:'11px 20px' }}>
                    <div style={{
                      fontSize:8.5, letterSpacing:2, color:'rgba(255,255,255,.18)',
                      textTransform:'uppercase', fontWeight:600, marginBottom:3,
                    }}>
                      {row.label}
                    </div>
                    <div style={{
                      fontSize: row.mono ? 10.5 : 12,
                      color:'rgba(255,255,255,.6)',
                      fontFamily: row.mono ? F : F,
                      letterSpacing: row.mono ? .2 : .3,
                      wordBreak:'break-all',
                      lineHeight:1.4,
                    }}>
                      {row.value}
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        )}

        {/* ══ CONNECTION TAB ══ */}
        {activeTab === 'connection' && (
          <div style={{ animation:'fadeUp .4s ease both' }}>
            <Panel accent={LIME}>
              <div style={{
                padding:'14px 22px', borderBottom:'1px solid rgba(255,255,255,.05)',
                display:'flex', justifyContent:'space-between', alignItems:'center',
              }}>
                <span style={{ fontFamily:S, fontSize:18, color:'#fff' }}>Connection Details</span>
                <div style={{
                  display:'flex', alignItems:'center', gap:6,
                  background:`${LIME}0E`, border:`1px solid ${LIME}22`,
                  borderRadius:100, padding:'3px 10px',
                }}>
                  <span style={{ width:5, height:5, borderRadius:'50%', background:LIME, display:'block' }} />
                  <span style={{ fontSize:8.5, color:LIME, fontWeight:700, letterSpacing:1.5 }}>
                    SSL ENFORCED
                  </span>
                </div>
              </div>

              <div style={{ padding:'22px 22px 10px' }}>
                {/* Connection string */}
                <div style={{ marginBottom:22 }}>
                  <div style={{
                    display:'flex', justifyContent:'space-between',
                    alignItems:'center', marginBottom:8,
                  }}>
                    <span style={{
                      fontSize:8.5, letterSpacing:2.2, color:'rgba(255,255,255,.2)',
                      textTransform:'uppercase', fontWeight:600,
                    }}>
                      Connection String
                    </span>
                    <div style={{ display:'flex', gap:6 }}>
                      <button
                        onClick={() => setShowConnectionString(v => !v)}
                        style={{
                          display:'inline-flex', alignItems:'center', gap:5,
                          background:'rgba(255,255,255,.05)',
                          border:'1px solid rgba(255,255,255,.09)',
                          borderRadius:7, padding:'5px 11px',
                          fontSize:9, fontWeight:700, letterSpacing:1.2,
                          fontFamily:F, color:'rgba(255,255,255,.3)',
                          cursor:'pointer', transition:'all .2s',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,.09)'; e.currentTarget.style.color='rgba(255,255,255,.6)'; }}
                        onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,.05)'; e.currentTarget.style.color='rgba(255,255,255,.3)'; }}
                      >
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
                          stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                          {showConnectionString
                            ? <><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></>
                            : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>
                          }
                        </svg>
                        {showConnectionString ? 'HIDE' : 'REVEAL'}
                      </button>
                      {connectionInfo?.connection_string && (
                        <CopyBtn text={connectionInfo.connection_string} />
                      )}
                    </div>
                  </div>

                  <div style={{
                    background:'rgba(0,0,0,.45)',
                    border:'1px solid rgba(255,255,255,.07)',
                    borderRadius:10, padding:'13px 16px',
                    fontFamily:F, fontSize:11,
                    color: showConnectionString ? TEAL : 'rgba(255,255,255,.4)',
                    letterSpacing:.3, wordBreak:'break-all',
                    lineHeight:1.7, transition:'color .2s',
                    position:'relative',
                  }}>
                    {connectionInfo
                      ? (showConnectionString
                          ? connectionInfo.connection_string
                          : maskedConn)
                      : <span style={{ color:'rgba(255,255,255,.2)' }}>Loading…</span>
                    }
                  </div>
                </div>

                {/* Field grid */}
                {connectionInfo && (
                  <div style={{
                    background:'rgba(255,255,255,.02)',
                    border:'1px solid rgba(255,255,255,.06)',
                    borderRadius:12, overflow:'hidden',
                  }}>
                    {[
                      { label:'Host',     value: connectionInfo.host,     copy:true },
                      { label:'Port',     value: connectionInfo.port,     copy:false },
                      { label:'Database', value: connectionInfo.database, copy:true },
                      { label:'User',     value: connectionInfo.username, copy:true },
                      { label:'Password', value: connectionInfo.password, copy:true, secret:true },
                    ].map((f, i) => (
                      <div key={i} className="conn-field-row" style={{
                        display:'flex', alignItems:'center',
                        justifyContent:'space-between',
                        padding:'12px 18px', gap:12,
                      }}>
                        <div>
                          <div style={{
                            fontSize:8, letterSpacing:2, color:'rgba(255,255,255,.17)',
                            textTransform:'uppercase', fontWeight:600, marginBottom:3,
                          }}>
                            {f.label}
                          </div>
                          <div style={{
                            fontSize:11.5, color:'rgba(255,255,255,.55)',
                            fontFamily:F, letterSpacing:.3,
                          }}>
                            {f.secret ? '••••••••••••' : f.value}
                          </div>
                        </div>
                        {f.copy && f.value && (
                          <CopyBtn text={String(f.value)} label="COPY" />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Framework Snippets */}
                {connectionInfo?.frameworks && (
                  <div style={{ marginTop: 28 }}>
                    <div style={{
                      fontSize: 8.5, letterSpacing: 2.2, color: 'rgba(255,255,255,.2)',
                      textTransform: 'uppercase', fontWeight: 600, marginBottom: 12,
                    }}>
                      Connect with your framework
                    </div>

                    {/* Tab pills */}
                    <div style={{ display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap' }}>
                      {Object.keys(connectionInfo.frameworks).map(fw => (
                        <button
                          key={fw}
                          onClick={() => setActiveFramework(fw)}
                          style={{
                            padding: '5px 14px',
                            borderRadius: 100,
                            border: activeFramework === fw
                              ? `1px solid ${LIME}` : '1px solid rgba(255,255,255,.1)',
                            background: activeFramework === fw
                              ? `${LIME}18` : 'transparent',
                            color: activeFramework === fw
                              ? LIME : 'rgba(255,255,255,.35)',
                            fontSize: 10, fontWeight: 700,
                            letterSpacing: 1, fontFamily: F,
                            cursor: 'pointer', transition: 'all .15s',
                            textTransform: 'capitalize',
                          }}
                        >
                          {fw === 'drizzle' ? 'Drizzle ORM'
                            : fw === 'prisma' ? 'Prisma'
                            : fw === 'sqlalchemy' ? 'SQLAlchemy'
                            : fw}
                        </button>
                      ))}
                    </div>

                    {/* Snippet box */}
                    {connectionInfo.frameworks[activeFramework] && (
                      <div style={{ position: 'relative' }}>
                        <pre style={{
                          margin: 0,
                          padding: '16px 18px',
                          background: 'rgba(0,0,0,.55)',
                          border: '1px solid rgba(255,255,255,.07)',
                          borderRadius: 10,
                          fontFamily: F, fontSize: 11,
                          color: 'rgba(200,255,180,.75)',
                          letterSpacing: .3, lineHeight: 1.8,
                          overflowX: 'auto', whiteSpace: 'pre-wrap',
                          wordBreak: 'break-all',
                        }}>
                          {connectionInfo.frameworks[activeFramework].snippet}
                        </pre>
                        <div style={{ position: 'absolute', top: 10, right: 10 }}>
                          <CopyBtn text={connectionInfo.frameworks[activeFramework].snippet} label="COPY" />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </Panel>
          </div>
        )}

        {/* ══ EXTENSIONS TAB ══ */}
        {activeTab === 'extensions' && (
          <Panel accent={VIOLET} style={{ animation:'fadeUp .4s ease both' }}>
            <div style={{
              padding:'14px 22px', borderBottom:'1px solid rgba(255,255,255,.05)',
              display:'flex', justifyContent:'space-between', alignItems:'center',
            }}>
              <span style={{ fontFamily:S, fontSize:18, color:'#fff' }}>Extensions</span>
              <Link href={`/databases/${id}/extensions`} style={{
                display:'inline-flex', alignItems:'center', gap:6,
                background:`${VIOLET}14`, border:`1px solid ${VIOLET}30`,
                borderRadius:8, padding:'7px 14px',
                fontSize:10, fontWeight:700, letterSpacing:.8,
                fontFamily:F, color:VIOLET, textDecoration:'none',
                transition:'all .2s',
              }}
                onMouseEnter={e => e.currentTarget.style.background=`${VIOLET}24`}
                onMouseLeave={e => e.currentTarget.style.background=`${VIOLET}14`}
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                  stroke={VIOLET} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
                Manage Extensions
              </Link>
            </div>
            <div style={{ padding:'28px 22px', textAlign:'center' }}>
              <div style={{
                width:48, height:48, borderRadius:13,
                background:`${VIOLET}10`, border:`1px solid ${VIOLET}22`,
                display:'flex', alignItems:'center', justifyContent:'center',
                margin:'0 auto 14px',
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                  stroke={VIOLET} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
              </div>
              <div style={{ fontFamily:S, fontSize:18, color:'rgba(255,255,255,.55)', marginBottom:6 }}>
                Manage PostgreSQL extensions
              </div>
              <p style={{
                fontSize:11, color:'rgba(255,255,255,.18)', fontFamily:F,
                lineHeight:1.75, maxWidth:320, margin:'0 auto 22px',
              }}>
                Enable pgvector for AI embeddings, PostGIS for geo data, and more — based on your plan.
              </p>
              <Link href={`/databases/${id}/extensions`} style={{
                display:'inline-flex', alignItems:'center', gap:7,
                padding:'10px 22px',
                background:VIOLET, color:'#fff',
                borderRadius:9, fontSize:11, fontWeight:700,
                letterSpacing:.5, fontFamily:F, textDecoration:'none',
                boxShadow:`0 4px 18px ${VIOLET}22`,
              }}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                  stroke="#fff" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 3l14 9-14 9V3z"/>
                </svg>
                Open Extension Manager
              </Link>
            </div>
          </Panel>
        )}

        {/* ══ BACKUPS TAB ══ */}
        {activeTab === 'backups' && (
          <Panel accent={ORANGE} style={{ animation:'fadeUp .4s ease both' }}>
            <div style={{
              padding:'14px 22px', borderBottom:'1px solid rgba(255,255,255,.05)',
            }}>
              <span style={{ fontFamily:S, fontSize:18, color:'#fff' }}>Automatic Backups</span>
            </div>
            {(!db.plan || db.plan.toLowerCase() === 'free') ? (
              <div style={{ padding:'52px 22px', textAlign:'center' }}>
                <div style={{
                  width:50, height:50, borderRadius:14,
                  background:'rgba(255,255,255,.03)', border:'1px solid rgba(255,255,255,.08)',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  margin:'0 auto 16px',
                }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                    stroke="rgba(255,255,255,.25)" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0110 0v4"/>
                  </svg>
                </div>
                <div style={{ fontFamily:S, fontSize:20, color:'rgba(255,255,255,.4)', marginBottom:8 }}>
                  Backups not available
                </div>
                <p style={{
                  fontSize:11, color:'rgba(255,255,255,.18)', fontFamily:F,
                  lineHeight:1.75, maxWidth:300, margin:'0 auto 24px',
                }}>
                  Automatic backups are available on the Hobby and Pro plans. Upgrade to protect your data.
                </p>
                <a href="/billing" style={{
                  display:'inline-block',
                  padding:'10px 24px',
                  background:LIME, color:'#080808',
                  borderRadius:9, fontSize:11, fontWeight:700,
                  letterSpacing:.8, fontFamily:F, textDecoration:'none',
                }}>
                  UPGRADE PLAN
                </a>
              </div>
            ) : (
              <div style={{ padding:'52px 22px', textAlign:'center' }}>
                <div style={{
                  width:50, height:50, borderRadius:14,
                  background:`${ORANGE}0E`, border:`1px solid ${ORANGE}22`,
                  display:'flex', alignItems:'center', justifyContent:'center',
                  margin:'0 auto 16px',
                }}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                    stroke={ORANGE} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                    <polyline points="17 8 12 3 7 8"/>
                    <line x1="12" y1="3" x2="12" y2="15"/>
                  </svg>
                </div>
                <div style={{ fontFamily:S, fontSize:20, color:'rgba(255,255,255,.5)', marginBottom:6 }}>
                  Daily backups enabled
                </div>
                <p style={{
                  fontSize:11, color:'rgba(255,255,255,.2)', fontFamily:F,
                  lineHeight:1.75, maxWidth:320, margin:'0 auto 20px',
                }}>
                  Backups are created automatically every day.{' '}
                  {db.plan?.toLowerCase() === 'hobby' ? '7-day retention.' : '30-day retention.'}
                </p>
                <div style={{
                  display:'inline-flex', alignItems:'center', gap:8,
                  background:'rgba(255,255,255,.04)',
                  border:'1px solid rgba(255,255,255,.07)',
                  borderRadius:9, padding:'9px 18px',
                }}>
                  <span style={{ fontSize:9.5, color:'rgba(255,255,255,.25)', fontFamily:F, letterSpacing:.5 }}>
                    Last backup
                  </span>
                  <span style={{ fontSize:11, color:'rgba(255,255,255,.5)', fontFamily:F, fontWeight:600 }}>
                    {new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
                  </span>
                </div>
              </div>
            )}
          </Panel>
        )}

      </div>

      {/* ══ DELETE MODAL ══ */}
      {showDeleteModal && (
        <div style={{
          position:'fixed', inset:0,
          background:'rgba(0,0,0,.65)', backdropFilter:'blur(10px)',
          display:'flex', alignItems:'center', justifyContent:'center',
          zIndex:9999, padding:24,
          animation:'fadeIn .2s ease both',
        }}
          onClick={e => { if (e.target === e.currentTarget) setShowDeleteModal(false); }}
        >
          <div style={{
            background:'#0e0e0e',
            border:'1px solid rgba(255,255,255,.08)',
            borderRadius:18, width:'100%', maxWidth:440,
            overflow:'hidden', boxShadow:'0 32px 80px rgba(0,0,0,.7)',
            animation:'fadeUp .3s ease both',
          }}>
            {/* Top accent */}
            <div style={{
              height:1.5,
              background:`linear-gradient(90deg,transparent,${RED}40,transparent)`,
            }} />

            <div style={{ padding:'26px 28px 24px' }}>
              {/* Icon + title */}
              <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:20 }}>
                <div style={{
                  width:42, height:42, borderRadius:'50%',
                  background:'rgba(239,68,68,.1)',
                  border:'1px solid rgba(239,68,68,.22)',
                  display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
                }}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none"
                    stroke={RED} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                    <path d="M10 11v6M14 11v6"/>
                    <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
                  </svg>
                </div>
                <div>
                  <div style={{ fontFamily:S, fontSize:20, color:'#fff', lineHeight:1.1 }}>
                    Delete database
                  </div>
                  <div style={{ fontSize:10, color:'rgba(255,255,255,.22)', fontFamily:F, marginTop:3 }}>
                    This action is permanent and cannot be undone
                  </div>
                </div>
              </div>

              <p style={{
                fontSize:12, color:'rgba(255,255,255,.38)',
                fontFamily:F, lineHeight:1.75, marginBottom:20,
              }}>
                All data in{' '}
                <span style={{ color:'#fff', fontWeight:600 }}>{db.db_name}</span>
                {' '}will be permanently deleted, including tables, rows, and backups.
              </p>

              {/* Confirm input */}
              <div style={{ marginBottom:20 }}>
                <label style={{
                  display:'block', fontSize:9, letterSpacing:2,
                  color:'rgba(255,255,255,.2)', textTransform:'uppercase',
                  fontWeight:600, marginBottom:8,
                }}>
                  Type <span style={{ color:RED }}>{db.db_name}</span> to confirm
                </label>
                <input
                  className="del-input"
                  type="text"
                  placeholder={db.db_name}
                  value={deleteConfirm}
                  onChange={e => setDeleteConfirm(e.target.value)}
                  autoFocus
                />
              </div>

              {/* Buttons */}
              <div style={{ display:'flex', gap:9 }}>
                <button
                  onClick={() => { setShowDeleteModal(false); setDeleteConfirm(''); }}
                  style={{
                    flex:1, padding:'12px 0',
                    background:'rgba(255,255,255,.05)',
                    border:'1px solid rgba(255,255,255,.09)',
                    borderRadius:10, fontSize:11, fontWeight:700,
                    letterSpacing:.5, fontFamily:F,
                    color:'rgba(255,255,255,.4)', cursor:'pointer',
                    transition:'all .2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,.09)'}
                  onMouseLeave={e => e.currentTarget.style.background='rgba(255,255,255,.05)'}
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting || !canDelete}
                  style={{
                    flex:1, padding:'12px 0',
                    background: canDelete ? 'rgba(239,68,68,.15)' : 'rgba(255,255,255,.03)',
                    border:`1px solid ${canDelete ? 'rgba(239,68,68,.4)' : 'rgba(255,255,255,.06)'}`,
                    borderRadius:10, fontSize:11, fontWeight:700,
                    letterSpacing:.5, fontFamily:F,
                    color: canDelete ? RED : 'rgba(255,255,255,.2)',
                    cursor: canDelete && !deleting ? 'pointer' : 'not-allowed',
                    transition:'all .25s',
                    display:'flex', alignItems:'center', justifyContent:'center', gap:7,
                    opacity: deleting ? .6 : 1,
                  }}
                >
                  {deleting ? (
                    <>
                      <div style={{
                        width:11, height:11, borderRadius:'50%',
                        border:`1.5px solid ${RED}44`, borderTop:`1.5px solid ${RED}`,
                        animation:'spin .7s linear infinite',
                      }} />
                      Deleting…
                    </>
                  ) : (
                    <>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                      </svg>
                      Delete permanently
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}