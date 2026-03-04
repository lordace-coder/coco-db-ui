'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useTeamStore } from '@/store';
import { useAuth } from '@/contexts/AuthContext';

export default function TeamMembersPage() {
  const { id } = useParams();
  const { loading: authLoading } = useAuth();
  const { fetchMembers, fetchInvites, inviteMember, removeMember, updateMemberRole, loading, saving } = useTeamStore();
  const [members, setMembers] = useState([]);
  const [invites, setInvites] = useState([]);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('member');
  const [editingRole, setEditingRole] = useState(null);
  const [roleValue, setRoleValue] = useState('member');

  useEffect(() => {
    if (!authLoading && id) {
      loadData();
    }
  }, [authLoading, id]);

  const loadData = async () => {
    try {
      const [membersData, invitesData] = await Promise.all([
        fetchMembers(id),
        fetchInvites(id),
      ]);
      setMembers(membersData);
      setInvites(invitesData);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    try {
      await inviteMember(id, inviteEmail, inviteRole);
      setInviteEmail('');
      setInviteRole('member');
      setShowInviteModal(false);
      await loadData();
    } catch (error) {
      console.error('Failed to invite member:', error);
    }
  };

  const handleRemoveMember = async (userId) => {
    try {
      await removeMember(id, userId);
      await loadData();
    } catch (error) {
      console.error('Failed to remove member:', error);
    }
  };

  const handleUpdateRole = async (userId) => {
    try {
      await updateMemberRole(id, userId, roleValue);
      setEditingRole(null);
      await loadData();
    } catch (error) {
      console.error('Failed to update role:', error);
    }
  };

  const getRoleColor = (role) => {
    const colors = {
      owner: 'bg-gray-800 text-gray-300 ring-purple-600/20',
      admin: 'bg-gray-800 text-gray-300 ring-blue-600/20',
      member: 'bg-gray-800 text-gray-300 ring-gray-700/50',
    };
    return colors[role] || colors.member;
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <Link href="/teams" className="text-gray-500 hover:text-gray-100 transition-colors">
          Teams
        </Link>
        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <Link href={`/teams/${id}`} className="text-gray-500 hover:text-gray-100 transition-colors">
          Team
        </Link>
        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-gray-100 font-medium">Members</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-gray-100 tracking-tight">Team Members</h1>
          <p className="text-gray-500 mt-1 text-sm sm:text-base">Manage your team and invite collaborators</p>
        </div>
        <button
          onClick={() => setShowInviteModal(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary/90 text-white text-sm font-medium rounded-lg transition-all shadow-sm hover:shadow"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Invite Member
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Members</p>
          <p className="text-2xl font-bold text-gray-100">{members.length}</p>
        </div>
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Pending Invites</p>
          <p className="text-2xl font-bold text-gray-100">{invites.length}</p>
        </div>
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Admins</p>
          <p className="text-2xl font-bold text-gray-100">{members.filter(m => m.role === 'admin').length}</p>
        </div>
      </div>

      {/* Members Section */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-100">Active Members</h2>
        </div>

        {members.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <h3 className="text-sm font-medium text-gray-100 mb-1">No members yet</h3>
            <p className="text-sm text-gray-500">Invite team members to collaborate</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-800">
            {members.map((member) => (
              <div key={member.user_id} className="p-6 hover:bg-gray-800 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/70 rounded-full flex items-center justify-center text-white font-medium text-sm flex-shrink-0">
                      {member.display_name?.[0]?.toUpperCase() || member.email?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-gray-100 truncate">{member.display_name || member.email}</p>
                      <p className="text-sm text-gray-500 truncate">{member.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">
                    {editingRole === member.user_id ? (
                      <div className="flex items-center gap-2">
                        <select
                          value={roleValue}
                          onChange={(e) => setRoleValue(e.target.value)}
                          className="text-sm border border-gray-800 rounded-lg px-3 py-1.5 focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none"
                        >
                          <option value="member">Member</option>
                          <option value="admin">Admin</option>
                          <option value="owner">Owner</option>
                        </select>
                        <button
                          onClick={() => handleUpdateRole(member.user_id)}
                          disabled={saving}
                          className="px-3 py-1.5 text-sm font-medium text-white bg-primary hover:bg-primary/90 rounded-lg transition-colors disabled:opacity-50"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingRole(null)}
                          className="px-3 py-1.5 text-sm font-medium text-gray-300 hover:bg-gray-800 rounded-lg transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ring-1 ring-inset capitalize ${getRoleColor(member.role)}`}>
                          {member.role}
                        </span>
                        <button
                          onClick={() => {
                            setEditingRole(member.user_id);
                            setRoleValue(member.role);
                          }}
                          className="p-2 text-gray-500 hover:bg-gray-200 rounded-lg transition-colors"
                          title="Edit role"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleRemoveMember(member.user_id)}
                          disabled={saving}
                          className="p-2 text-red-500 hover:bg-gray-800 rounded-lg transition-colors disabled:opacity-50"
                          title="Remove member"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pending Invites Section */}
      {invites.length > 0 && (
        <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-100">Pending Invites</h2>
          </div>
          <div className="divide-y divide-gray-800">
            {invites.map((invite) => (
              <div key={invite.id} className="p-6 hover:bg-gray-800 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-gray-400 flex-shrink-0">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-gray-100">{invite.email}</p>
                      <p className="text-sm text-gray-500">Invited {new Date(invite.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-amber-50 text-gray-300 ring-1 ring-inset ring-amber-600/20">
                      Pending
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-xl shadow-xl w-full max-w-md">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-100">Invite Team Member</h3>
              <button
                onClick={() => {
                  setShowInviteModal(false);
                  setInviteEmail('');
                  setInviteRole('member');
                }}
                className="p-1.5 text-gray-500 hover:bg-gray-800 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleInvite} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="colleague@example.com"
                  className="w-full px-4 py-2 text-sm border border-gray-800 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Role</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full px-4 py-2 text-sm border border-gray-800 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all"
                >
                  <option value="member">Member - Can view and edit</option>
                  <option value="admin">Admin - Can manage team</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">Members can collaborate but admins control access.</p>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowInviteModal(false);
                    setInviteEmail('');
                    setInviteRole('member');
                  }}
                  className="flex-1 py-2.5 px-4 border border-gray-800 rounded-lg hover:bg-gray-800 transition-colors font-medium text-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || !inviteEmail}
                  className="flex-1 py-2.5 px-4 bg-primary hover:bg-primary/90 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
                >
                  {saving ? 'Inviting...' : 'Send Invite'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
