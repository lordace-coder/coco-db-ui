import { create } from 'zustand';
import { activityApi } from '@/lib/api';

const useActivityStore = create((set, get) => ({
  // State
  logs: [],
  warnings: [],
  summary: null,
  loading: false,
  error: null,

  // Actions
  setLogs: (logs) => set({ logs }),
  setWarnings: (warnings) => set({ warnings }),
  setSummary: (summary) => set({ summary }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  // Fetch activity logs
  fetchLogs: async (options = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await activityApi.getLogs(options);
      const logs = response.logs || response || [];
      set({ logs, loading: false });
      return logs;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Fetch database activity
  fetchDatabaseLogs: async (databaseId, limit = 50) => {
    set({ loading: true, error: null });
    try {
      const response = await activityApi.getDatabaseLogs(databaseId, limit);
      const logs = response.logs || response || [];
      set({ logs, loading: false });
      return logs;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Fetch summary
  fetchSummary: async () => {
    try {
      const summary = await activityApi.getSummary();
      set({ summary });
      return summary;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // Fetch warnings
  fetchWarnings: async (options = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await activityApi.getWarnings(options);
      const warnings = response.warnings || response || [];
      set({ warnings, loading: false });
      return warnings;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Fetch active warnings
  fetchActiveWarnings: async () => {
    try {
      const response = await activityApi.getActiveWarnings();
      const warnings = response.warnings || response || [];
      set({ warnings });
      return warnings;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // Resolve warning
  resolveWarning: async (warningId) => {
    set({ loading: true, error: null });
    try {
      await activityApi.resolveWarning(warningId);
      set((state) => ({
        warnings: state.warnings.filter((w) => w.id !== warningId),
        summary: state.summary
          ? { ...state.summary, active_warnings: Math.max(0, (state.summary.active_warnings || 0) - 1) }
          : state.summary,
        loading: false,
      }));
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Resolve all warnings
  resolveAllWarnings: async () => {
    set({ loading: true, error: null });
    try {
      await activityApi.resolveAllWarnings();
      set((state) => ({
        warnings: [],
        summary: state.summary
          ? { ...state.summary, active_warnings: 0 }
          : state.summary,
        loading: false,
      }));
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Fetch all activity data
  fetchAll: async () => {
    set({ loading: true, error: null });
    try {
      const [logsData, warningsData, summaryData] = await Promise.all([
        activityApi.getLogs({ limit: 50 }),
        activityApi.getWarnings({ resolved: false }),
        activityApi.getSummary(),
      ]);
      set({
        logs: logsData.logs || logsData || [],
        warnings: warningsData.warnings || warningsData || [],
        summary: summaryData,
        loading: false,
      });
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Clear all state
  reset: () => set({
    logs: [],
    warnings: [],
    summary: null,
    loading: false,
    error: null,
  }),
}));

export default useActivityStore;
