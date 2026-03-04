# CocoDB API Documentation

**Base URL:** `http://127.0.0.1:8000`
**Authentication:** Bearer Token (from Cocobase SDK)

---

## 📋 Table of Contents

1. [Databases](#databases)
2. [Database Explorer](#database-explorer)
3. [Activity & Warnings](#activity--warnings)
4. [Notifications](#notifications)
5. [Billing](#billing)
6. [Teams](#teams)
7. [Error Responses](#error-responses)

---

## Databases

### List All Databases
```
GET /databases?skip=0&limit=100
Authorization: Bearer <token>
```

**Response:**
```json
{
  "databases": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "user_id": "user_123",
      "db_name": "my_app_db",
      "status": "active",
      "plan": "hobby",
      "region": "us-east",
      "storage_mb": 512,
      "max_storage_mb": 1024,
      "current_connections": 2,
      "max_connections": 10,
      "compute_units": 2,
      "connection_string": "postgresql://...",
      "created_at": "2026-02-01T10:30:00Z",
      "updated_at": "2026-02-04T10:35:00Z"
    }
  ],
  "total": 5,
  "skip": 0,
  "limit": 100
}
```

---

### Get Single Database
```
GET /databases/{database_id}
Authorization: Bearer <token>
```

**Response:** Single database object (see above)

---

### Create Database
```
POST /databases
Authorization: Bearer <token>
Content-Type: application/json

{
  "name_suffix": "my_app"
}
```

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "db_name": "db_my_app_5a0c",
  "status": "provisioning",
  "created_at": "2026-02-04T10:30:00Z"
}
```

---

### Delete Database
```
DELETE /databases/{database_id}
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Database deleted successfully"
}
```

---

### Resume Paused Database
```
POST /databases/{database_id}/resume
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "active",
  "resumed_at": "2026-02-04T10:35:00Z"
}
```

---

### Get Database Metrics
```
GET /databases/{database_id}/metrics?days=7
Authorization: Bearer <token>
```

**Response:**
```json
{
  "cpu_usage": [70, 65, 72, 68, 75, 70, 69],
  "memory_usage": [45, 48, 50, 46, 52, 48, 47],
  "queries_per_second": [12, 15, 18, 14, 20, 16, 13],
  "connections": [3, 4, 5, 4, 6, 5, 4],
  "storage_growth_mb": [0, 5, 8, 2, 10, 3, 1]
}
```

---

### Get Connection String
```
GET /databases/{database_id}/connection-string
Authorization: Bearer <token>
```

**Response:**
```json
{
  "connection_string": "postgresql://user:password@host:5432/database",
  "host": "host.example.com",
  "port": 5432,
  "database": "db_myapp_5a0c",
  "username": "u_klqfe1xz"
}
```

---

## Database Explorer

### List Tables
```
GET /databases/{database_id}/explorer/tables?schema=public
Authorization: Bearer <token>
```

**Response:**
```json
{
  "tables": [
    {
      "name": "users",
      "schema": "public",
      "row_count": 1250,
      "size_bytes": 65536,
      "created_at": "2026-02-01T10:30:00Z"
    }
  ],
  "total": 8
}
```

---

### Get Table Schema
```
GET /databases/{database_id}/explorer/tables/{table_name}?schema=public
Authorization: Bearer <token>
```

**Response:**
```json
{
  "name": "users",
  "schema": "public",
  "row_count": 1250,
  "columns": [
    {
      "name": "id",
      "data_type": "integer",
      "is_primary_key": true,
      "is_nullable": false,
      "max_length": null,
      "default_value": null
    },
    {
      "name": "email",
      "data_type": "character varying",
      "is_nullable": false,
      "max_length": 255,
      "default_value": null
    }
  ],
  "indexes": [
    {
      "name": "users_email_idx",
      "columns": ["email"],
      "is_primary": false,
      "is_unique": true
    }
  ]
}
```

---

### Get Table Data
```
GET /databases/{database_id}/explorer/tables/{table_name}/data?limit=100&offset=0&order_by=created_at&order_dir=DESC&schema=public
Authorization: Bearer <token>
```

**Response:**
```json
{
  "columns": ["id", "email", "name", "created_at"],
  "rows": [
    {
      "id": 1,
      "email": "user@example.com",
      "name": "John Doe",
      "created_at": "2026-02-04T10:30:00Z"
    }
  ],
  "row_count": 1250,
  "limit": 100,
  "offset": 0
}
```

---

### Create Table
```
POST /databases/{database_id}/explorer/tables
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "products",
  "schema": "public",
  "columns": [
    {
      "name": "id",
      "data_type": "integer",
      "is_primary_key": true,
      "is_nullable": false
    },
    {
      "name": "name",
      "data_type": "character varying",
      "is_nullable": false,
      "max_length": 255
    }
  ]
}
```

**Response:**
```json
{
  "name": "products",
  "schema": "public",
  "created_at": "2026-02-04T10:35:00Z"
}
```

---

### Drop (Delete) Table
```
DELETE /databases/{database_id}/explorer/tables/{table_name}?schema=public&cascade=false
Authorization: Bearer <token>
```

**Parameters:**
- `cascade` (boolean, optional) - Drop dependent objects (default: false)

**Response:**
```json
{
  "success": true,
  "message": "Table 'users' dropped successfully",
  "table_name": "users",
  "dropped_at": "2026-02-04T10:35:00Z"
}
```

---

### Truncate Table (Empty Contents)
```
POST /databases/{database_id}/explorer/tables/{table_name}/truncate?schema=public
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Table 'logs' truncated successfully",
  "rows_deleted": 5000,
  "truncated_at": "2026-02-04T10:35:00Z"
}
```

---

### Insert Rows
```
POST /databases/{database_id}/explorer/tables/{table_name}/rows
Authorization: Bearer <token>
Content-Type: application/json

{
  "rows": [
    {
      "id": 1,
      "email": "user1@example.com",
      "name": "User One"
    },
    {
      "id": 2,
      "email": "user2@example.com",
      "name": "User Two"
    }
  ],
  "schema_name": "public"
}
```

**Response:**
```json
{
  "success": true,
  "message": "2 rows inserted",
  "rows_affected": 2
}
```

---

### Update Rows
```
PUT /databases/{database_id}/explorer/tables/{table_name}/rows
Authorization: Bearer <token>
Content-Type: application/json

{
  "updates": {
    "status": "active"
  },
  "where": "id > :min_id",
  "where_params": {
    "min_id": 100
  },
  "schema_name": "public"
}
```

**Response:**
```json
{
  "success": true,
  "message": "150 rows updated",
  "rows_affected": 150
}
```

---

### Delete Rows
```
DELETE /databases/{database_id}/explorer/tables/{table_name}/rows
Authorization: Bearer <token>
Content-Type: application/json

{
  "where": "status = :status",
  "where_params": {
    "status": "deleted"
  },
  "schema_name": "public"
}
```

**Response:**
```json
{
  "success": true,
  "message": "25 rows deleted",
  "rows_affected": 25
}
```

---

### Add Column
```
POST /databases/{database_id}/explorer/tables/{table_name}/columns
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "age",
  "data_type": "integer",
  "is_nullable": true,
  "default_value": null
}
```

**Response:**
```json
{
  "success": true,
  "message": "Column 'age' added to table 'users'",
  "column_name": "age"
}
```

---

### Drop Column
```
DELETE /databases/{database_id}/explorer/tables/{table_name}/columns/{column_name}?schema=public
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Column 'deprecated_field' dropped from table 'users'",
  "column_name": "deprecated_field"
}
```

---

### Create Index
```
POST /databases/{database_id}/explorer/tables/{table_name}/indexes
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "users_email_idx",
  "columns": ["email"],
  "is_unique": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Index 'users_email_idx' created",
  "index_name": "users_email_idx"
}
```

---

### Drop Index
```
DELETE /databases/{database_id}/explorer/indexes/{index_name}?schema=public
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Index 'users_email_idx' dropped",
  "index_name": "users_email_idx"
}
```

---

### Execute SQL Query (Read-Only)
```
POST /databases/{database_id}/explorer/query
Authorization: Bearer <token>
Content-Type: application/json

