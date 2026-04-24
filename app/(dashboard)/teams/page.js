'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTeamStore } from '@/store';
import { useAuth } from '@/contexts/AuthContext';

const LIME   = '#C8FF00';
const TEAL   = '#00FFD1';
const VIOLET = '#A78BFA';
const F      = "'IBM Plex Mono', monospace";
const S      = "'Instrument Serif', Georgia, serif";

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

function TeamCard({ team }) {
  const [hov, setHov] = useState(false);
  const initials = team.name.charAt(0).toUpperCase();
  const colors = [LIME, TEAL, VIOLET, '#F97316'];
  const accent = colors[team.name.charCodeAt(0) % colors.length];

  return (
    <Link href={`/teams/${team.id}`} style={{ textDecoration: 'none' }}>
      <div
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          background: hov ? 'rgba(255,255,255,.055)' : 'rgba(255,255,255,.03)',
          border: `1px solid ${hov ? `${accent}35` : 'rgba(255,255,255,.08)'}`,
          borderRadius: 16, padding: '20px 20px 16px',
          transition: 'all .22s cubic-bezier(.16,1,.3,1)',
          transform: hov ? 'translateY(-2px)' : 'none',
          cursor: 'pointer', position: 'relative', overflow: 'hidden',
        }}
      >
        {/* top accent line */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 1.5,
          background: `linear-gradient(90deg,transparent,${accent}${hov ? '50' : '20'},transparent)`,
        }} />

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 12,
            background: `${accent}18`,
            border: `1px solid ${accent}30`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, fontWeight: 700, fontFamily: F,
            color: accent, flexShrink: 0,
          }}>
            {initials}
          </div>
          <span style={{
            fontSize: 9, fontFamily: F, fontWeight: 700, letterSpacing: 1.5,
            color: 'rgba(255,255,255,.28)',
            background: 'rgba(255,255,255,.05)',
            border: '1px solid rgba(255,255,255,.08)',
            borderRadius: 999, padding: '3px 9px',
          }}>
            {team.member_count} / {team.max_members}
          </span>
        </div>

        <div style={{
          fontSize: 13, fontWeight: 600, fontFamily: F,
          color: hov ? '#fff' : 'rgba(255,255,255,.8)',
          marginBottom: 4, letterSpacing: .2,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          transition: 'color .2s',
        }}>
          {team.name}
        </div>
        {team.description && (
          <div style={{
            fontSize: 11, color: 'rgba(255,255,255,.3)', fontFamily: F,
            lineHeight: 1.5,
            display: '-webkit-box', WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}>
            {team.description}
          </div>
        )}

        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginTop: 16, paddingTop: 12,
          borderTop: '1px solid rgba(255,255,255,.05)',
        }}>
          <span style={{ fontSize: 9, color: 'rgba(255,255,255,.2)', fontFamily: F, letterSpacing: .5 }}>
            {new Date(team.created_at).toLocaleDateString()}
          </span>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
            stroke={hov ? accent : 'rgba(255,255,255,.2)'}
            strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
            style={{ transition: 'stroke .2s' }}>
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </div>
      </div>
    </Link>
  );
}

export default function TeamsPage() {
  const { teams, fetchTeams, loading } = useTeamStore();
  const { loading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading) fetchTeams().catch(console.error);
  }, [authLoading, fetchTeams]);

  if ((loading || authLoading) && teams.length === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 260, gap: 10 }}>
        <div style={{
          width: 18, height: 18, border: `2px solid ${LIME}33`,
          borderTopColor: LIME, borderRadius: '50%',
          animation: 'spin .8s linear infinite',
        }} />
        <span style={{ fontSize: 11, color: 'rgba(255,255,255,.25)', fontFamily: F, letterSpacing: 2 }}>
          LOADING…
        </span>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  return (
    <div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>

      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        gap: 16, marginBottom: 28, flexWrap: 'wrap',
      }}>
        <div>
          <h1 style={{
            fontSize: 22, fontWeight: 400, color: '#fff',
            fontFamily: S, letterSpacing: '-.02em', marginBottom: 4,
          }}>
            Teams
          </h1>
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,.25)', fontFamily: F }}>
            Collaborate with others on shared databases
          </p>
        </div>
        <Link href="/teams/new" style={{ textDecoration: 'none' }}>
          <button style={{
            display: 'inline-flex', alignItems: 'center', gap: 7,
            padding: '10px 18px',
            background: LIME, border: 'none', borderRadius: 10,
            fontSize: 11, fontWeight: 700, fontFamily: F,
            letterSpacing: .8, color: '#080808', cursor: 'pointer',
            boxShadow: `0 8px 24px -8px ${LIME}70`,
            transition: 'all .2s',
          }}
            onMouseEnter={e => e.currentTarget.style.background = '#d4f500'}
            onMouseLeave={e => e.currentTarget.style.background = LIME}
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
              stroke="#080808" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            New Team
          </button>
        </Link>
      </div>

      {/* Empty state */}
      {teams.length === 0 ? (
        <Panel accent={LIME}>
          <div style={{
            padding: '56px 32px', textAlign: 'center',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12,
          }}>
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
            <div style={{ fontSize: 14, fontWeight: 600, color: '#fff', fontFamily: F }}>No teams yet</div>
            <div style={{
              fontSize: 11, color: 'rgba(255,255,255,.3)', fontFamily: F,
              lineHeight: 1.6, maxWidth: 320,
            }}>
              Create a team to collaborate with others on shared databases. Available on Hobby and Pro plans.
            </div>
            <Link href="/teams/new" style={{ textDecoration: 'none', marginTop: 8 }}>
              <button style={{
                display: 'inline-flex', alignItems: 'center', gap: 7,
                padding: '10px 22px', background: LIME, border: 'none',
                borderRadius: 10, fontSize: 11, fontWeight: 700, fontFamily: F,
                letterSpacing: .8, color: '#080808', cursor: 'pointer',
              }}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                  stroke="#080808" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Create Your First Team
              </button>
            </Link>
          </div>
        </Panel>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: 14,
        }}>
          {teams.map(team => <TeamCard key={team.id} team={team} />)}
        </div>
      )}
    </div>
  );
}
