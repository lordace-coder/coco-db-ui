# Documentation TODO

Everything that needs to be written up for the CocoDB docs site.

---

## 1. Getting Started

- [ ] What is CocoDB — PostgreSQL + Redis as a service
- [ ] Creating an account
- [ ] Plans overview (Free / Hobby / Pro) — what's included in each
- [ ] Billing — how charges work, Lemon Squeezy checkout flow
- [ ] Upgrading and downgrading — what happens to existing databases and Redis instances

---

## 2. PostgreSQL Databases

### 2.1 Provisioning

- [ ] Creating a database — name suffix, Postgres version (16 vs 17)
- [ ] Connection string format — how to connect from your app
- [ ] Pausing and resuming — when it happens automatically (free tier idle), how to resume manually
- [ ] Deleting a database — what gets removed, irreversibility warning

### 2.2 Database Explorer (UI)

- [ ] Browsing tables and schemas
- [ ] Viewing and editing table data
- [ ] Running raw SQL queries
- [ ] Creating and dropping tables
- [ ] Adding and dropping columns
- [ ] Creating and dropping indexes
- [ ] Truncating tables

### 2.3 Limits and Quotas

- [ ] Storage limits per tier — what happens when you hit 100% (READONLY mode)
- [ ] Connection limits per tier — ALTER USER enforced at Postgres level
- [ ] Row limits per table (free tier)
- [ ] What READONLY mode means — reads still work, writes blocked until storage freed or plan upgraded

### 2.4 Extensions

- [ ] Enabling and disabling extensions from the UI
- [ ] Which extensions are available per tier (free / hobby / pro)
- [ ] Notable extensions: pgvector, postgis, pg_stat_statements, uuid-ossp, pg_trgm

### 2.5 Backups

- [ ] Backup retention per tier (0 days free, 7 days hobby, 30 days pro)
- [ ] How to restore (contact support / manual process)

### 2.6 Metrics

- [ ] Storage usage over time
- [ ] Connection count over time
- [ ] How metrics are collected

---

## 3. Redis

### 3.1 Overview

- [ ] How CocoDB Redis works — shared server, per-user ACL isolation
- [ ] Key prefix system — every key is namespaced to `instancename:` automatically
- [ ] Why the prefix exists — multi-tenant isolation, security
- [ ] What happens if you don't use the prefix — NOPERM error from Redis
- [ ] Clients that handle the prefix automatically (ioredis `keyPrefix`) vs manually

### 3.2 Plans and Limits

- [ ] Free: 1 instance, 25 MB, 10 connections, no persistence, auto-pauses after 7 days idle
- [ ] Hobby: 1 instance, 256 MB, 20 connections, RDB snapshots
- [ ] Pro: 3 instances, 2 GB, 100 connections, RDB + AOF
- [ ] What persistence means — RDB (point-in-time snapshots) vs AOF (append-only log, full durability)
- [ ] What "no persistence" means on free — data is lost if Redis restarts
- [ ] Eviction policy — allkeys-lru (least recently used keys removed when memory is full)
- [ ] Extra instances — $3/month each (hobby/pro only), contact support

### 3.3 Creating an Instance

- [ ] Name suffix — optional, used to generate the instance name
- [ ] What gets provisioned — ACL user, password, key prefix
- [ ] Viewing your instance — memory bar, connection bar, persistence label, status badge

### 3.4 Connecting

- [ ] Connection URL format: `redis://USERNAME:PASSWORD@cocodb-api.cocobase.buzz:6379`
- [ ] Host: `cocodb-api.cocobase.buzz`, Port: `6379`
- [ ] Username: the instance name (e.g. `redis_abc_xyz`)
- [ ] Password: the generated 32-char password

### 3.5 Framework Connection Snippets

- [ ] ioredis (Node.js) — with `keyPrefix` so prefix is automatic
- [ ] node-redis (Node.js) — manual prefix on every key
- [ ] redis-py (Python)
- [ ] go-redis (Go)
- [ ] Laravel / PHP — config/database.php with prefix

### 3.6 Instance Management

- [ ] Pausing — what it means (ACL user disabled, connections rejected), when it happens automatically
- [ ] Resuming — re-enables ACL user, checks plan capacity first
- [ ] Regenerating password — old password invalidated immediately, all existing connections killed, shown once
- [ ] Deleting — ACL user revoked, all keys lost, irreversible