{
  "query": "SELECT * FROM users WHERE age > 18"
}
```

**Response:**
```json
{
  "columns": ["id", "email", "age"],
  "rows": [
    {"id": 1, "email": "user@example.com", "age": 25}
  ],
  "row_count": 1
}
```

---

### Execute SQL (Full Access)
```
POST /databases/{database_id}/explorer/sql
Authorization: Bearer <token>
Content-Type: application/json

{
  "sql": "UPDATE users SET status = 'active' WHERE id = :id",
  "params": {
    "id": 123
  }
}
```

**Response:**
```json
{
  "type": "update",
  "rows_affected": 1,
  "message": "Query executed successfully"
}
```

---

### Get Database Stats
```
GET /databases/{database_id}/explorer/stats
Authorization: Bearer <token>
```

**Response:**
```json
{
  "table_count": 8,
  "total_rows": 15000,
  "total_size_mb": 256,
  "last_updated": "2026-02-04T10:35:00Z"
}
```

---

### Test Connection
```
GET /databases/{database_id}/explorer/connection-test
Authorization: Bearer <token>
```

**Response:**
```json
{
  "status": "success",
  "message": "Connection successful",
  "response_time_ms": 45
}
```

---

## Activity & Warnings

### Get Activity Logs
```
GET /activity/logs?limit=50&offset=0&action=CREATE_TABLE
Authorization: Bearer <token>
```

**Response:**
```json
{
  "logs": [
    {
      "id": "log_123",
      "action": "CREATE_TABLE",
      "resource_type": "table",
      "resource_id": "users",
      "database_id": "db_123",
      "description": "Created table 'users'",
      "user_id": "user_123",
      "timestamp": "2026-02-04T10:30:00Z"
    }
  ],
  "total": 156,
  "limit": 50,
  "offset": 0
}
```

---

### Get Database Activity
```
GET /activity/logs/database/{database_id}?limit=50
Authorization: Bearer <token>
```

**Response:** Same as above, filtered by database

---

### Get Activity Summary
```
GET /activity/summary
Authorization: Bearer <token>
```

**Response:**
```json
{
  "total_actions_today": 45,
  "total_actions_this_week": 312,
  "most_active_action": "SELECT",
  "databases_modified_today": 3,
  "tables_modified_today": 7
}
```

---

### Get Warnings
```
GET /activity/warnings?resolved=false&warning_type=DISK_FULL&limit=50
Authorization: Bearer <token>
```

**Response:**
```json
{
  "warnings": [
    {
      "id": "warn_123",
      "type": "DISK_FULL",
      "severity": "high",
      "database_id": "db_123",
      "message": "Database storage is at 95% capacity",
      "created_at": "2026-02-04T09:00:00Z",
      "resolved": false
    }
  ],
  "total": 3
}
```

---

### Get Active Warnings
```
GET /activity/warnings/active
Authorization: Bearer <token>
```

**Response:** Same as above, but only unresolved warnings

---

### Resolve Warning
```
POST /activity/warnings/{warning_id}/resolve
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Warning resolved",
  "warning_id": "warn_123",
  "resolved_at": "2026-02-04T10:35:00Z"
}
```

---

### Resolve All Warnings
```
POST /activity/warnings/resolve-all
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "3 warnings resolved",
  "resolved_count": 3
}
```

---

## Notifications

### Get Unread Notifications
```
GET /notifications/unread
Authorization: Bearer <token>
```

**Response:**
```json
{
  "notifications": [
    {
      "id": "notif_123",
      "user_id": "user_123",
      "type": "BILLING",
      "title": "Subscription Expiring Soon",
      "message": "Your Hobby subscription expires in 7 days",
      "action_url": "/billing",
      "read": false,
      "created_at": "2026-02-04T10:30:00Z"
    }
  ],
  "total": 3
}
```

---

### Get All Notifications
```
GET /notifications?limit=50&offset=0
Authorization: Bearer <token>
```

**Response:**
```json
{
  "notifications": [
    {
      "id": "notif_123",
      "user_id": "user_123",
      "type": "DATABASE",
      "title": "Database Created",
      "message": "Your database 'my_app_db' has been created",
      "action_url": "/databases/db_123",
      "read": true,
      "created_at": "2026-02-04T10:30:00Z"
    }
  ],
  "total": 45,
  "limit": 50,
  "offset": 0
}
```

---

### Get Unread Count
```
GET /notifications/count/unread
Authorization: Bearer <token>
```

**Response:**
```json
{
  "unread_count": 3
}
```

---

### Mark Notification as Read
```
POST /notifications/{notification_id}/read
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": "notif_123",
  "read": true,
  "updated_at": "2026-02-04T10:35:00Z"
}
```

---

### Delete Notification
```
DELETE /notifications/{notification_id}
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Notification deleted"
}
```

---

## Billing

### Get All Plans
```
GET /billing/plans
```

**Response:**
```json
{
  "plans": [
    {
      "id": "plan_free",
      "name": "Free",
      "price_monthly": 0,
      "storage_gb": 5,
      "max_databases": 1,
      "max_connections": 5
    },
    {
      "id": "plan_hobby",
      "name": "Hobby",
      "price_monthly": 29,
      "storage_gb": 100,
      "max_databases": 5,
      "max_connections": 20
    }
  ]
}
```

---

### Create Upgrade Checkout
```
POST /billing/upgrade
Authorization: Bearer <token>
Content-Type: application/json

