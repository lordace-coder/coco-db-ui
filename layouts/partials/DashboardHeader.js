'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useNotificationStore } from '@/store';
import { useSidebar } from '@/app/(dashboard)/layout';

/* ── DESIGN TOKENS ── */
const LIME   = '#C8FF00';
const TEAL   = '#00FFD1';
const ORANGE = '#F97316';
const F = "'IBM Plex Mono', monospace";
const S = "'Instrument Serif', Georgia, serif";

/* ── NOTIFICATION TYPE META ── */
function getNotifMeta(type) {
  if (type === 'warning') return { color: ORANGE, bg: `${ORANGE}12`, border: `${ORANGE}25` };
  if (type === 'success') return { color: LIME,   bg: `${LIME}0E`,   border: `${LIME}20`   };
  return { color: TEAL, bg: `${TEAL}0E`, border: `${TEAL}20` };
}

/* ── RELATIVE TIME ── */
function relTime(d) {
  const m = Math.floor((Date.now() - new Date(d)) / 60000);
  if (m < 1)  return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function DashboardHeader() {
  const [showUserMenu,      setShowUserMenu]      = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchFocused,     setSearchFocused]     = useState(false);
  const [searchVal,         setSearchVal]         = useState('');

  const menuRef  = useRef(null);
  const notifRef = useRef(null);

  const { user, signOut, loading: authLoading } = useAuth();
  const { setSidebarOpen } = useSidebar() || {};
  const router = useRouter();
  const {
    unreadNotifications,
    fetchUnreadNotifications,
    deleteNotification,
    loading,
  } = useNotificationStore();

  useEffect(() => {
    if (!authLoading) fetchUnreadNotifications().catch(console.error);
  }, [authLoading, fetchUnreadNotifications]);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current  && !menuRef.current.contains(e.target))  setShowUserMenu(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  /* ⌘K shortcut */
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('global-search')?.focus();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  const handleSignOut = async () => {
    setShowUserMenu(false);
    await signOut();
  };

  const displayName = user?.user_metadata?.display_name || user?.email?.split('@')[0] || 'User';
  const avatarLetter = displayName[0]?.toUpperCase() || 'U';
  const unreadCount = unreadNotifications.length;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Instrument+Serif:ital@0;1&display=swap');
        .hdr-icon-btn {
          display: flex; align-items: center; justify-content: center;
          width: 34px; height: 34px; border-radius: 9px;
          background: transparent; border: 1px solid rgba(255,255,255,.07);
          cursor: pointer; transition: all .2s; color: rgba(255,255,255,.35);
          flex-shrink: 0;
        }
        .hdr-icon-btn:hover { background: rgba(255,255,255,.05); border-color: rgba(255,255,255,.12); color: #fff; }
        .hdr-menu-item {
          display: flex; align-items: center; gap: 10px;
          padding: 9px 14px; font-size: 12px; font-weight: 500;
          color: rgba(255,255,255,.45); font-family: ${F};
          cursor: pointer; transition: all .18s; text-decoration: none; border: none;
          background: none; width: 100%; text-align: left;
        }
        .hdr-menu-item:hover { background: rgba(255,255,255,.04) !important; color: #fff !important; }
        .hdr-menu-item.danger:hover { background: rgba(239,68,68,.06) !important; color: #EF4444 !important; }
        .notif-item { transition: background .18s; cursor: default; }
        .notif-item:hover { background: rgba(255,255,255,.025) !important; }
        .search-input::placeholder { color: rgba(255,255,255,.2); }
        .search-input:focus { outline: none; }
      `}</style>

      <header style={{
        position: 'sticky', top: 0, zIndex: 30, height: 58,
        background: 'rgba(8,8,8,.92)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,.05)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 24px', gap: 16, fontFamily: F,
      }}>

        {/* ── LEFT: Hamburger + Search ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>

          {/* Mobile hamburger */}
          <button
            className="hdr-icon-btn hdr-hamburger"
            onClick={() => setSidebarOpen?.(true)}
            aria-label="Open menu"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <line x1="3" y1="6"  x2="21" y2="6"/>
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>

          {/* Search */}
          <div className="hdr-search" style={{
            position: 'relative', flex: 1, maxWidth: 380,
            transition: 'max-width .3s',
          }}>
            {/* Search icon */}
            <svg style={{
              position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
              width: 13, height: 13, color: searchFocused ? LIME : 'rgba(255,255,255,.22)',
              transition: 'color .2s', pointerEvents: 'none',
            }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>

            <input
              id="global-search"
              className="search-input"
              type="text"
              value={searchVal}
              onChange={e => setSearchVal(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              onKeyDown={e => {
                if (e.key === 'Enter' && searchVal.trim()) {
                  router.push(`/databases?search=${encodeURIComponent(searchVal.trim())}`);
                  setSearchVal('');
                  e.currentTarget.blur();
                }
                if (e.key === 'Escape') { setSearchVal(''); e.currentTarget.blur(); }
              }}
              placeholder="Search databases… (Enter to go)"
              style={{
                width: '100%', height: 34,
                paddingLeft: 34, paddingRight: 52,
                background: searchFocused ? 'rgba(200,255,0,.04)' : 'rgba(255,255,255,.03)',
                border: `1px solid ${searchFocused ? `${LIME}30` : 'rgba(255,255,255,.07)'}`,
                borderRadius: 9, fontSize: 11, color: '#fff',
                fontFamily: F, transition: 'all .25s',
                boxShadow: searchFocused ? `0 0 0 3px ${LIME}08` : 'none',
              }}
            />

            {/* ⌘K badge */}
            <div style={{
              position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
              display: 'flex', alignItems: 'center', gap: 2,
              padding: '2px 6px', background: 'rgba(255,255,255,.05)',
              border: '1px solid rgba(255,255,255,.08)', borderRadius: 5,
              fontSize: 9, color: 'rgba(255,255,255,.25)', fontFamily: F,
              pointerEvents: 'none',
            }}>
              <span>⌘</span><span>K</span>
            </div>
          </div>
        </div>

        {/* ── RIGHT: Actions + User ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>

          {/* Docs */}
          <a href="https://docs.cocodb.io" target="_blank" rel="noreferrer">
            <button className="hdr-icon-btn" title="Documentation">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
              </svg>
            </button>
          </a>

          {/* Divider */}
          <div style={{ width: 1, height: 22, background: 'rgba(255,255,255,.07)', margin: '0 4px' }}/>

          {/* Notifications */}
          <div ref={notifRef} style={{ position: 'relative' }}>
            <button
              className="hdr-icon-btn"
              onClick={() => { setShowNotifications(p => !p); setShowUserMenu(false); }}
              style={{ position: 'relative' }}
              title="Notifications"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
              {unreadCount > 0 && (
                <span style={{
                  position: 'absolute', top: 5, right: 5,
                  width: 7, height: 7, borderRadius: '50%',
                  background: ORANGE, boxShadow: `0 0 6px ${ORANGE}`,
                  border: '1.5px solid #080808',
                }}/>
              )}
            </button>

            {showNotifications && (
              <div style={{
                position: 'absolute', right: 0, top: 'calc(100% + 8px)',
                width: 320, background: '#0f0f0f',
                border: '1px solid rgba(255,255,255,.08)', borderRadius: 14,
                boxShadow: '0 24px 60px rgba(0,0,0,.7)',
                overflow: 'hidden', zIndex: 999,
                animation: 'dropIn .2s cubic-bezier(.16,1,.3,1)',
              }}>
                {/* Header */}
                <div style={{
                  padding: '13px 16px', borderBottom: '1px solid rgba(255,255,255,.05)',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}>
                  <span style={{ fontFamily: S, fontSize: 16, color: '#fff', fontWeight: 400 }}>Notifications</span>
                  {unreadCount > 0 && (
                    <span style={{
                      fontSize: 9, fontWeight: 700, letterSpacing: 1,
                      background: `${ORANGE}18`, border: `1px solid ${ORANGE}30`,
                      color: ORANGE, borderRadius: 100, padding: '2px 8px', fontFamily: F,
                    }}>{unreadCount} new</span>
                  )}
                </div>

                {/* Items */}
                <div style={{ maxHeight: 280, overflowY: 'auto' }}>
                  {unreadCount === 0 ? (
                    <div style={{ padding: '32px 16px', textAlign: 'center' }}>
                      <div style={{
                        width: 36, height: 36, borderRadius: '50%',
                        background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.07)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px',
                      }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                        </svg>
                      </div>
                      <div style={{ fontSize: 12, color: 'rgba(255,255,255,.35)', fontFamily: S }}>All clear</div>
                      <div style={{ fontSize: 10, color: 'rgba(255,255,255,.16)', fontFamily: F, marginTop: 3 }}>No new notifications</div>
                    </div>
                  ) : unreadNotifications.map((n, i) => {
                    const meta = getNotifMeta(n.type);
                    return (
                      <div key={n.id} className="notif-item" style={{
                        padding: '12px 16px', borderBottom: i < unreadCount - 1 ? '1px solid rgba(255,255,255,.04)' : 'none',
                        display: 'flex', gap: 10, alignItems: 'flex-start',
                      }}>
                        <div style={{
                          width: 26, height: 26, borderRadius: '50%',
                          background: meta.bg, border: `1px solid ${meta.border}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1,
                        }}>
                          {n.type === 'warning'
                            ? <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={meta.color} strokeWidth={2} strokeLinecap="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                            : <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={meta.color} strokeWidth={2.5} strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                          }
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,.7)', fontFamily: F, marginBottom: 2 }}>{n.title}</div>
                          <div style={{ fontSize: 10, color: 'rgba(255,255,255,.3)', fontFamily: F, lineHeight: 1.5 }}>{n.message}</div>
                          {n.created_at && (
                            <div style={{ fontSize: 9, color: 'rgba(255,255,255,.16)', fontFamily: F, marginTop: 4 }}>{relTime(n.created_at)}</div>
                          )}
                        </div>
                        <button
                          onClick={() => deleteNotification(n.id)}
                          disabled={loading}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,.18)', padding: '2px', flexShrink: 0, transition: 'color .15s' }}
                          onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,.5)'}
                          onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,.18)'}
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Footer */}
                <div style={{ padding: '11px 16px', borderTop: '1px solid rgba(255,255,255,.05)' }}>
                  <Link href="/activity" style={{ fontSize: 10, color: LIME, textDecoration: 'none', fontWeight: 700, letterSpacing: .8, fontFamily: F }}>
                    View all activity →
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Divider */}
          <div style={{ width: 1, height: 22, background: 'rgba(255,255,255,.07)', margin: '0 4px' }}/>

          {/* User menu */}
          <div ref={menuRef} style={{ position: 'relative' }}>
            <button
              onClick={() => { setShowUserMenu(p => !p); setShowNotifications(false); }}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '5px 8px 5px 5px', borderRadius: 9,
                background: showUserMenu ? 'rgba(255,255,255,.06)' : 'transparent',
                border: `1px solid ${showUserMenu ? 'rgba(255,255,255,.1)' : 'rgba(255,255,255,.07)'}`,
                cursor: 'pointer', transition: 'all .2s',
              }}
              onMouseEnter={e => { if (!showUserMenu) { e.currentTarget.style.background = 'rgba(255,255,255,.04)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,.1)'; }}}
              onMouseLeave={e => { if (!showUserMenu) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'rgba(255,255,255,.07)'; }}}
            >
              {/* Avatar */}
              <div style={{
                width: 26, height: 26, borderRadius: '50%',
                background: `linear-gradient(135deg,${LIME}50,${TEAL}50)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 700, color: '#080808', fontFamily: F, flexShrink: 0,
              }}>
                {avatarLetter}
              </div>
              <span style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,.6)', fontFamily: F, maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {displayName}
              </span>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
                style={{ transform: showUserMenu ? 'rotate(180deg)' : 'none', transition: 'transform .2s', flexShrink: 0 }}>
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </button>

            {showUserMenu && (
              <div style={{
                position: 'absolute', right: 0, top: 'calc(100% + 8px)',
                width: 220, background: '#0f0f0f',
                border: '1px solid rgba(255,255,255,.08)', borderRadius: 13,
                boxShadow: '0 24px 60px rgba(0,0,0,.7)',
                overflow: 'hidden', zIndex: 999,
                animation: 'dropIn .2s cubic-bezier(.16,1,.3,1)',
              }}>
                {/* Profile header */}
                <div style={{ padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,.05)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                      width: 34, height: 34, borderRadius: '50%',
                      background: `linear-gradient(135deg,${LIME}50,${TEAL}50)`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 13, fontWeight: 700, color: '#080808', fontFamily: F, flexShrink: 0,
                    }}>{avatarLetter}</div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#fff', fontFamily: F, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{displayName}</div>
                      <div style={{ fontSize: 9, color: 'rgba(255,255,255,.25)', fontFamily: F, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 1 }}>{user?.email}</div>
                    </div>
                  </div>
                </div>

                {/* Menu items */}
                <div style={{ padding: '6px 0' }}>
                  <Link href="/settings" className="hdr-menu-item" style={{ textDecoration: 'none' }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 0-14.14 0M4.93 19.07a10 10 0 0 0 14.14 0M2 12h2M20 12h2M12 2v2M12 20v2"/>
                    </svg>
                    Settings
                  </Link>
                  <Link href="/billing" className="hdr-menu-item" style={{ textDecoration: 'none' }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                      <rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/>
                    </svg>
                    Billing
                  </Link>
                  <Link href="https://docs.cocodb.io" className="hdr-menu-item" style={{ textDecoration: 'none' }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
                    </svg>
                    Help & Docs
                  </Link>
                </div>

                <div style={{ borderTop: '1px solid rgba(255,255,255,.05)', padding: '6px 0' }}>
                  <button onClick={handleSignOut} className="hdr-menu-item danger" style={{ color: 'rgba(239,68,68,.6)' }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                      <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
                    </svg>
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <style>{`
          @keyframes dropIn {
            from { opacity: 0; transform: translateY(-6px) scale(.98); }
            to   { opacity: 1; transform: none; }
          }
          .hdr-hamburger { display: none; }
          @media (max-width: 1023px) {
            .hdr-hamburger { display: flex !important; }
            .hdr-search    { display: none  !important; }
          }
        `}</style>
      </header>
    </>
  );
}