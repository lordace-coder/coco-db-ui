import { create } from 'zustand';
import { explorerApi } from '@/lib/api';

const useExplorerStore = create((set, get) => ({
  // State
  tables: [],
  selectedTable: null,
  tableSchema: null,
  tableData: null,
  pagination: { offset: 0, limit: 50, total: 0 },
  loading: false,
  saving: false,
  error: null,

  // Actions
  setSelectedTable: (table) => set({ selectedTable: table }),
  setLoading: (loading) => set({ loading }),
  setSaving: (saving) => set({ saving }),
  setError: (error) => set({ error }),

  // Fetch tables list
  fetchTables: async (databaseId, schema = 'public') => {
    set({ loading: true, error: null });
    try {
      const response = await explorerApi.listTables(databaseId, schema);
      const tables = response.tables || response || [];
      set({ tables, loading: false });
      return tables;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Fetch table schema
  fetchTableSchema: async (databaseId, tableName, schema = 'public') => {
    set({ loading: true, error: null });
    try {
      const tableSchema = await explorerApi.getTable(databaseId, tableName, schema);
      set({ tableSchema, selectedTable: tableName, loading: false });
      return tableSchema;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Fetch table data
  fetchTableData: async (databaseId, tableName, options = {}) => {
    set({ loading: true, error: null });
    try {
      const { limit = 50, offset = 0, orderBy, orderDir = 'DESC', schema = 'public' } = options;
      const tableData = await explorerApi.getTableData(databaseId, tableName, {
        limit,
        offset,
        orderBy,
        orderDir,
        schema,
      });
      set({
        tableData,
        pagination: { offset, limit, total: tableData.total || 0 },
        loading: false,
      });
      return tableData;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Refresh table data (re-fetch with current pagination)
  refreshTableData: async (databaseId, tableName) => {
    const { pagination } = get();
    return get().fetchTableData(databaseId, tableName, {
      limit: pagination.limit,
      offset: pagination.offset,
    });
  },

  // Insert rows
  insertRow: async (databaseId, tableName, rowData, schema = 'public') => {
    set({ saving: true, error: null });
    try {
      const result = await explorerApi.insertRows(databaseId, tableName, [rowData], schema);
      // Refresh table data after insert
      await get().refreshTableData(databaseId, tableName);
      set({ saving: false });
      return result;
    } catch (error) {
      set({ error: error.message, saving: false });
      throw error;
    }
  },

  // Update rows
  updateRow: async (databaseId, tableName, updates, where, whereParams = {}, schema = 'public') => {
    set({ saving: true, error: null });
    try {
      const result = await explorerApi.updateRows(databaseId, tableName, updates, where, whereParams, schema);
      // Refresh table data after update
      await get().refreshTableData(databaseId, tableName);
      set({ saving: false });
      return result;
    } catch (error) {
      set({ error: error.message, saving: false });
      throw error;
    }
  },

  // Delete rows
  deleteRow: async (databaseId, tableName, where, whereParams = {}, schema = 'public') => {
    set({ saving: true, error: null });
    try {
      const result = await explorerApi.deleteRows(databaseId, tableName, where, whereParams, schema);
      // Refresh table data after delete
      await get().refreshTableData(databaseId, tableName);
      set({ saving: false });
      return result;
    } catch (error) {
      set({ error: error.message, saving: false });
      throw error;
    }
  },

  // Add column
  addColumn: async (databaseId, tableName, columnData) => {
    set({ saving: true, error: null });
    try {
      const result = await explorerApi.addColumn(databaseId, tableName, columnData);
      // Refresh table schema after adding column
      await get().fetchTableSchema(databaseId, tableName);
      set({ saving: false });
      return result;
    } catch (error) {
      set({ error: error.message, saving: false });
      throw error;
    }
  },

  // Drop column
  dropColumn: async (databaseId, tableName, columnName, schema = 'public') => {
    set({ saving: true, error: null });
    try {
      await explorerApi.dropColumn(databaseId, tableName, columnName, schema);
      // Refresh table schema after dropping column
      await get().fetchTableSchema(databaseId, tableName);
      set({ saving: false });
    } catch (error) {
      set({ error: error.message, saving: false });
      throw error;
    }
  },

  // Change page
  changePage: async (databaseId, tableName, newOffset) => {
    const { pagination } = get();
    return get().fetchTableData(databaseId, tableName, {
      limit: pagination.limit,
      offset: newOffset,
    });
  },

  // Clear state
  clear: () => set({
    tables: [],
    selectedTable: null,
    tableSchema: null,
    tableData: null,
    pagination: { offset: 0, limit: 50, total: 0 },
    loading: false,
    saving: false,
    error: null,
  }),
}));

export default useExplorerStore;