### 3.7 Advanced Control (instance detail page)

- [ ] Stats panel — memory %, connection %, key count, hit rate, uptime, total commands processed
- [ ] Stats auto-refresh every 10 seconds
- [ ] Key Browser — scanning keys by pattern (e.g. `session:*`, `user:*`)
- [ ] Viewing key values — string, list, hash, set, zset all supported
- [ ] TTL display — `∞` for no expiry, seconds for expiring keys
- [ ] Deleting individual keys
- [ ] Flush all data — deletes every key in the instance, irreversible, sends notification

### 3.8 Notifications and Alerts

- [ ] 80% memory used — warning notification
- [ ] 95% memory used — critical notification, keys may be evicted
- [ ] 80% connections — warning notification
- [ ] 95% connections — critical notification, new connections may be rejected
- [ ] Auto-pause triggered — notification with link to resume
- [ ] Manual flush — confirmation notification with key count deleted
- [ ] Notification cooldown — same alert won't fire more than once every 6 hours

---

## 4. REST API

### 4.1 Authentication

- [ ] How auth works — Bearer token from Cocobase SDK
- [ ] Getting your token — `db.auth.getToken()`
- [ ] Passing the token — `Authorization: Bearer <token>` header

### 4.2 Databases API

- [ ] `GET /databases` — list all databases
- [ ] `GET /databases/{id}` — get single database
- [ ] `POST /databases` — create database (`name_suffix`, `pg_version`)
- [ ] `DELETE /databases/{id}` — delete database
- [ ] `POST /databases/{id}/resume` — resume paused database
- [ ] `GET /databases/{id}/metrics` — usage metrics
- [ ] `GET /databases/{id}/connection-string` — get connection string

### 4.3 Database Explorer API

- [ ] `GET /databases/{id}/explorer/tables` — list tables
- [ ] `GET /databases/{id}/explorer/tables/{name}` — get table schema
- [ ] `GET /databases/{id}/explorer/tables/{name}/data` — get table rows (pagination, ordering)
- [ ] `POST /databases/{id}/explorer/query` — read-only SQL query
- [ ] `POST /databases/{id}/explorer/sql` — execute any SQL
- [ ] `POST /databases/{id}/explorer/tables` — create table
- [ ] `DELETE /databases/{id}/explorer/tables/{name}` — drop table
- [ ] `POST /databases/{id}/explorer/tables/{name}/truncate` — truncate table
- [ ] `POST /databases/{id}/explorer/tables/{name}/rows` — insert rows
- [ ] `PUT /databases/{id}/explorer/tables/{name}/rows` — update rows
- [ ] `DELETE /databases/{id}/explorer/tables/{name}/rows` — delete rows
- [ ] `POST /databases/{id}/explorer/tables/{name}/columns` — add column
- [ ] `DELETE /databases/{id}/explorer/tables/{name}/columns/{col}` — drop column
- [ ] `POST /databases/{id}/explorer/tables/{name}/indexes` — create index
- [ ] `DELETE /databases/{id}/explorer/indexes/{name}` — drop index
- [ ] `GET /databases/{id}/explorer/stats` — database stats
- [ ] `GET /databases/{id}/explorer/connection-test` — test connection

### 4.4 Redis API

- [ ] `GET /redis` — list all Redis instances
- [ ] `POST /redis` — create instance (`name_suffix`)
- [ ] `GET /redis/{id}` — get instance details
- [ ] `DELETE /redis/{id}` — delete instance
- [ ] `POST /redis/{id}/resume` — resume paused instance
- [ ] `POST /redis/{id}/regen-password` — regenerate password (returns new URL + credentials, shown once)
- [ ] `GET /redis/{id}/connection` — full connection info + framework snippets
- [ ] `GET /redis/{id}/stats` — live stats (memory, connections, key count, hit rate, uptime)
- [ ] `GET /redis/{id}/keys` — browse keys (`pattern`, `cursor`, `count` params)
- [ ] `GET /redis/{id}/keys/value` — get value of a key (`key` query param)
- [ ] `DELETE /redis/{id}/keys/single` — delete one key (`key` query param)
- [ ] `DELETE /redis/{id}/keys` — flush all keys for this instance

### 4.5 Extensions API

- [ ] `GET /databases/{id}/extensions` — list available/enabled extensions
- [ ] `POST /databases/{id}/extensions/{name}` — enable extension
- [ ] `DELETE /databases/{id}/extensions/{name}` — disable extension

