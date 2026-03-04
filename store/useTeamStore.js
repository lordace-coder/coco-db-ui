import { create } from 'zustand';
import { teamsApi } from '@/lib/api';

const useTeamStore = create((set, get) => ({
  // State
  teams: [],
  currentTeam: null,
  members: [],
  invites: [],
  teamDatabases: [],
  loading: false,
  error: null,

  // Actions
  setTeams: (teams) => set({ teams }),
  setCurrentTeam: (team) => set({ currentTeam: team }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  // Fetch all teams
  fetchTeams: async () => {
    set({ loading: true, error: null });
    try {
      const response = await teamsApi.list();
      const teams = response.teams || response || [];
      set({ teams, loading: false });
      return teams;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Fetch single team
  fetchTeam: async (teamId) => {
    set({ loading: true, error: null });
    try {
      const team = await teamsApi.get(teamId);
      set({ currentTeam: team, loading: false });
      return team;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Create team
  createTeam: async (name, description = '') => {
    set({ loading: true, error: null });
    try {
      const team = await teamsApi.create(name, description);
      set((state) => ({
        teams: [team, ...state.teams],
        loading: false,
      }));
      return team;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Update team
  updateTeam: async (teamId, data) => {
    set({ loading: true, error: null });
    try {
      const team = await teamsApi.update(teamId, data);
      set((state) => ({
        teams: state.teams.map((t) => (t.id === teamId ? team : t)),
        currentTeam: state.currentTeam?.id === teamId ? team : state.currentTeam,
        loading: false,
      }));
      return team;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Delete team
  deleteTeam: async (teamId) => {
    set({ loading: true, error: null });
    try {
      await teamsApi.delete(teamId);
      set((state) => ({
        teams: state.teams.filter((t) => t.id !== teamId),
        currentTeam: state.currentTeam?.id === teamId ? null : state.currentTeam,
        loading: false,
      }));
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Fetch team members
  fetchMembers: async (teamId) => {
    try {
      const response = await teamsApi.listMembers(teamId);
      const members = response.members || response || [];
      set({ members });
      return members;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // Invite member
  inviteMember: async (teamId, email, role = 'member') => {
    set({ loading: true, error: null });
    try {
      const invite = await teamsApi.inviteMember(teamId, email, role);
      set((state) => ({
        invites: [invite, ...state.invites],
        loading: false,
      }));
      return invite;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Fetch invites
  fetchInvites: async (teamId) => {
    try {
      const response = await teamsApi.listInvites(teamId);
      const invites = response.invites || response || [];
      set({ invites });
      return invites;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // Revoke invite
  revokeInvite: async (teamId, inviteId) => {
    set({ loading: true, error: null });
    try {
      await teamsApi.revokeInvite(teamId, inviteId);
      set((state) => ({
        invites: state.invites.filter((i) => i.id !== inviteId),
        loading: false,
      }));
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Update member role
  updateMemberRole: async (teamId, userId, role) => {
    set({ loading: true, error: null });
    try {
      await teamsApi.updateMemberRole(teamId, userId, role);
      set((state) => ({
        members: state.members.map((m) =>
          m.user_id === userId ? { ...m, role } : m
        ),
        loading: false,
      }));
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Remove member
  removeMember: async (teamId, userId) => {
    set({ loading: true, error: null });
    try {
      await teamsApi.removeMember(teamId, userId);
      set((state) => ({
        members: state.members.filter((m) => m.user_id !== userId),
        loading: false,
      }));
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Leave team
  leaveTeam: async (teamId) => {
    set({ loading: true, error: null });
    try {
      await teamsApi.leave(teamId);
      set((state) => ({
        teams: state.teams.filter((t) => t.id !== teamId),
        currentTeam: state.currentTeam?.id === teamId ? null : state.currentTeam,
        loading: false,
      }));
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Fetch team databases
  fetchTeamDatabases: async (teamId) => {
    try {
      const response = await teamsApi.listDatabases(teamId);
      const databases = response.databases || response || [];
      set({ teamDatabases: databases });
      return databases;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // Share database with team
  shareDatabase: async (teamId, databaseId, canWrite = false, canDelete = false) => {
    set({ loading: true, error: null });
    try {
      const share = await teamsApi.shareDatabase(teamId, databaseId, canWrite, canDelete);
      set((state) => ({
        teamDatabases: [share, ...state.teamDatabases],
        loading: false,
      }));
      return share;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Unshare database
  unshareDatabase: async (teamId, databaseId) => {
    set({ loading: true, error: null });
    try {
      await teamsApi.unshareDatabase(teamId, databaseId);
      set((state) => ({
        teamDatabases: state.teamDatabases.filter((d) => d.database_id !== databaseId),
        loading: false,
      }));
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Clear current team data
  clearCurrentTeam: () => set({ currentTeam: null, members: [], invites: [], teamDatabases: [] }),

  // Clear all state
  reset: () => set({
    teams: [],
    currentTeam: null,
    members: [],
    invites: [],
    teamDatabases: [],
    loading: false,
    error: null,
  }),
}));

export default useTeamStore;
