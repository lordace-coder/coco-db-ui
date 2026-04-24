'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useTeamStore } from '@/store';
import { useAuth } from '@/contexts/AuthContext';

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
const roleStyle = (r) => ROLE_CONFIG[r] || { color: 'rgba(255,255,255,.3)', label: r };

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

export default function TeamMembersPage() {
  const { id }            = useParams();
  const { loading: authLoading } = useAuth();
  const { fetchMembers, fetchInvites, inviteMember, removeMember, updateMemberRole, loading, saving } = useTeamStore();

  const [members,      setMembers]      = useState([]);
  const [invites,      setInvites]      = useState([]);
  const [showModal,    setShowModal]    = useState(false);
  const [inviteEmail,  setInviteEmail]  = useState('');
  const [inviteRole,   setInviteRole]   = useState('member');
  const [editingRole,  setEditingRole]  = useState(null);
  const [roleValue,    setRoleValue]    = useState('member');
  const [emailFocus,   setEmailFocus]   = useState(false);

  useEffect(() => {
    if (!authLoading && id) loadData();
  }, [authLoading, id]);

  const loadData = async () => {
    try {
      const [m, inv] = await Promise.all([fetchMembers(id), fetchInvites(id)]);
      setMembers(m);
      setInvites(inv);
    } catch (err) { console.error(err); }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    try {
      await inviteMember(id, inviteEmail, inviteRole);
      setInviteEmail(''); setInviteRole('member'); setShowModal(false);
      await loadData();
    } catch (err) { console.error(err); }
  };

  const handleRemove = async (userId) => {
    try { await removeMember(id, userId); await loadData(); }
    catch (err) { console.error(err); }
  };

  const handleUpdateRole = async (userId) => {
    try { await updateMemberRole(id, userId, roleValue); setEditingRole(null); await loadData(); }
    catch (err) { console.error(err); }
  };

  if (loading && members.length === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 260, gap: 10 }}>
        <div style={{ width: 18, height: 18, border: `2px solid ${LIME}33`, borderTopColor: LIME, borderRadius: '50%', animation: 'spin .8s linear infinite' }} />
        <span style={{ fontSize: 11, color: 'rgba(255,255,255,.25)', fontFamily: F, letterSpacing: 2 }}>LOADING…</span>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  const adminsCount = members.filter(m => m.role === 'admin').length;

  return (
    <>
      <style>{`
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes modalIn{from{opacity:0;transform:translateY(14px) scale(.97)}to{opacity:1;transform:none}}
      `}</style>

      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 28, fontFamily: F }}>
        {[
          { label: 'Teams', href: '/teams' },
          { label: 'Team', href: `/teams/${id}` },
          { label: 'Members', href: null },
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

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 400, color: '#fff', fontFamily: S, letterSpacing: '-.02em', marginBottom: 4 }}>
            Team Members
          </h1>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,.25)', fontFamily: F }}>
            Manage your team and invite collaborators
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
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
        <StatCard label="Members"        value={members.length}            accent={LIME} />
        <StatCard label="Pending Invites" value={invites.length}           accent={ORANGE} />
        <StatCard label="Admins"         value={adminsCount}               accent={VIOLET} />
      </div>

      {/* Active Members */}
      <Panel accent={LIME} style={{ marginBottom: 14 }}>
        <div style={{ padding: '16px 22px 6px', borderBottom: '1px solid rgba(255,255,255,.05)' }}>
          <div style={{ fontSize: 9, letterSpacing: 2.5, fontWeight: 700, fontFamily: F, color: 'rgba(255,255,255,.3)', textTransform: 'uppercase' }}>
            Active Members
          </div>
        </div>

        {members.length === 0 ? (
          <div style={{ padding: '40px 22px', textAlign: 'center' }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 12px',
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                stroke="rgba(255,255,255,.25)" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
              </svg>
            </div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,.25)', fontFamily: F }}>No members yet</div>
          </div>
        ) : (
          <div>
            {members.map((member, i) => {
              const rc = roleStyle(member.role);
              const isEditing = editingRole === member.user_id;
              return (
                <div key={member.user_id} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '14px 22px', gap: 12,
                  borderBottom: i < members.length - 1 ? '1px solid rgba(255,255,255,.04)' : 'none',
                  transition: 'background .15s',
                }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,.02)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  {/* Avatar + info */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                      background: `linear-gradient(135deg,${LIME}30,${TEAL}30)`,
                      border: '1px solid rgba(255,255,255,.1)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 13, fontWeight: 700, fontFamily: F, color: '#fff',
                    }}>
                      {(member.display_name?.[0] || member.email?.[0] || '?').toUpperCase()}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, fontFamily: F, color: 'rgba(255,255,255,.8)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {member.display_name || member.email}
                      </div>
                      <div style={{ fontSize: 10, color: 'rgba(255,255,255,.28)', fontFamily: F, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {member.email}
                      </div>
                    </div>
                  </div>

                  {/* Role + actions */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                    {isEditing ? (
                      <>
                        <select
                          value={roleValue}
                          onChange={e => setRoleValue(e.target.value)}
                          style={{
                            padding: '6px 10px',
                            background: 'rgba(30,24,40,.95)',
                            border: `1px solid ${LIME}40`,
                            borderRadius: 8, outline: 'none',
                            fontSize: 11, fontFamily: F, color: 'rgba(255,255,255,.7)',
                            cursor: 'pointer',
                          }}
                        >
                          <option value="member">Member</option>
                          <option value="admin">Admin</option>
                          <option value="owner">Owner</option>
                        </select>
                        <button
                          onClick={() => handleUpdateRole(member.user_id)}
                          disabled={saving}
                          style={{
                            padding: '6px 12px',
                            background: LIME, border: 'none', borderRadius: 7,
                            fontSize: 10, fontWeight: 700, fontFamily: F,
                            letterSpacing: .8, color: '#080808', cursor: 'pointer',
                          }}
                        >
                          {saving ? '…' : 'SAVE'}
                        </button>
                        <button
                          onClick={() => setEditingRole(null)}
                          style={{
                            padding: '6px 12px',
                            background: 'rgba(255,255,255,.05)',
                            border: '1px solid rgba(255,255,255,.1)',
                            borderRadius: 7, fontSize: 10, fontWeight: 700,
                            fontFamily: F, color: 'rgba(255,255,255,.4)', cursor: 'pointer',
                          }}
                        >
                          CANCEL
                        </button>
                      </>
                    ) : (
                      <>
                        <span style={{
                          fontSize: 9, fontWeight: 700, fontFamily: F, letterSpacing: 1.5,
                          textTransform: 'uppercase', color: rc.color,
                          background: `${rc.color}14`, border: `1px solid ${rc.color}30`,
                          borderRadius: 999, padding: '3px 9px',
                        }}>
                          {rc.label}
                        </span>
                        {member.role !== 'owner' && (
                          <>
                            <button
                              onClick={() => { setEditingRole(member.user_id); setRoleValue(member.role); }}
                              style={{
                                width: 28, height: 28, borderRadius: 7,
                                background: 'rgba(255,255,255,.04)',
                                border: '1px solid rgba(255,255,255,.08)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                cursor: 'pointer', color: 'rgba(255,255,255,.3)',
                                transition: 'all .18s',
                              }}
                              onMouseEnter={e => { e.currentTarget.style.background = `${LIME}12`; e.currentTarget.style.borderColor = `${LIME}30`; e.currentTarget.style.color = LIME; }}
                              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,.04)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,.08)'; e.currentTarget.style.color = 'rgba(255,255,255,.3)'; }}
                            >
                              <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleRemove(member.user_id)}
                              disabled={saving}
                              style={{
                                width: 28, height: 28, borderRadius: 7,
                                background: `${RED}0a`,
                                border: `1px solid ${RED}20`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                cursor: 'pointer', color: RED, transition: 'all .18s',
                              }}
                              onMouseEnter={e => { e.currentTarget.style.background = `${RED}20`; e.currentTarget.style.borderColor = `${RED}50`; }}
                              onMouseLeave={e => { e.currentTarget.style.background = `${RED}0a`; e.currentTarget.style.borderColor = `${RED}20`; }}
                            >
                              <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                                <path d="M10 11v6M14 11v6" />
                              </svg>
                            </button>
                          </>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Panel>

      {/* Pending Invites */}
      {invites.length > 0 && (
        <Panel accent={ORANGE}>
          <div style={{ padding: '16px 22px 6px', borderBottom: '1px solid rgba(255,255,255,.05)' }}>
            <div style={{ fontSize: 9, letterSpacing: 2.5, fontWeight: 700, fontFamily: F, color: 'rgba(255,255,255,.3)', textTransform: 'uppercase' }}>
              Pending Invites
            </div>
          </div>
          <div>
            {invites.map((invite, i) => (
              <div key={invite.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '14px 22px', gap: 12,
                borderBottom: i < invites.length - 1 ? '1px solid rgba(255,255,255,.04)' : 'none',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%',
                    background: `${ORANGE}12`, border: `1px solid ${ORANGE}25`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                      stroke={ORANGE} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,13 2,6" />
                    </svg>
                  </div>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, fontFamily: F, color: 'rgba(255,255,255,.8)' }}>
                      {invite.email}
                    </div>
                    <div style={{ fontSize: 10, color: 'rgba(255,255,255,.28)', fontFamily: F }}>
                      Invited {new Date(invite.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <span style={{
                  fontSize: 9, fontWeight: 700, fontFamily: F, letterSpacing: 1.5,
                  textTransform: 'uppercase', color: ORANGE,
                  background: `${ORANGE}14`, border: `1px solid ${ORANGE}30`,
                  borderRadius: 999, padding: '3px 9px',
                }}>
                  Pending
                </span>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {/* Invite Modal */}
      {showModal && (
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
                onClick={() => { setShowModal(false); setInviteEmail(''); setInviteRole('member'); }}
                style={{
                  width: 28, height: 28, borderRadius: 8,
                  background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', color: 'rgba(255,255,255,.4)', transition: 'all .18s',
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
                  onClick={() => { setShowModal(false); setInviteEmail(''); setInviteRole('member'); }}
                  style={{
                    flex: 1, padding: '11px 0',
                    background: 'rgba(255,255,255,.04)',
                    border: '1px solid rgba(255,255,255,.1)',
                    borderRadius: 10, fontSize: 11, fontWeight: 700,
                    fontFamily: F, letterSpacing: 1,
                    color: 'rgba(255,255,255,.4)', cursor: 'pointer', transition: 'all .2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,.07)'; e.currentTarget.style.color = '#fff'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,.04)'; e.currentTarget.style.color = 'rgba(255,255,255,.4)'; }}
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={saving || !inviteEmail.trim()}
                  style={{
                    flex: 1, padding: '11px 0',
                    background: inviteEmail.trim() ? LIME : `${LIME}30`,
                    border: 'none', borderRadius: 10,
                    fontSize: 11, fontWeight: 700, fontFamily: F, letterSpacing: 1,
                    color: inviteEmail.trim() ? '#080808' : `${LIME}60`,
                    cursor: inviteEmail.trim() && !saving ? 'pointer' : 'not-allowed',
                    transition: 'all .2s',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                  }}
                >
                  {saving ? (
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