### 4.6 Billing API

- [ ] `GET /billing/plans` — list all plans with limits and features
- [ ] `GET /billing/checkout/{tier}` — get Lemon Squeezy checkout URL
- [ ] `GET /billing/current` — get current subscription

### 4.7 Subscription API

- [ ] `GET /subscription/renewal-status` — check if auto-renewal is active
- [ ] `POST /subscription/cancel-renewal` — cancel auto-renewal
- [ ] `POST /subscription/resume-renewal` — resume auto-renewal

### 4.8 Teams API

- [ ] `GET /teams` — list teams
- [ ] `POST /teams` — create team
- [ ] `GET /teams/{id}` — get team details
- [ ] `PATCH /teams/{id}` — update team
- [ ] `DELETE /teams/{id}` — delete team
- [ ] `GET /teams/{id}/members` — list members
- [ ] `POST /teams/{id}/invites` — invite member by email
- [ ] `GET /teams/{id}/invites` — list pending invites
- [ ] `DELETE /teams/{id}/invites/{inviteId}` — revoke invite
- [ ] `POST /teams/invites/{token}/accept` — accept invite
- [ ] `POST /teams/invites/{token}/decline` — decline invite
- [ ] `PATCH /teams/{id}/members/{userId}` — update member role
- [ ] `DELETE /teams/{id}/members/{userId}` — remove member
- [ ] `POST /teams/{id}/leave` — leave team
- [ ] `POST /teams/{id}/databases` — share database with team
- [ ] `GET /teams/{id}/databases` — list team databases
- [ ] `DELETE /teams/{id}/databases/{dbId}` — unshare database

### 4.9 Activity API

- [ ] `GET /activity/logs` — activity logs (`limit`, `offset`, `action` filters)
- [ ] `GET /activity/logs/database/{id}` — database-specific activity
- [ ] `GET /activity/summary` — activity summary
- [ ] `GET /activity/warnings` — warnings list
- [ ] `GET /activity/warnings/active` — active warnings only
- [ ] `POST /activity/warnings/{id}/resolve` — resolve a warning
- [ ] `POST /activity/warnings/resolve-all` — resolve all warnings

### 4.10 Notifications API

- [ ] `GET /notifications/unread` — unread notifications
- [ ] `GET /notifications` — all notifications
- [ ] `POST /notifications/{id}/read` — mark as read
- [ ] `DELETE /notifications/{id}` — delete notification

### 4.11 Tools API (Migration + External Explorer)

- [ ] `POST /tools/migrate/estimate` — estimate migration from external Postgres URL
- [ ] `POST /tools/migrate/start` — start migration
- [ ] `POST /tools/explorer/connect` — connect to external Postgres by URL
- [ ] `POST /tools/explorer/table/{name}` — browse external table data
- [ ] `POST /tools/explorer/query` — run query on external Postgres

### 4.12 Vouchers API

- [ ] `POST /vouchers/redeem` — redeem a voucher code

---

## 5. Guides (how-to articles)

- [ ] Connect a Next.js app to CocoDB Postgres
- [ ] Connect a Django app to CocoDB Postgres
- [ ] Use pgvector for AI embeddings with CocoDB
- [ ] Cache API responses with CocoDB Redis + ioredis
- [ ] Rate limiting with CocoDB Redis
- [ ] Session storage with CocoDB Redis + express-session
- [ ] Migrate an existing Postgres database to CocoDB
- [ ] Share a database with your team
- [ ] Upgrade from Free to Hobby — what changes

---

## 6. Limits Reference (quick reference table)

- [ ] Full side-by-side table: Free / Hobby / Pro
  - Databases, storage, connections, rows, backup retention, extensions
  - Redis instances, memory, connections, persistence, idle pause
  - Support level, uptime SLA

---

## 7. FAQ

- [ ] Is my data isolated from other users? (Yes — Postgres: separate DB user + schema. Redis: ACL key prefix)
- [ ] What happens if I exceed my storage limit?
- [ ] What happens if I downgrade my plan?
- [ ] Can I get my data back after deleting a database?
- [ ] Why do Redis keys need a prefix?
- [ ] What is allkeys-lru eviction?
- [ ] Does the free Redis instance persist data across restarts?
- [ ] How do I change my Redis password?
- [ ] Can I have multiple Redis instances on free? (No — upgrade required)
- [ ] What extensions are available?