{
  "tier": "hobby",
  "redirect_url": "https://app.example.com/billing/success"
}
```

**Response:**
```json
{
  "checkout_url": "https://payment.provider.com/checkout/session_123",
  "session_id": "session_123"
}
```

---

### Verify Payment
```
GET /billing/verify/{reference}
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "tier": "hobby",
  "verified_at": "2026-02-04T10:35:00Z"
}
```

---

## Teams

### List My Teams
```
GET /teams
Authorization: Bearer <token>
```

**Response:**
```json
{
  "teams": [
    {
      "id": "team_123",
      "name": "My Team",
      "description": "Our development team",
      "owner_id": "user_123",
      "member_count": 4,
      "created_at": "2026-02-01T10:30:00Z"
    }
  ],
  "total": 2
}
```

---

### Get Team Details
```
GET /teams/{team_id}
Authorization: Bearer <token>
```

**Response:** Single team object (see above)

---

### Create Team
```
POST /teams
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Product Team",
  "description": "Building the product"
}
```

**Response:**
```json
{
  "id": "team_456",
  "name": "Product Team",
  "owner_id": "user_123",
  "created_at": "2026-02-04T10:35:00Z"
}
```

---

### Update Team
```
PATCH /teams/{team_id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "New Team Name",
  "description": "Updated description"
}
```

**Response:** Updated team object

---

### Delete Team
```
DELETE /teams/{team_id}
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Team deleted"
}
```

---

### List Team Members
```
GET /teams/{team_id}/members
Authorization: Bearer <token>
```

**Response:**
```json
{
  "members": [
    {
      "id": "user_123",
      "email": "user@example.com",
      "role": "owner",
      "joined_at": "2026-02-01T10:30:00Z"
    },
    {
      "id": "user_456",
      "email": "member@example.com",
      "role": "member",
      "joined_at": "2026-02-02T14:00:00Z"
    }
  ],
  "total": 4
}
```

---

### Invite Member
```
POST /teams/{team_id}/invites
Authorization: Bearer <token>
Content-Type: application/json

