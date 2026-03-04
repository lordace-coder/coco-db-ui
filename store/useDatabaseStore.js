import { create } from 'zustand';
import { databasesApi } from '@/lib/api';

const useDatabaseStore = create((set, get) => ({
  // State
  databases: [],
  currentDatabase: null,
  metrics: null,
  connectionString: null,
  loading: false,
  error: null,

  // Actions
  setDatabases: (databases) => set({ databases }),
  setCurrentDatabase: (database) => set({ currentDatabase: database }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  // Fetch all databases
  fetchDatabases: async (skip = 0, limit = 100) => {
    set({ loading: true, error: null });
    try {
      const response = await databasesApi.list(skip, limit);
      set({ databases: response.databases || [], loading: false });
      return response.databases || [];
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Fetch single database
  fetchDatabase: async (id) => {
    set({ loading: true, error: null });
    try {
      const database = await databasesApi.get(id);
      set({ currentDatabase: database, loading: false });
      return database;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Create database
  createDatabase: async (nameSuffix = '') => {
    set({ loading: true, error: null });
    try {
      const database = await databasesApi.create(nameSuffix);
      set((state) => ({
        databases: [database, ...state.databases],
        loading: false,
      }));
      return database;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Delete database
  deleteDatabase: async (id) => {
    set({ loading: true, error: null });
    try {
      await databasesApi.delete(id);
      set((state) => ({
        databases: state.databases.filter((db) => db.id !== id),
        currentDatabase: state.currentDatabase?.id === id ? null : state.currentDatabase,
        loading: false,
      }));
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Resume database
  resumeDatabase: async (id) => {
    set({ loading: true, error: null });
    try {
      const database = await databasesApi.resume(id);
      set((state) => ({
        databases: state.databases.map((db) => (db.id === id ? database : db)),
        currentDatabase: state.currentDatabase?.id === id ? database : state.currentDatabase,
        loading: false,
      }));
      return database;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Fetch metrics
  fetchMetrics: async (id, days = 7) => {
    try {
      const metrics = await databasesApi.getMetrics(id, days);
      set({ metrics });
      return metrics;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // Get connection string
  fetchConnectionString: async (id) => {
    try {
      const response = await databasesApi.getConnectionString(id);
      set({ connectionString: response.connection_string });
      return response.connection_string;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  // Clear current database
  clearCurrentDatabase: () => set({ currentDatabase: null, metrics: null, connectionString: null }),

  // Clear all state
  reset: () => set({
    databases: [],
    currentDatabase: null,
    metrics: null,
    connectionString: null,
    loading: false,
    error: null,
  }),
}));

export default useDatabaseStore;
