'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { teamsApi } from '@lib/api';

export default function TeamDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [team, setTeam] = useState(null);
  const [members, setMembers] = useState([]);
  const [databases, setDatabases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('members');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('member');
  const [inviting, setInviting] = useState(false);

  useEffect(() => {
    loadTeam();
  }, [id]);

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
    } catch (error) {
      console.error('Failed to load team:', error);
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
    } catch (error) {
      console.error('Failed to invite member:', error);
    } finally {
      setInviting(false);
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!confirm('Are you sure you want to remove this member?')) return;

    try {
      await teamsApi.removeMember(id, userId);
      loadTeam();
    } catch (error) {
      console.error('Failed to remove member:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-dark mb-2">Team not found</h2>
        <Link href="/teams" className="text-primary hover:text-primary-hover">
          Back to teams
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <Link href="/teams" className="text-text hover:text-dark">
          Teams
        </Link>
        <svg className="w-4 h-4 text-text" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-dark">{team.name}</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center text-primary font-semibold text-xl">
            {team.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-dark">{team.name}</h1>
            {team.description && <p className="text-text">{team.description}</p>}
          </div>
        </div>
        <button
          onClick={() => setShowInviteModal(true)}
          className="px-4 py-2 bg-primary hover:bg-primary-hover text-white font-medium rounded-lg transition-colors"
        >
          Invite Member
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-900 rounded-xl border border-border p-4">
          <p className="text-sm text-text">Members</p>
          <p className="text-2xl font-semibold text-dark">{members.length} / {team.max_members}</p>
        </div>
        <div className="bg-gray-900 rounded-xl border border-border p-4">
          <p className="text-sm text-text">Shared Databases</p>
          <p className="text-2xl font-semibold text-dark">{databases.length}</p>
        </div>
        <div className="bg-gray-900 rounded-xl border border-border p-4">
          <p className="text-sm text-text">Created</p>
          <p className="text-2xl font-semibold text-dark">{new Date(team.created_at).toLocaleDateString()}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-gray-900 rounded-xl border border-border">
        <div className="border-b border-border px-6">
          <div className="flex gap-6">
            <button
              onClick={() => setActiveTab('members')}
              className={`py-4 border-b-2 font-medium transition-colors ${
                activeTab === 'members'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-text hover:text-dark'
              }`}
            >
              Members ({members.length})
            </button>
            <button
              onClick={() => setActiveTab('databases')}
              className={`py-4 border-b-2 font-medium transition-colors ${
                activeTab === 'databases'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-text hover:text-dark'
              }`}
            >
              Databases ({databases.length})
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'members' && (
            <div className="space-y-4">
              {members.map((member) => (
                <div key={member.id} className="flex items-center justify-between p-4 bg-theme-light rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-medium">
                      {member.user_name?.[0]?.toUpperCase() || member.user_email?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-dark">{member.user_name || 'User'}</p>
                      <p className="text-sm text-text">{member.user_email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium capitalize ${
                      member.role === 'owner' ? 'bg-primary/10 text-primary' :
                      member.role === 'admin' ? 'bg-warning/10 text-warning' :
                      'bg-gray-800 text-gray-300'
                    }`}>
                      {member.role}
                    </span>
                    {member.role !== 'owner' && (
                      <button
                        onClick={() => handleRemoveMember(member.user_id)}
                        className="text-error hover:text-error/80 text-sm"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'databases' && (
            <div className="space-y-4">
              {databases.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-text mb-4">No databases shared with this team yet</p>
                  <Link href="/databases" className="text-primary hover:text-primary-hover">
                    Share a database →
                  </Link>
                </div>
              ) : (
                databases.map((db) => (
                  <Link
                    key={db.database_id}
                    href={`/databases/${db.database_id}`}
                    className="flex items-center justify-between p-4 bg-theme-light rounded-lg hover:bg-border transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                        <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-medium text-dark">{db.db_name}</p>
                        <div className="flex items-center gap-2 text-xs text-text">
                          {db.can_write && <span className="bg-success/10 text-success px-1.5 py-0.5 rounded">Write</span>}
                          {db.can_delete && <span className="bg-error/10 text-error px-1.5 py-0.5 rounded">Delete</span>}
                          {!db.can_write && !db.can_delete && <span className="bg-gray-800 text-gray-600 px-1.5 py-0.5 rounded">Read only</span>}
                        </div>
                      </div>
                    </div>
                    <svg className="w-5 h-5 text-text" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-900 rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-dark mb-4">Invite Team Member</h3>

            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-dark mb-2">Email address</label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="colleague@example.com"
                  className="w-full px-4 py-2 border border-border rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-dark mb-2">Role</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full px-4 py-2 border border-border rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                >
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={inviting || !inviteEmail.trim()}
                  className="flex-1 py-2 px-4 bg-primary hover:bg-primary-hover text-white font-medium rounded-lg transition-colors disabled:opacity-50"
                >
                  {inviting ? 'Sending...' : 'Send Invite'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="px-4 py-2 border border-border rounded-lg hover:bg-theme-light transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
