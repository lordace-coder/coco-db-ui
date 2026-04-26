/**
 * CocoDB API Service Layer
 * Base URL: http://127.0.0.1:8000
 */

import { db } from "./cocobase";

const API_BASE_URL = "https://cocodb-api.cocobase.buzz";

class ApiError extends Error {
  constructor(message, status, detail) {
    super(message);
    this.status = status;
    this.detail = detail;
  }
}

function decodeJwtExp(token) {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const b64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
    const json = JSON.parse(atob(padded));
    return typeof json.exp === "number" ? json.exp : null;
  } catch {
    return null;
  }
}

function forceLogout() {
  try {
    db.auth.logout();
  } catch {
    // ignore — onAuthEvent.onLogout in AuthContext handles redirect
  }
}

async function getAuthToken() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const tokenResult = db.auth.getToken();
    const token =
      tokenResult instanceof Promise ? await tokenResult : tokenResult;
    if (!token) return null;

    const exp = decodeJwtExp(token);
    if (exp && exp * 1000 <= Date.now()) {
      forceLogout();
      return null;
    }
    return token;
  } catch (error) {
    console.warn("Failed to get auth token:", error);
    return null;
  }
}

async function fetchApi(endpoint, options = {}) {
  const token = await getAuthToken();

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401 && token) {
      forceLogout();
    }
    const error = await response
      .json()
      .catch(() => ({ detail: "An error occurred" }));
    throw new ApiError(
      error.detail || "Request failed",
      response.status,
      error.detail,
    );
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

// ============================================
// DATABASES API
// ============================================

export const databasesApi = {
  // List all databases
  list: async (skip = 0, limit = 100) => {
    return fetchApi(`/databases?skip=${skip}&limit=${limit}`);
  },

  // Get single database
  get: async (id) => {
    return fetchApi(`/databases/${id}`);
  },

  // Create database
  create: async (nameSuffix = "", pgVersion = "16") => {
    return fetchApi("/databases", {
      method: "POST",
      body: JSON.stringify({ name_suffix: nameSuffix, pg_version: pgVersion }),
    });
  },

  // Delete database
  delete: async (id) => {
    return fetchApi(`/databases/${id}`, { method: "DELETE" });
  },

  // Resume paused database
  resume: async (id) => {
    return fetchApi(`/databases/${id}/resume`, { method: "POST" });
  },

  // Get database metrics
  getMetrics: async (id, days = 7) => {
    return fetchApi(`/databases/${id}/metrics?days=${days}`);
  },

  // Get connection string
  getConnectionString: async (id) => {
    return fetchApi(`/databases/${id}/connection-string`);
  },
};

// ============================================
// DATABASE EXPLORER API
// ============================================