{
  "email": "newinvite@example.com",
  "role": "member"
}
```

**Response:**
```json
{
  "id": "invite_789",
  "email": "newinvite@example.com",
  "role": "member",
  "token": "invite_token_xyz",
  "created_at": "2026-02-04T10:35:00Z"
}
```

---

### List Pending Invites
```
GET /teams/{team_id}/invites
Authorization: Bearer <token>
```

**Response:**
```json
{
  "invites": [
    {
      "id": "invite_789",
      "email": "pending@example.com",
      "role": "member",
      "created_at": "2026-02-04T10:30:00Z",
      "expires_at": "2026-02-11T10:30:00Z"
    }
  ],
  "total": 1
}
```

---

### Revoke Invite
```
DELETE /teams/{team_id}/invites/{invite_id}
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Invite revoked"
}
```

---

### Accept Invite
```
POST /teams/invites/{token}/accept
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Invite accepted",
  "team_id": "team_123"
}
```

---

### Decline Invite
```
POST /teams/invites/{token}/decline
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Invite declined"
}
```

---

### Update Member Role
```
PATCH /teams/{team_id}/members/{user_id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "role": "admin"
}
```

**Response:**
```json
{
  "id": "user_456",
  "email": "member@example.com",
  "role": "admin",
  "updated_at": "2026-02-04T10:35:00Z"
}
```

---

### Remove Member
```
DELETE /teams/{team_id}/members/{user_id}
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Member removed"
}
```

---

### Leave Team
```
POST /teams/{team_id}/leave
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "You have left the team"
}
```

---

### Share Database with Team
```
POST /teams/{team_id}/databases
Authorization: Bearer <token>
Content-Type: application/json

{
  "database_id": "db_123",
  "can_write": true,
  "can_delete": false
}
```

**Response:**
```json
{
  "success": true,
  "message": "Database shared with team",
  "database_id": "db_123",
  "permissions": {
    "can_write": true,
    "can_delete": false
  }
}
```

---

### List Team Databases
```
GET /teams/{team_id}/databases
Authorization: Bearer <token>
```

**Response:**
```json
{
  "databases": [
    {
      "id": "db_123",
      "db_name": "team_database",
      "can_write": true,
      "can_delete": false
    }
  ],
  "total": 3
}
```

---

### Unshare Database
```
DELETE /teams/{team_id}/databases/{database_id}
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Database unshared"
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "detail": "Invalid request parameters"
}
```

### 401 Unauthorized
```json
{
  "detail": "Not authenticated"
}
```

### 403 Forbidden
```json
{
  "detail": "You don't have permission to access this resource"
}
```

### 404 Not Found
```json
{
  "detail": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "detail": "An unexpected error occurred"
}
```

---

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created |
| 204 | No Content - Successful deletion |
| 400 | Bad Request - Invalid parameters |
| 401 | Unauthorized - Missing/invalid token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 500 | Internal Server Error - Server issue |

---

## Notes

- All timestamps are in ISO 8601 format (UTC)
- All IDs are UUIDs unless otherwise specified
- Pagination uses `limit` and `offset` parameters
- Optional parameters can be omitted from requests
- Bearer token is required for all authenticated endpoints
- The token comes from the Cocobase SDK (`db.auth.getToken()`)

