'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { teamsApi } from '@lib/api';

const LIME   = '#C8FF00';
const TEAL   = '#00FFD1';
const VIOLET = '#A78BFA';
const ORANGE = '#F97316';
const RED    = '#EF4444';
const F      = "'IBM Plex Mono', monospace";
const S      = "'Instrument Serif', Georgia, serif";

const ROLE_CONFIG = {
  owner:  { color: VIOLET, label: 'Owner'  },
  admin:  { color: ORANGE, label: 'Admin'  },
  member: { color: TEAL,   label: 'Member' },
};
const role = (r) => ROLE_CONFIG[r] || { color: 'rgba(255,255,255,.3)', label: r };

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

function StatCard({ label, value, accent = LIME }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,.04)',
      border: '1px solid rgba(255,255,255,.08)',
      borderRadius: 14, padding: '16px 18px', position: 'relative', overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 1.5,
        background: `linear-gradient(90deg,transparent,${accent}25,transparent)`,
      }} />
      <div style={{ fontSize: 9, letterSpacing: 2.5, fontWeight: 700, fontFamily: F, color: 'rgba(255,255,255,.25)', textTransform: 'uppercase', marginBottom: 8 }}>
        {label}
      </div>
      <div style={{ fontSize: 26, fontFamily: S, color: '#fff', lineHeight: 1, letterSpacing: '-.02em' }}>
        {value}
      </div>
    </div>
  );
}