export const explorerApi = {
  // List tables
  listTables: async (databaseId, schema = "public") => {
    return fetchApi(
      `/databases/${databaseId}/explorer/tables?schema=${schema}`,
    );
  },

  // Get table schema
  getTable: async (databaseId, tableName, schema = "public") => {
    return fetchApi(
      `/databases/${databaseId}/explorer/tables/${tableName}?schema=${schema}`,
    );
  },

  // Get table data
  getTableData: async (databaseId, tableName, options = {}) => {
    const {
      limit = 100,
      offset = 0,
      orderBy,
      orderDir = "DESC",
      schema = "public",
    } = options;
    let url = `/databases/${databaseId}/explorer/tables/${tableName}/data?limit=${limit}&offset=${offset}&schema=${schema}`;
    if (orderBy) url += `&order_by=${orderBy}&order_dir=${orderDir}`;
    return fetchApi(url);
  },

  // Execute read-only query
  query: async (databaseId, query) => {
    return fetchApi(`/databases/${databaseId}/explorer/query`, {
      method: "POST",
      body: JSON.stringify({ query }),
    });
  },

  // Execute any SQL
  executeSql: async (databaseId, sql, params = {}) => {
    return fetchApi(`/databases/${databaseId}/explorer/sql`, {
      method: "POST",
      body: JSON.stringify({ sql, params }),
    });
  },

  // Create table
  createTable: async (databaseId, tableData) => {
    return fetchApi(`/databases/${databaseId}/explorer/tables`, {
      method: "POST",
      body: JSON.stringify(tableData),
    });
  },

  // Drop table
  dropTable: async (
    databaseId,
    tableName,
    cascade = false,
    schema = "public",
  ) => {
    return fetchApi(
      `/databases/${databaseId}/explorer/tables/${tableName}?cascade=${cascade}&schema=${schema}`,
      {
        method: "DELETE",
      },
    );
  },

  // Truncate table
  truncateTable: async (databaseId, tableName, schema = "public") => {
    return fetchApi(
      `/databases/${databaseId}/explorer/tables/${tableName}/truncate?schema=${schema}`,
      {
        method: "POST",
      },
    );
  },

  // Insert rows
  insertRows: async (databaseId, tableName, rows, schema = "public") => {
    return fetchApi(
      `/databases/${databaseId}/explorer/tables/${tableName}/rows`,
      {
        method: "POST",
        body: JSON.stringify({ rows, schema_name: schema }),
      },
    );
  },

  // Update rows
  updateRows: async (
    databaseId,
    tableName,
    updates,
    where,
    whereParams = {},
    schema = "public",
  ) => {
    return fetchApi(
      `/databases/${databaseId}/explorer/tables/${tableName}/rows`,
      {
        method: "PUT",
        body: JSON.stringify({
          updates,
          where,
          where_params: whereParams,
          schema_name: schema,
        }),
      },
    );
  },

  // Delete rows
  deleteRows: async (
    databaseId,
    tableName,
    where,
    whereParams = {},
    schema = "public",
  ) => {
    return fetchApi(
      `/databases/${databaseId}/explorer/tables/${tableName}/rows`,
      {
        method: "DELETE",
        body: JSON.stringify({
          where,
          where_params: whereParams,
          schema_name: schema,
        }),
      },
    );
  },

  // Add column
  addColumn: async (databaseId, tableName, columnData) => {
    return fetchApi(
      `/databases/${databaseId}/explorer/tables/${tableName}/columns`,
      {
        method: "POST",
        body: JSON.stringify(columnData),
      },
    );
  },

  // Drop column
  dropColumn: async (databaseId, tableName, columnName, schema = "public") => {
    return fetchApi(
      `/databases/${databaseId}/explorer/tables/${tableName}/columns/${columnName}?schema=${schema}`,
      {
        method: "DELETE",
      },
    );
  },

  // Create index
  createIndex: async (databaseId, tableName, indexData) => {
    return fetchApi(
      `/databases/${databaseId}/explorer/tables/${tableName}/indexes`,
      {
        method: "POST",
        body: JSON.stringify(indexData),
      },
    );
  },

  // Drop index
  dropIndex: async (databaseId, indexName, schema = "public") => {
    return fetchApi(
      `/databases/${databaseId}/explorer/indexes/${indexName}?schema=${schema}`,
      {
        method: "DELETE",
      },
    );
  },

  // Get database stats
  getStats: async (databaseId) => {
    return fetchApi(`/databases/${databaseId}/explorer/stats`);
  },

  // Test connection
  testConnection: async (databaseId) => {
    return fetchApi(`/databases/${databaseId}/explorer/connection-test`);
  },
};

// ============================================
// BILLING API
// ============================================

export const billingApi = {
  // Get all plans (public)
  getPlans: async () => {
    return fetchApi("/billing/plans");
  },

  // Get Lemon Squeezy checkout URL for a tier
  getCheckoutUrl: async (tier) => {
    return fetchApi(`/billing/checkout/${tier}`);
  },

  // Get current subscription for the logged-in user
  getCurrentPlan: async () => {
    return fetchApi("/billing/current");
  },
};

// ============================================
// SUBSCRIPTION API
// ============================================

export const subscriptionApi = {
  // Check if auto-renewal is active
  getRenewalStatus: async () => {
    return fetchApi("/subscription/renewal-status");
  },

  // Cancel auto-renewal (subscription stays active until period end)
  cancelRenewal: async () => {
    return fetchApi("/subscription/cancel-renewal", { method: "POST" });
  },

  // Resume auto-renewal
  resumeRenewal: async () => {
    return fetchApi("/subscription/resume-renewal", { method: "POST" });
  },
};

