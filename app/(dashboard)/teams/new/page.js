'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { teamsApi } from '@lib/api';

const LIME = '#C8FF00';
const TEAL = '#00FFD1';
const RED  = '#EF4444';
const F    = "'IBM Plex Mono', monospace";
const S    = "'Instrument Serif', Georgia, serif";

function Field({ label, hint, children }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 8 }}>
        <label style={{
          fontSize: 10, fontWeight: 700, fontFamily: F,
          letterSpacing: 1.5, textTransform: 'uppercase',
          color: 'rgba(255,255,255,.4)',
        }}>
          {label}
        </label>
        {hint && (
          <span style={{ fontSize: 10, color: 'rgba(255,255,255,.2)', fontFamily: F }}>
            ({hint})
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

export default function NewTeamPage() {
  const [name,        setName]        = useState('');
  const [description, setDescription] = useState('');
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState('');
  const [nameFocus,   setNameFocus]   = useState(false);
  const [descFocus,   setDescFocus]   = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setError('');
    setLoading(true);
    try {
      const team = await teamsApi.create(name, description);
      router.push(`/teams/${team.id}`);
    } catch (err) {
      setError(err.detail || 'Failed to create team');
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} @keyframes modalIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}`}</style>

      <div style={{ maxWidth: 520 }}>

        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 28, fontFamily: F }}>
          {[
            { label: 'Teams', href: '/teams' },
            { label: 'New Team', href: null },
          ].map((c, i, arr) => (
            <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              {c.href ? (
                <Link href={c.href} style={{
                  fontSize: 10, color: 'rgba(255,255,255,.28)', textDecoration: 'none',
                  letterSpacing: 1.5, textTransform: 'uppercase', fontWeight: 600,
                }}
                  onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,.7)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,.28)'}
                >
                  {c.label}
                </Link>
              ) : (
                <span style={{
                  fontSize: 10, color: 'rgba(255,255,255,.65)',
                  letterSpacing: 1.5, textTransform: 'uppercase', fontWeight: 600,
                }}>
                  {c.label}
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

        {/* Card */}
        <div style={{
          background: 'rgba(255,255,255,.04)',
          border: '1px solid rgba(255,255,255,.08)',
          borderRadius: 20, overflow: 'hidden', position: 'relative',
        }}>
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: 1.5,
            background: `linear-gradient(90deg,transparent,${LIME}28,transparent)`,
          }} />

          <div style={{ padding: '32px 28px 28px' }}>

            {/* Icon + title */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, marginBottom: 28 }}>
              <div style={{
                width: 52, height: 52, borderRadius: 14,
                background: `${LIME}12`, border: `1px solid ${LIME}25`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                  stroke={LIME} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
                </svg>
              </div>
              <h1 style={{
                fontSize: 18, fontWeight: 400, color: '#fff',
                fontFamily: S, letterSpacing: '-.02em',
              }}>
                Create New Team
              </h1>
              <p style={{ fontSize: 11, color: 'rgba(255,255,255,.3)', fontFamily: F, textAlign: 'center' }}>
                Invite members and share databases with your team
              </p>
            </div>

            {/* Error */}
            {error && (
              <div style={{
                marginBottom: 20, padding: '11px 14px',
                background: `${RED}12`, border: `1px solid ${RED}30`,
                borderRadius: 10, fontSize: 11, fontFamily: F,
                color: RED, lineHeight: 1.5,
              }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginBottom: 20 }}>

                <Field label="Team Name">
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    onFocus={() => setNameFocus(true)}
                    onBlur={() => setNameFocus(false)}
                    placeholder="My Team"
                    required
                    style={{
                      width: '100%', padding: '10px 14px',
                      background: 'rgba(255,255,255,.04)',
                      border: `1px solid ${nameFocus ? `${LIME}50` : 'rgba(255,255,255,.1)'}`,
                      borderRadius: 10, outline: 'none',
                      fontSize: 12, fontFamily: F, color: '#fff',
                      boxShadow: nameFocus ? `0 0 0 3px ${LIME}12` : 'none',
                      transition: 'all .2s', boxSizing: 'border-box',
                    }}
                  />
                </Field>

                <Field label="Description" hint="optional">
                  <textarea
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    onFocus={() => setDescFocus(true)}
                    onBlur={() => setDescFocus(false)}
                    placeholder="What does this team work on?"
                    rows={3}
                    style={{
                      width: '100%', padding: '10px 14px',
                      background: 'rgba(255,255,255,.04)',
                      border: `1px solid ${descFocus ? `${LIME}50` : 'rgba(255,255,255,.1)'}`,
                      borderRadius: 10, outline: 'none', resize: 'none',
                      fontSize: 12, fontFamily: F, color: '#fff',
                      boxShadow: descFocus ? `0 0 0 3px ${LIME}12` : 'none',
                      transition: 'all .2s', boxSizing: 'border-box',
                    }}
                  />
                </Field>
              </div>

              {/* Feature bullets */}
              <div style={{
                padding: '14px 16px', marginBottom: 22,
                background: 'rgba(255,255,255,.03)',
                border: '1px solid rgba(255,255,255,.06)',
                borderRadius: 12,
              }}>
                <div style={{
                  fontSize: 9, letterSpacing: 2, fontWeight: 700,
                  color: 'rgba(255,255,255,.25)', fontFamily: F,
                  textTransform: 'uppercase', marginBottom: 10,
                }}>
                  Team Features
                </div>
                {[
                  'Share databases with team members',
                  'Role-based access control (Admin, Member)',
                  'Invite members via email',
                ].map((f, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    marginBottom: i < 2 ? 7 : 0,
                  }}>
                    <div style={{
                      width: 14, height: 14, borderRadius: '50%',
                      background: `${TEAL}18`, border: `1px solid ${TEAL}30`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}>
                      <svg width="7" height="7" viewBox="0 0 24 24" fill="none"
                        stroke={TEAL} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                    <span style={{ fontSize: 11, color: 'rgba(255,255,255,.4)', fontFamily: F }}>
                      {f}
                    </span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="submit"
                  disabled={loading || !name.trim()}
                  style={{
                    flex: 1, padding: '12px 0',
                    background: name.trim() ? LIME : `${LIME}30`,
                    border: 'none', borderRadius: 10,
                    fontSize: 11, fontWeight: 700, fontFamily: F,
                    letterSpacing: 1, color: name.trim() ? '#080808' : `${LIME}60`,
                    cursor: name.trim() && !loading ? 'pointer' : 'not-allowed',
                    transition: 'all .2s',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                  }}
                >
                  {loading ? (
                    <>
                      <div style={{
                        width: 12, height: 12,
                        border: '2px solid rgba(0,0,0,.3)',
                        borderTopColor: '#080808', borderRadius: '50%',
                        animation: 'spin .8s linear infinite',
                      }} />
                      CREATING…
                    </>
                  ) : 'CREATE TEAM'}
                </button>
                <Link href="/teams" style={{ textDecoration: 'none', flex: 1 }}>
                  <button
                    type="button"
                    style={{
                      width: '100%', padding: '12px 0',
                      background: 'rgba(255,255,255,.04)',
                      border: '1px solid rgba(255,255,255,.1)',
                      borderRadius: 10, fontSize: 11, fontWeight: 700,
                      fontFamily: F, letterSpacing: 1,
                      color: 'rgba(255,255,255,.4)', cursor: 'pointer',
                      transition: 'all .2s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,.07)'; e.currentTarget.style.color = '#fff'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,.04)'; e.currentTarget.style.color = 'rgba(255,255,255,.4)'; }}
                  >
                    CANCEL
                  </button>
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