function Breadcrumb({ team }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 28, fontFamily: F }}>
      {[
        { label: 'Teams', href: '/teams' },
        { label: team?.name || '…', href: null },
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
            <span style={{ fontSize: 10, color: 'rgba(255,255,255,.65)', letterSpacing: 1.5, textTransform: 'uppercase', fontWeight: 600 }}>
              {c.label}
            </span>
          )}
          {i < arr.length - 1 && (
            <svg width="8" height="8" viewBox="0 0 24 24" fill="none"
              stroke="rgba(255,255,255,.18)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}

export default function TeamDetailPage() {
  const { id } = useParams();
  const [team,      setTeam]      = useState(null);
  const [members,   setMembers]   = useState([]);
  const [databases, setDatabases] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [activeTab, setActiveTab] = useState('members');

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail,     setInviteEmail]     = useState('');
  const [inviteRole,      setInviteRole]      = useState('member');
  const [inviting,        setInviting]        = useState(false);
  const [emailFocus,      setEmailFocus]      = useState(false);

  useEffect(() => { loadTeam(); }, [id]);

  const loadTeam = async () => {
    try {
      const [teamData, membersData, dbsData] = await Promise.all([
        teamsApi.get(id),
        teamsApi.listMembers(id),
        teamsApi.listDatabases(id),
      ]);
      setTeam(teamData);
      setMembers(membersData || []);
      setDatabases(dbsData || []);
    } catch (err) {
      console.error('Failed to load team:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setInviting(true);
    try {
      await teamsApi.inviteMember(id, inviteEmail, inviteRole);
      setShowInviteModal(false);
      setInviteEmail('');
      setInviteRole('member');
      loadTeam();
    } catch (err) {
      console.error('Failed to invite member:', err);
    } finally {
      setInviting(false);
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!confirm('Remove this member?')) return;
    try { await teamsApi.removeMember(id, userId); loadTeam(); }
    catch (err) { console.error('Failed to remove member:', err); }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 260, gap: 10 }}>
        <div style={{ width: 18, height: 18, border: `2px solid ${LIME}33`, borderTopColor: LIME, borderRadius: '50%', animation: 'spin .8s linear infinite' }} />
        <span style={{ fontSize: 11, color: 'rgba(255,255,255,.25)', fontFamily: F, letterSpacing: 2 }}>LOADING…</span>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  if (!team) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <div style={{ fontSize: 13, color: 'rgba(255,255,255,.4)', fontFamily: F, marginBottom: 16 }}>Team not found</div>
        <Link href="/teams" style={{ fontSize: 11, color: LIME, fontFamily: F, letterSpacing: 1, textDecoration: 'none' }}>← Back to teams</Link>
      </div>
    );
  }

  const teamColors = [LIME, TEAL, VIOLET, ORANGE];
  const accent = teamColors[team.name.charCodeAt(0) % teamColors.length];

  const TABS = [
    { id: 'members',   label: `Members (${members.length})` },
    { id: 'databases', label: `Databases (${databases.length})` },
  ];

  return (
    <>
      <style>{`
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes modalIn{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}
      `}</style>

      <Breadcrumb team={team} />

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 14,
            background: `${accent}18`, border: `1px solid ${accent}30`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 20, fontWeight: 700, fontFamily: F, color: accent, flexShrink: 0,
          }}>
            {team.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 400, color: '#fff', fontFamily: S, letterSpacing: '-.02em', marginBottom: 2 }}>
              {team.name}
            </h1>
            {team.description && (
              <p style={{ fontSize: 11, color: 'rgba(255,255,255,.3)', fontFamily: F }}>{team.description}</p>
            )}
          </div>
        </div>
        <button
          onClick={() => setShowInviteModal(true)}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 7,
            padding: '10px 18px', background: LIME, border: 'none', borderRadius: 10,
            fontSize: 11, fontWeight: 700, fontFamily: F, letterSpacing: .8,
            color: '#080808', cursor: 'pointer',
            boxShadow: `0 8px 24px -8px ${LIME}60`,
            transition: 'background .2s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#d4f500'}
          onMouseLeave={e => e.currentTarget.style.background = LIME}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
            stroke="#080808" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
            <circle cx="8.5" cy="7" r="4" />
            <line x1="20" y1="8" x2="20" y2="14" />
            <line x1="23" y1="11" x2="17" y2="11" />
          </svg>
          Invite Member
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 20 }}>
        <StatCard label="Members"          value={`${members.length} / ${team.max_members}`} accent={LIME} />
        <StatCard label="Shared Databases" value={databases.length}                          accent={TEAL} />
        <StatCard label="Created"          value={new Date(team.created_at).toLocaleDateString()} accent={VIOLET} />
      </div>

      {/* Tabs + content */}
      <Panel accent={accent}>
        {/* Tab bar */}
        <div style={{
          display: 'flex', borderBottom: '1px solid rgba(255,255,255,.06)',
          padding: '0 22px',
        }}>
          {TABS.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
              padding: '14px 0', marginRight: 24,
              fontSize: 11, fontWeight: 700, fontFamily: F, letterSpacing: .5,
              color: activeTab === tab.id ? '#fff' : 'rgba(255,255,255,.28)',
              background: 'none', border: 'none', borderBottom: `2px solid ${activeTab === tab.id ? accent : 'transparent'}`,
              cursor: 'pointer', transition: 'all .18s',
            }}>
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ padding: '20px 22px' }}>
          {/* Members tab */}
          {activeTab === 'members' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {members.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 0' }}>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,.25)', fontFamily: F }}>No members yet</div>
                </div>
              ) : members.map(member => {
                const rc = role(member.role);
                return (
                  <div key={member.id} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '12px 14px', borderRadius: 12, gap: 12,
                    background: 'rgba(255,255,255,.03)',
                    border: '1px solid rgba(255,255,255,.06)',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <div style={{
                        width: 36, height: 36, borderRadius: '50%',
                        background: `${accent}18`, border: `1px solid ${accent}25`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 13, fontWeight: 700, fontFamily: F, color: accent, flexShrink: 0,
                      }}>
                        {(member.user_name?.[0] || member.user_email?.[0] || '?').toUpperCase()}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, fontFamily: F, color: 'rgba(255,255,255,.8)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {member.user_name || 'User'}
                        </div>
                        <div style={{ fontSize: 10, color: 'rgba(255,255,255,.28)', fontFamily: F, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {member.user_email}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                      <span style={{
                        fontSize: 9, fontWeight: 700, fontFamily: F, letterSpacing: 1.5,
                        textTransform: 'uppercase', color: rc.color,
                        background: `${rc.color}14`, border: `1px solid ${rc.color}30`,
                        borderRadius: 999, padding: '3px 9px',
                      }}>
                        {rc.label}
                      </span>
                      {member.role !== 'owner' && (
                        <button
                          onClick={() => handleRemoveMember(member.user_id)}
                          style={{
                            background: `${RED}10`, border: `1px solid ${RED}25`,
                            borderRadius: 7, padding: '5px 10px',
                            fontSize: 9, fontWeight: 700, fontFamily: F,
                            letterSpacing: 1, color: RED, cursor: 'pointer',
                            transition: 'all .18s',
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = `${RED}22`; e.currentTarget.style.borderColor = `${RED}50`; }}
                          onMouseLeave={e => { e.currentTarget.style.background = `${RED}10`; e.currentTarget.style.borderColor = `${RED}25`; }}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Databases tab */}
          {activeTab === 'databases' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {databases.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 0' }}>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,.25)', fontFamily: F, marginBottom: 12 }}>
                    No databases shared with this team
                  </div>
                  <Link href="/databases" style={{
                    fontSize: 10, color: LIME, fontFamily: F,
                    fontWeight: 700, letterSpacing: 1, textDecoration: 'none',
                  }}>
                    Share a database →
                  </Link>
                </div>
              ) : databases.map(db => {
                const perms = [
                  db.can_write  && { label: 'Write',  color: TEAL },
                  db.can_delete && { label: 'Delete', color: RED  },
                  !db.can_write && !db.can_delete && { label: 'Read', color: 'rgba(255,255,255,.3)' },
                ].filter(Boolean);
                return (
                  <Link key={db.database_id} href={`/databases/${db.database_id}`} style={{ textDecoration: 'none' }}>
                    <div style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '12px 14px', borderRadius: 12, gap: 12,
                      background: 'rgba(255,255,255,.03)',
                      border: '1px solid rgba(255,255,255,.06)',
                      transition: 'all .18s', cursor: 'pointer',
                    }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,.06)'; e.currentTarget.style.borderColor = `${LIME}25`; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,.03)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,.06)'; }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 34, height: 34, borderRadius: 9,
                          background: `${LIME}12`, border: `1px solid ${LIME}22`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                        }}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                            stroke={LIME} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                            <ellipse cx="12" cy="5" rx="9" ry="3" />
                            <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
                            <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
                          </svg>
                        </div>
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 600, fontFamily: F, color: 'rgba(255,255,255,.8)' }}>
                            {db.db_name}
                          </div>
                          <div style={{ display: 'flex', gap: 5, marginTop: 3 }}>
                            {perms.map(p => (
                              <span key={p.label} style={{
                                fontSize: 8, fontWeight: 700, fontFamily: F, letterSpacing: 1,
                                color: p.color, background: `${p.color}14`,
                                border: `1px solid ${p.color}25`,
                                borderRadius: 5, padding: '1px 6px',
                              }}>
                                {p.label.toUpperCase()}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <svg width="9" height="9" viewBox="0 0 24 24" fill="none"
                        stroke="rgba(255,255,255,.2)" strokeWidth={2.5}
                        strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </Panel>

      {/* Invite Modal */}
      {showInviteModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 999,
          background: 'rgba(0,0,0,.72)', backdropFilter: 'blur(10px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 20px',
        }}>
          <div style={{
            width: '100%', maxWidth: 440,
            background: 'rgba(18,14,24,.96)',
            border: `1px solid ${LIME}25`,
            borderRadius: 20, padding: '28px 28px 24px',
            position: 'relative',
            animation: 'modalIn .3s cubic-bezier(.16,1,.3,1)',
            boxShadow: '0 40px 100px -20px rgba(0,0,0,.8)',
          }}>
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, height: 1.5,
              background: `linear-gradient(90deg,transparent,${LIME}45,transparent)`,
              borderRadius: '20px 20px 0 0',
            }} />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
              <div>
                <h3 style={{ fontSize: 14, fontWeight: 700, fontFamily: F, color: '#fff', letterSpacing: .3 }}>
                  Invite Team Member
                </h3>
                <p style={{ fontSize: 10, color: 'rgba(255,255,255,.28)', fontFamily: F, marginTop: 2 }}>
                  They'll receive an invite via email
                </p>
              </div>
              <button
                onClick={() => { setShowInviteModal(false); setInviteEmail(''); setInviteRole('member'); }}
                style={{
                  width: 28, height: 28, borderRadius: 8,
                  background: 'rgba(255,255,255,.06)',
                  border: '1px solid rgba(255,255,255,.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', color: 'rgba(255,255,255,.4)',
                  transition: 'all .18s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,.1)'; e.currentTarget.style.color = '#fff'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,.06)'; e.currentTarget.style.color = 'rgba(255,255,255,.4)'; }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleInvite}>
              <div style={{ marginBottom: 14 }}>
                <label style={{
                  display: 'block', fontSize: 10, fontWeight: 700, fontFamily: F,
                  letterSpacing: 1.5, textTransform: 'uppercase',
                  color: 'rgba(255,255,255,.35)', marginBottom: 7,
                }}>
                  Email Address
                </label>
                <input
                  type="email" required value={inviteEmail}
                  onChange={e => setInviteEmail(e.target.value)}
                  onFocus={() => setEmailFocus(true)}
                  onBlur={() => setEmailFocus(false)}
                  placeholder="colleague@example.com"
                  style={{
                    width: '100%', padding: '10px 14px',
                    background: 'rgba(255,255,255,.04)',
                    border: `1px solid ${emailFocus ? `${LIME}50` : 'rgba(255,255,255,.1)'}`,
                    borderRadius: 10, outline: 'none',
                    fontSize: 12, fontFamily: F, color: '#fff',
                    boxShadow: emailFocus ? `0 0 0 3px ${LIME}12` : 'none',
                    transition: 'all .2s', boxSizing: 'border-box',
                  }}
                />
              </div>

              <div style={{ marginBottom: 22 }}>
                <label style={{
                  display: 'block', fontSize: 10, fontWeight: 700, fontFamily: F,
                  letterSpacing: 1.5, textTransform: 'uppercase',
                  color: 'rgba(255,255,255,.35)', marginBottom: 7,
                }}>
                  Role
                </label>
                <select
                  value={inviteRole}
                  onChange={e => setInviteRole(e.target.value)}
                  style={{
                    width: '100%', padding: '10px 14px',
                    background: 'rgba(30,24,40,.95)',
                    border: '1px solid rgba(255,255,255,.1)',
                    borderRadius: 10, outline: 'none',
                    fontSize: 12, fontFamily: F, color: 'rgba(255,255,255,.7)',
                    boxSizing: 'border-box', cursor: 'pointer',
                  }}
                >
                  <option value="member">Member — Can view and edit</option>
                  <option value="admin">Admin — Can manage team</option>
                </select>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,.2)', fontFamily: F, marginTop: 6 }}>
                  Admins can manage members and settings.
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => { setShowInviteModal(false); setInviteEmail(''); setInviteRole('member'); }}
                  style={{
                    flex: 1, padding: '11px 0',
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
                <button
                  type="submit"
                  disabled={inviting || !inviteEmail.trim()}
                  style={{
                    flex: 1, padding: '11px 0',
                    background: inviteEmail.trim() ? LIME : `${LIME}30`,
                    border: 'none', borderRadius: 10,
                    fontSize: 11, fontWeight: 700, fontFamily: F, letterSpacing: 1,
                    color: inviteEmail.trim() ? '#080808' : `${LIME}60`,
                    cursor: inviteEmail.trim() && !inviting ? 'pointer' : 'not-allowed',
                    transition: 'all .2s',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                  }}
                >
                  {inviting ? (
                    <>
                      <div style={{
                        width: 12, height: 12,
                        border: '2px solid rgba(0,0,0,.3)',
                        borderTopColor: '#080808', borderRadius: '50%',
                        animation: 'spin .8s linear infinite',
                      }} />
                      SENDING…
                    </>
                  ) : 'SEND INVITE'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