// ============================================
// VOUCHER API
// ============================================

export const voucherApi = {
  redeem: async (code) => {
    return fetchApi("/vouchers/redeem", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
  },
};

// ============================================
// TEAMS API
// ============================================

export const teamsApi = {
  // List my teams
  list: async () => {
    return fetchApi("/teams");
  },

  // Get team details
  get: async (teamId) => {
    return fetchApi(`/teams/${teamId}`);
  },

  // Create team
  create: async (name, description = "") => {
    return fetchApi("/teams", {
      method: "POST",
      body: JSON.stringify({ name, description }),
    });
  },

  // Update team
  update: async (teamId, data) => {
    return fetchApi(`/teams/${teamId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  // Delete team
  delete: async (teamId) => {
    return fetchApi(`/teams/${teamId}`, { method: "DELETE" });
  },

  // List team members
  listMembers: async (teamId) => {
    return fetchApi(`/teams/${teamId}/members`);
  },

  // Invite member
  inviteMember: async (teamId, email, role = "member") => {
    return fetchApi(`/teams/${teamId}/invites`, {
      method: "POST",
      body: JSON.stringify({ email, role }),
    });
  },

  // List pending invites
  listInvites: async (teamId) => {
    return fetchApi(`/teams/${teamId}/invites`);
  },

  // Revoke invite
  revokeInvite: async (teamId, inviteId) => {
    return fetchApi(`/teams/${teamId}/invites/${inviteId}`, {
      method: "DELETE",
    });
  },

  // Accept invite
  acceptInvite: async (token) => {
    return fetchApi(`/teams/invites/${token}/accept`, { method: "POST" });
  },

  // Decline invite
  declineInvite: async (token) => {
    return fetchApi(`/teams/invites/${token}/decline`, { method: "POST" });
  },

  // Update member role
  updateMemberRole: async (teamId, userId, role) => {
    return fetchApi(`/teams/${teamId}/members/${userId}`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    });
  },

  // Remove member
  removeMember: async (teamId, userId) => {
    return fetchApi(`/teams/${teamId}/members/${userId}`, { method: "DELETE" });
  },

  // Leave team
  leave: async (teamId) => {
    return fetchApi(`/teams/${teamId}/leave`, { method: "POST" });
  },

  // Share database with team
  shareDatabase: async (
    teamId,
    databaseId,
    canWrite = false,
    canDelete = false,
  ) => {
    return fetchApi(`/teams/${teamId}/databases`, {
      method: "POST",
      body: JSON.stringify({
        database_id: databaseId,
        can_write: canWrite,
        can_delete: canDelete,
      }),
    });
  },

  // List team databases
  listDatabases: async (teamId) => {
    return fetchApi(`/teams/${teamId}/databases`);
  },

  // Unshare database
  unshareDatabase: async (teamId, databaseId) => {
    return fetchApi(`/teams/${teamId}/databases/${databaseId}`, {
      method: "DELETE",
    });
  },
};

// ============================================
// ACTIVITY API
// ============================================

export const activityApi = {
  // Get activity logs
  getLogs: async (options = {}) => {
    const { limit = 50, offset = 0, action } = options;
    let url = `/activity/logs?limit=${limit}&offset=${offset}`;
    if (action) url += `&action=${action}`;
    return fetchApi(url);
  },

  // Get database activity
  getDatabaseLogs: async (databaseId, limit = 50) => {
    return fetchApi(`/activity/logs/database/${databaseId}?limit=${limit}`);
  },

  // Get activity summary
  getSummary: async () => {
    return fetchApi("/activity/summary");
  },

  // Get warnings
  getWarnings: async (options = {}) => {
    const { resolved = false, warningType, limit = 50 } = options;
    let url = `/activity/warnings?resolved=${resolved}&limit=${limit}`;
    if (warningType) url += `&warning_type=${warningType}`;
    return fetchApi(url);
  },

  // Get active warnings
  getActiveWarnings: async () => {
    return fetchApi("/activity/warnings/active");
  },

  // Resolve warning
  resolveWarning: async (warningId) => {
    return fetchApi(`/activity/warnings/${warningId}/resolve`, {
      method: "POST",
    });
  },

  // Resolve all warnings
  resolveAllWarnings: async () => {
    return fetchApi("/activity/warnings/resolve-all", { method: "POST" });
  },

  // Get unread notifications
  getUnreadNotifications: async () => {
    return fetchApi("/notifications/unread");
  },

  // Get all notifications
  getNotifications: async (options = {}) => {
    const { limit = 50, offset = 0 } = options;
    return fetchApi(`/notifications?limit=${limit}&offset=${offset}`);
  },

  // Mark notification as read
  markNotificationAsRead: async (notificationId) => {
    return fetchApi(`/notifications/${notificationId}/read`, {
      method: "POST",
    });
  },

  // Delete notification
  deleteNotification: async (notificationId) => {
    return fetchApi(`/notifications/${notificationId}`, { method: "DELETE" });
  },
};

// ============================================
// EXTENSIONS API
// ============================================

export const extensionsApi = {
  // List available/enabled/unavailable extensions for a database
  list: async (databaseId) => {
    return fetchApi(`/databases/${databaseId}/extensions`);
  },

  // Enable an extension
  enable: async (databaseId, extensionName) => {
    return fetchApi(`/databases/${databaseId}/extensions/${extensionName}`, {
      method: "POST",
    });
  },

  // Disable an extension
  disable: async (databaseId, extensionName) => {
    return fetchApi(`/databases/${databaseId}/extensions/${extensionName}`, {
      method: "DELETE",
    });
  },
};

// ============================================
// TOOLS API — Migration + External Explorer
// ============================================

export const toolsApi = {
  // Migration
  migrateEstimate: async (sourceUrl) =>
    fetchApi("/tools/migrate/estimate", {
      method: "POST",
      body: JSON.stringify({ source_url: sourceUrl }),
    }),

  migrateStart: async (sourceUrl, targetDbName, pgVersion = "16") =>
    fetchApi("/tools/migrate/start", {
      method: "POST",
      body: JSON.stringify({
        source_url: sourceUrl,
        target_db_name: targetDbName,
        pg_version: pgVersion,
      }),
    }),

  // External explorer
  explorerConnect: async (connectionUrl) =>
    fetchApi("/tools/explorer/connect", {
      method: "POST",
      body: JSON.stringify({ connection_url: connectionUrl }),
    }),

  explorerTableData: async (connectionUrl, tableName) =>
    fetchApi(`/tools/explorer/table/${tableName}`, {
      method: "POST",
      body: JSON.stringify({ connection_url: connectionUrl }),
    }),

  explorerQuery: async (connectionUrl, query) =>
    fetchApi("/tools/explorer/query", {
      method: "POST",
      body: JSON.stringify({ connection_url: connectionUrl, query }),
    }),
};

// ============================================
// REDIS API
// ============================================

export const redisApi = {
  list: async () => fetchApi("/redis"),

  create: async (nameSuffix = "") =>
    fetchApi("/redis", {
      method: "POST",
      body: JSON.stringify({ name_suffix: nameSuffix }),
    }),

  get: async (id) => fetchApi(`/redis/${id}`),

  delete: async (id) => fetchApi(`/redis/${id}`, { method: "DELETE" }),

  resume: async (id) => fetchApi(`/redis/${id}/resume`, { method: "POST" }),

  regenPassword: async (id) =>
    fetchApi(`/redis/${id}/regen-password`, { method: "POST" }),

  getConnection: async (id) => fetchApi(`/redis/${id}/connection`),

  getStats: async (id) => fetchApi(`/redis/${id}/stats`),

  listKeys: async (id, pattern = "*", cursor = 0, count = 100) =>
    fetchApi(
      `/redis/${id}/keys?pattern=${encodeURIComponent(pattern)}&cursor=${cursor}&count=${count}`,
    ),

  getKeyValue: async (id, key) =>
    fetchApi(`/redis/${id}/keys/value?key=${encodeURIComponent(key)}`),

  deleteKey: async (id, key) =>
    fetchApi(`/redis/${id}/keys/single?key=${encodeURIComponent(key)}`, {
      method: "DELETE",
    }),

  flushKeys: async (id) => fetchApi(`/redis/${id}/keys`, { method: "DELETE" }),
};

export { ApiError };
