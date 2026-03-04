'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useTeamStore } from '@/store';
import { useAuth } from '@/contexts/AuthContext';

export default function TeamsPage() {
  const { teams, fetchTeams, loading } = useTeamStore();
  const { loading: authLoading } = useAuth();

  useEffect(() => {
    // Wait for auth to be ready before fetching
    if (!authLoading) {
      fetchTeams().catch(console.error);
    }
  }, [authLoading, fetchTeams]);

  if ((loading || authLoading) && teams.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-gray-500">Loading teams...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-gray-100 tracking-tight">Teams</h1>
          <p className="text-gray-500 mt-1 text-sm sm:text-base">Collaborate with your team on shared databases</p>
        </div>
        <Link
          href="/teams/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary/90 text-white text-sm font-medium rounded-lg transition-all shadow-sm hover:shadow"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Create Team
        </Link>
      </div>

      {/* Teams Grid */}
      {teams.length === 0 ? (
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-8 sm:p-12 text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-gray-100 mb-2">No teams yet</h2>
          <p className="text-gray-500 mb-6 max-w-sm mx-auto text-sm">
            Create a team to collaborate with others on shared databases. Teams are available on Hobby and Pro plans.
          </p>
          <Link
            href="/teams/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary/90 text-white font-medium rounded-lg transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create Your First Team
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {teams.map((team) => (
            <Link
              key={team.id}
              href={`/teams/${team.id}`}
              className="bg-gray-900 rounded-xl border border-gray-800 p-5 hover:border-gray-300 hover:shadow-sm transition-all group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/70 rounded-xl flex items-center justify-center text-white font-semibold text-lg shadow-sm">
                  {team.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-xs text-gray-500 bg-gray-800 px-2.5 py-1 rounded-full">
                  {team.member_count} / {team.max_members} members
                </span>
              </div>

              <h3 className="font-semibold text-gray-100 group-hover:text-primary transition-colors mb-1 truncate">
                {team.name}
              </h3>
              {team.description && (
                <p className="text-sm text-gray-500 line-clamp-2">{team.description}</p>
              )}

              <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs text-gray-500">Created {new Date(team.created_at).toLocaleDateString()}</span>
                <svg className="w-4 h-4 text-gray-400 group-hover:text-primary transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
