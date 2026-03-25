"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useDatabaseStore, useExplorerStore } from "@/store";
import { useAuth } from "@/contexts/AuthContext";

/* ── Design tokens (mirrors CocoDB landing) ─────────────────── */
const LIME = "#C8FF00";
const TEAL = "#00FFD1";
const MAUVE = "#A78BFA";
const F = "'IBM Plex Mono', monospace";

/* ── tiny helpers ───────────────────────────────────────────── */
const Tag = ({ children, color = LIME }) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 4,
      background: `${color}12`,
      border: `1px solid ${color}30`,
      color,
      borderRadius: 6,
      padding: "2px 8px",
      fontSize: 9,
      fontWeight: 700,
      letterSpacing: 1.5,
      textTransform: "uppercase",
      fontFamily: F,
    }}
  >
    {children}
  </span>
);

const Dot = ({ color = LIME, pulse = false }) => (
  <span
    style={{
      display: "inline-block",
      width: 6,
      height: 6,
      borderRadius: "50%",
      background: color,
      flexShrink: 0,
      boxShadow: pulse ? `0 0 0 3px ${color}25, 0 0 10px ${color}60` : "none",
      animation: pulse ? "pulse 2s ease-in-out infinite" : "none",
    }}
  />
);

/* ── NULL badge ─────────────────────────────────────────────── */
const NullBadge = () => (
  <span
    style={{
      fontSize: 9,
      color: "rgba(255,255,255,.18)",
      fontFamily: F,
      border: "1px solid rgba(255,255,255,.07)",
      borderRadius: 4,
      padding: "1px 6px",
      letterSpacing: 1,
    }}
  >
    NULL
  </span>
);

/* ── PK badge ───────────────────────────────────────────────── */
const PKBadge = () => (
  <span
    style={{
      fontSize: 8,
      color: LIME,
      fontFamily: F,
      fontWeight: 700,
      border: `1px solid ${LIME}35`,
      background: `${LIME}0a`,
      borderRadius: 4,
      padding: "1px 6px",
      letterSpacing: 1,
    }}
  >
    PK
  </span>
);

/* ── Icon button ─────────────────────────────────────────────── */
const IconBtn = ({ title, onClick, disabled, color, children, size = 30 }) => {
  const [h, setH] = useState(false);
  return (
    <button
      title={title}
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        width: size,
        height: size,
        border: "none",
        borderRadius: 8,
        background: h
          ? color
            ? `${color}15`
            : "rgba(255,255,255,.07)"
          : "transparent",
        color: h ? color || "rgba(255,255,255,.75)" : "rgba(255,255,255,.3)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        transition: "all .18s",
        flexShrink: 0,
        opacity: disabled ? 0.35 : 1,
      }}
    >
      {children}
    </button>
  );
};

/* ── Modal ───────────────────────────────────────────────────── */
const Modal = ({ title, onClose, children, footer }) => (
  <div
    style={{
      position: "fixed",
      inset: 0,
      zIndex: 1000,
      background: "rgba(0,0,0,.65)",
      backdropFilter: "blur(12px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 20,
      animation: "fadeIn .2s ease",
    }}
  >
    <div
      style={{
        background: "#0f0f0f",
        border: "1px solid rgba(255,255,255,.07)",
        borderRadius: 18,
        width: "100%",
        maxWidth: 480,
        maxHeight: "82vh",
        display: "flex",
        flexDirection: "column",
        boxShadow: `0 40px 100px rgba(0,0,0,.7), 0 0 0 1px rgba(255,255,255,.04)`,
        animation: "slideUp .28s cubic-bezier(.16,1,.3,1)",
      }}
    >
      {/* header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "18px 22px",
          borderBottom: "1px solid rgba(255,255,255,.05)",
        }}
      >
        <span
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: "#fff",
            fontFamily: F,
            letterSpacing: 0.3,
          }}
        >
          {title}
        </span>
        <IconBtn title="Close" onClick={onClose} size={28}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M1 1l12 12M13 1L1 13"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </IconBtn>
      </div>
      {/* body */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "18px 22px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {children}
      </div>
      {/* footer */}
      {footer && (
        <div
          style={{
            padding: "14px 22px",
            borderTop: "1px solid rgba(255,255,255,.05)",
            display: "flex",
            justifyContent: "flex-end",
            gap: 10,
          }}
        >
          {footer}
        </div>
      )}
    </div>
  </div>
);

/* ── Field input ─────────────────────────────────────────────── */
const FieldInput = ({
  label,
  type,
  required,
  placeholder,
  value,
  onChange,
}) => (
  <div>
    <div
      style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}
    >
      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
          color: "rgba(255,255,255,.55)",
          fontFamily: F,
        }}
      >
        {label}
      </span>
      {required && (
        <span style={{ color: "#ff6b6b", fontSize: 10 }}>required</span>
      )}
      {type && (
        <span
          style={{
            fontSize: 8,
            color: "rgba(255,255,255,.2)",
            fontFamily: F,
            border: "1px solid rgba(255,255,255,.08)",
            borderRadius: 3,
            padding: "1px 5px",
            letterSpacing: 0.8,
          }}
        >
          {type}
        </span>
      )}
    </div>
    <input
      type="text"
      value={value ?? ""}
      onChange={onChange}
      placeholder={placeholder || (required ? "Required" : "NULL")}
      style={{
        width: "100%",
        padding: "9px 12px",
        fontFamily: F,
        fontSize: 12,
        background: "rgba(255,255,255,.04)",
        border: "1px solid rgba(255,255,255,.08)",
        borderRadius: 9,
        color: "#fff",
        outline: "none",
        transition: "border-color .2s, box-shadow .2s",
        boxSizing: "border-box",
      }}
      onFocus={(e) => {
        e.target.style.borderColor = `${LIME}55`;
        e.target.style.boxShadow = `0 0 0 3px ${LIME}0d`;
      }}
      onBlur={(e) => {
        e.target.style.borderColor = "rgba(255,255,255,.08)";
        e.target.style.boxShadow = "none";
      }}
    />
  </div>
);

/* ── Pill button ─────────────────────────────────────────────── */
const Btn = ({ children, onClick, disabled, variant = "ghost", color }) => {
  const [h, setH] = useState(false);
  const styles = {
    primary: {
      background: h ? "#d4ff1a" : LIME,
      color: "#080808",
      border: "none",
    },
    danger: {
      background: h ? "#ff4040" : "#e63333",
      color: "#fff",
      border: "none",
    },
    ghost: {
      background: h ? "rgba(255,255,255,.06)" : "transparent",
      color: h ? "rgba(255,255,255,.75)" : "rgba(255,255,255,.35)",
      border: "1px solid rgba(255,255,255,.08)",
    },
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        padding: "8px 18px",
        borderRadius: 9,
        fontFamily: F,
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: 0.5,
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "all .18s",
        opacity: disabled ? 0.5 : 1,
        ...styles[variant],
      }}
    >
      {children}
    </button>
  );
};

/* ══════════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════════ */
export default function TableBrowserPage() {
  const { id } = useParams();
  const { loading: authLoading } = useAuth();
  const { currentDatabase, fetchDatabase } = useDatabaseStore();
  const {
    tables,
    selectedTable,
    tableSchema,
    tableData,
    pagination,
    loading,
    saving,
    error,
    fetchTables,
    fetchTableSchema,
    fetchTableData,
    refreshTableData,
    insertRow,
    updateRow,
    deleteRow,
    changePage,
    setSelectedTable,
  } = useExplorerStore();

  const [activeTab, setActiveTab] = useState("data");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [editedData, setEditedData] = useState({});
  const [newRowData, setNewRowData] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [hoveredRow, setHoveredRow] = useState(null);

  useEffect(() => {
    if (!authLoading && id) loadData();
  }, [authLoading, id]);

  const loadData = async () => {
    try {
      await fetchDatabase(id);
      const list = await fetchTables(id);
      if (list?.length > 0) await selectTable(list[0].name);
    } catch (err) {
      console.error(err);
    }
  };

  const selectTable = async (name) => {
    setSelectedTable(name);
    setEditingRow(null);
    try {
      await Promise.all([
        fetchTableSchema(id, name),
        fetchTableData(id, name, { limit: 50, offset: 0 }),
      ]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRefresh = async () => {
    if (selectedTable) await refreshTableData(id, selectedTable);
  };

  const getPKCols = useCallback(
    () =>
      tableSchema?.columns
        ?.filter((c) => c.is_primary_key)
        .map((c) => c.name) || [],
    [tableSchema],
  );

  const buildWhere = useCallback(
    (row) => {
      const pks = getPKCols();
      const cols = pks.length
        ? pks
        : tableSchema?.columns?.map((c) => c.name) || [];
      const where = cols.map((c) => `${c} = :${c}`).join(" AND ");
      const params = {};
      cols.forEach((c) => {
        params[c] = row[c];
      });
      return { where, params };
    },
    [tableSchema, getPKCols],
  );

  const handleAddRow = async () => {
    try {
      await insertRow(id, selectedTable, newRowData);
      setShowAddModal(false);
      setNewRowData({});
    } catch (err) {
      console.error(err);
    }
  };

  const saveEdit = async (orig) => {
    try {
      const { where, params } = buildWhere(orig);
      const updates = {};
      Object.keys(editedData).forEach((k) => {
        if (editedData[k] !== orig[k]) updates[k] = editedData[k];
      });
      if (Object.keys(updates).length > 0)
        await updateRow(id, selectedTable, updates, where, params);
      setEditingRow(null);
      setEditedData({});
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (row) => {
    try {
      const { where, params } = buildWhere(row);
      await deleteRow(id, selectedTable, where, params);
      setDeleteConfirm(null);
    } catch (err) {
      console.error(err);
    }
  };

  const totalPages = Math.ceil(pagination.total / pagination.limit);
  const currentPage = Math.floor(pagination.offset / pagination.limit) + 1;
  const goToPage = (p) =>
    changePage(id, selectedTable, (p - 1) * pagination.limit);

  /* ── loading screen ── */
  if (loading && tables.length === 0)
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "60vh",
          fontFamily: F,
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: 36,
              height: 36,
              border: `2px solid ${LIME}40`,
              borderTopColor: LIME,
              borderRadius: "50%",
              animation: "spin 0.8s linear infinite",
              margin: "0 auto 14px",
            }}
          />
          <p
            style={{
              fontSize: 11,
              color: "rgba(255,255,255,.2)",
              letterSpacing: 2,
            }}
          >
            LOADING TABLES
          </p>
        </div>
      </div>
    );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Instrument+Serif:ital@0;1&display=swap');
        *,*::before,*::after{box-sizing:border-box}
        ::-webkit-scrollbar{width:3px;height:3px}
        ::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:rgba(200,255,0,.2);border-radius:4px}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes pulse{0%,100%{box-shadow:0 0 0 3px ${LIME}25,0 0 10px ${LIME}60}50%{box-shadow:0 0 0 5px ${LIME}12,0 0 18px ${LIME}30}}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
        @keyframes slideUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}
        @keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
        .tbl-row:hover td{background:rgba(200,255,0,.022)!important}
        .tbl-row.editing td{background:rgba(200,255,0,.035)!important}
        .tab-btn{padding:6px 16px;border-radius:8px;border:none;font-family:${F};font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;cursor:pointer;transition:all .2s;background:transparent;color:rgba(255,255,255,.3)}
        .tab-btn.active{background:rgba(200,255,0,.1);color:${LIME};border:1px solid rgba(200,255,0,.2)}
        .tab-btn:hover:not(.active){color:rgba(255,255,255,.6);background:rgba(255,255,255,.04)}
        .tbl-cell{padding:10px 14px;border-bottom:1px solid rgba(255,255,255,.04);vertical-align:middle;white-space:nowrap;font-family:${F};font-size:11px;color:rgba(255,255,255,.5);transition:background .15s}
        .tbl-head{padding:10px 14px;font-family:${F};font-size:9px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;color:rgba(255,255,255,.2);border-bottom:1px solid rgba(255,255,255,.06);white-space:nowrap;background:#0a0a0a;position:sticky;top:0;z-index:5}
        .schema-row:hover td{background:rgba(255,255,255,.025)!important}
        .table-item{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:10px;cursor:pointer;transition:all .2s;border:1px solid transparent;text-align:left;background:transparent;width:100%}
        .table-item:hover{background:rgba(255,255,255,.04);border-color:rgba(255,255,255,.06)}
        .table-item.active{background:rgba(200,255,0,.06);border-color:rgba(200,255,0,.18)}
        .inline-input{width:100%;padding:5px 8px;font-family:${F};font-size:11px;background:rgba(255,255,255,.06);border:1px solid rgba(200,255,0,.3);border-radius:6px;color:#fff;outline:none;box-shadow:0 0 0 3px rgba(200,255,0,.07)}
        .breadcrumb-link{color:rgba(255,255,255,.22);font-size:11px;letter-spacing:.5px;text-decoration:none;font-family:${F};transition:color .2s}
        .breadcrumb-link:hover{color:rgba(255,255,255,.55)}
      `}</style>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          height: "calc(100vh - 8rem)",
          gap: 0,
        }}
      >
        {/* ── Breadcrumb bar ── */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 20,
            flexShrink: 0,
          }}
        >
          <Link href="/databases" className="breadcrumb-link">
            Databases
          </Link>
          <span style={{ color: "rgba(255,255,255,.12)", fontSize: 11 }}>
            ›
          </span>
          <Link href={`/databases/${id}`} className="breadcrumb-link">
            {currentDatabase?.db_name || "Database"}
          </Link>
          <span style={{ color: "rgba(255,255,255,.12)", fontSize: 11 }}>
            ›
          </span>
          <span
            style={{
              fontSize: 11,
              color: "rgba(255,255,255,.5)",
              fontFamily: F,
              letterSpacing: 0.5,
            }}
          >
            Table Browser
          </span>
        </div>

        {/* ── Main layout ── */}
        <div style={{ display: "flex", gap: 14, flex: 1, minHeight: 0 }}>
          {/* ════ SIDEBAR ════ */}
          <div
            style={{
              width: 220,
              flexShrink: 0,
              display: "flex",
              flexDirection: "column",
              background: "#0d0d0d",
              border: "1px solid rgba(255,255,255,.06)",
              borderRadius: 16,
              overflow: "hidden",
            }}
          >
            {/* sidebar header */}
            <div
              style={{
                padding: "14px 16px 12px",
                borderBottom: "1px solid rgba(255,255,255,.05)",
                background: "rgba(255,255,255,.015)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span
                  style={{
                    fontSize: 9,
                    fontWeight: 700,
                    letterSpacing: 2.5,
                    color: "rgba(255,255,255,.2)",
                    fontFamily: F,
                    textTransform: "uppercase",
                  }}
                >
                  Tables
                </span>
                <Tag color={TEAL}>{tables.length}</Tag>
              </div>
            </div>

            {/* table list */}
            <div style={{ flex: 1, overflowY: "auto", padding: 8 }}>
              {tables.length === 0 ? (
                <div style={{ padding: "24px 12px", textAlign: "center" }}>
                  <div style={{ fontSize: 22, marginBottom: 8, opacity: 0.3 }}>
                    ◻
                  </div>
                  <p
                    style={{
                      fontSize: 10,
                      color: "rgba(255,255,255,.2)",
                      fontFamily: F,
                      letterSpacing: 0.5,
                    }}
                  >
                    No tables found
                  </p>
                </div>
              ) : (
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 2 }}
                >
                  {tables.map((t) => (
                    <button
                      key={t.name}
                      onClick={() => selectTable(t.name)}
                      className={`table-item ${selectedTable === t.name ? "active" : ""}`}
                    >
                      {/* table icon */}
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 16 16"
                        fill="none"
                        style={{
                          flexShrink: 0,
                          opacity: selectedTable === t.name ? 1 : 0.35,
                        }}
                      >
                        <rect
                          x="1"
                          y="1"
                          width="14"
                          height="14"
                          rx="2"
                          stroke={
                            selectedTable === t.name ? LIME : "currentColor"
                          }
                          strokeWidth="1.2"
                        />
                        <line
                          x1="1"
                          y1="5.5"
                          x2="15"
                          y2="5.5"
                          stroke={
                            selectedTable === t.name ? LIME : "currentColor"
                          }
                          strokeWidth="1"
                        />
                        <line
                          x1="5.5"
                          y1="5.5"
                          x2="5.5"
                          y2="15"
                          stroke={
                            selectedTable === t.name ? LIME : "currentColor"
                          }
                          strokeWidth="1"
                        />
                      </svg>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <p
                          style={{
                            fontSize: 11,
                            fontWeight: 600,
                            letterSpacing: 0.3,
                            color:
                              selectedTable === t.name
                                ? LIME
                                : "rgba(255,255,255,.55)",
                            fontFamily: F,
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            marginBottom: 1,
                          }}
                        >
                          {t.name}
                        </p>
                        <p
                          style={{
                            fontSize: 9,
                            color: "rgba(255,255,255,.2)",
                            fontFamily: F,
                          }}
                        >
                          {(t.row_count || 0).toLocaleString()} rows
                        </p>
                      </div>
                      {selectedTable === t.name && <Dot color={LIME} pulse />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ════ CONTENT PANEL ════ */}
          <div
            style={{
              flex: 1,
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              background: "#0d0d0d",
              border: "1px solid rgba(255,255,255,.06)",
              borderRadius: 16,
              overflow: "hidden",
            }}
          >
            {selectedTable && tableSchema ? (
              <>
                {/* ── Panel header ── */}
                <div
                  style={{
                    padding: "16px 20px 0",
                    borderBottom: "1px solid rgba(255,255,255,.05)",
                    background: "rgba(255,255,255,.01)",
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      marginBottom: 14,
                    }}
                  >
                    <div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          marginBottom: 4,
                        }}
                      >
                        <h2
                          style={{
                            fontSize: 16,
                            fontWeight: 700,
                            color: "#fff",
                            fontFamily: F,
                            letterSpacing: -0.3,
                            margin: 0,
                          }}
                        >
                          {selectedTable}
                        </h2>
                        <Tag color={LIME}>ACTIVE</Tag>
                      </div>
                      <p
                        style={{
                          fontSize: 10,
                          color: "rgba(255,255,255,.22)",
                          fontFamily: F,
                          margin: 0,
                          letterSpacing: 0.4,
                        }}
                      >
                        {(tableSchema.row_count || 0).toLocaleString()} rows
                        &nbsp;·&nbsp; {tableSchema.columns?.length || 0} columns
                        {tableSchema.columns?.some((c) => c.is_primary_key) && (
                          <span style={{ color: `${LIME}60` }}>
                            {" "}
                            &nbsp;·&nbsp; PK indexed
                          </span>
                        )}
                      </p>
                    </div>
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 6 }}
                    >
                      <IconBtn
                        title="Refresh"
                        onClick={handleRefresh}
                        disabled={loading}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 16 16"
                          fill="none"
                          style={{
                            animation: loading
                              ? "spin .8s linear infinite"
                              : "none",
                          }}
                        >
                          <path
                            d="M13.5 2.5C12.1 1 10.2.2 8 .2 3.7.2.2 3.7.2 8s3.5 7.8 7.8 7.8c3.6 0 6.6-2.4 7.5-5.8"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                          />
                          <path
                            d="M13.5 2.5V6h-3.5"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </IconBtn>
                      <button
                        onClick={() => setShowAddModal(true)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          background: LIME,
                          color: "#080808",
                          border: "none",
                          borderRadius: 9,
                          padding: "8px 16px",
                          fontFamily: F,
                          fontSize: 10,
                          fontWeight: 800,
                          letterSpacing: 1,
                          cursor: "pointer",
                          transition: "all .18s",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.background = "#d4ff1a")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.background = LIME)
                        }
                      >
                        <svg
                          width="11"
                          height="11"
                          viewBox="0 0 11 11"
                          fill="none"
                        >
                          <path
                            d="M5.5 1v9M1 5.5h9"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                          />
                        </svg>
                        ADD ROW
                      </button>
                    </div>
                  </div>

                  {/* Tabs */}
                  <div style={{ display: "flex", gap: 4, paddingBottom: 0 }}>
                    {["data", "schema", "indexes"].map((tab) => (
                      <button
                        key={tab}
                        className={`tab-btn ${activeTab === tab ? "active" : ""}`}
                        onClick={() => setActiveTab(tab)}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>

                {/* ── Error bar ── */}
                {error && (
                  <div
                    style={{
                      margin: "10px 16px 0",
                      padding: "10px 14px",
                      background: "rgba(255,80,80,.08)",
                      border: "1px solid rgba(255,80,80,.18)",
                      borderRadius: 10,
                      fontSize: 11,
                      color: "rgba(255,120,120,.8)",
                      fontFamily: F,
                    }}
                  >
                    {error}
                  </div>
                )}

                {/* ── Tab body ── */}
                <div
                  style={{ flex: 1, overflow: "auto", position: "relative" }}
                >
                  {/* DATA TAB */}
                  {activeTab === "data" && tableData && (
                    <table
                      style={{ width: "100%", borderCollapse: "collapse" }}
                    >
                      <thead>
                        <tr>
                          <th className="tbl-head" style={{ width: 70 }}>
                            ACT
                          </th>
                          {tableData.columns?.map((col) => (
                            <th key={col} className="tbl-head">
                              <span
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 5,
                                }}
                              >
                                {col}
                                {tableSchema.columns?.find(
                                  (c) => c.name === col,
                                )?.is_primary_key && <PKBadge />}
                              </span>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {tableData.rows?.map((row, ri) => (
                          <tr
                            key={ri}
                            className={`tbl-row ${editingRow === ri ? "editing" : ""}`}
                            onMouseEnter={() => setHoveredRow(ri)}
                            onMouseLeave={() => setHoveredRow(null)}
                          >
                            {/* actions cell */}
                            <td
                              className="tbl-cell"
                              style={{ width: 70, padding: "8px 10px" }}
                            >
                              {editingRow === ri ? (
                                <div style={{ display: "flex", gap: 3 }}>
                                  <IconBtn
                                    title="Save"
                                    onClick={() => saveEdit(row)}
                                    disabled={saving}
                                    color={LIME}
                                    size={26}
                                  >
                                    <svg
                                      width="12"
                                      height="12"
                                      viewBox="0 0 12 12"
                                      fill="none"
                                    >
                                      <path
                                        d="M1.5 6.5l3 3 6-6"
                                        stroke="currentColor"
                                        strokeWidth="1.6"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                      />
                                    </svg>
                                  </IconBtn>
                                  <IconBtn
                                    title="Cancel"
                                    onClick={() => {
                                      setEditingRow(null);
                                      setEditedData({});
                                    }}
                                    size={26}
                                    color="#ff6b6b"
                                  >
                                    <svg
                                      width="11"
                                      height="11"
                                      viewBox="0 0 11 11"
                                      fill="none"
                                    >
                                      <path
                                        d="M1 1l9 9M10 1L1 10"
                                        stroke="currentColor"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                      />
                                    </svg>
                                  </IconBtn>
                                </div>
                              ) : (
                                <div
                                  style={{
                                    display: "flex",
                                    gap: 3,
                                    opacity: hoveredRow === ri ? 1 : 0,
                                    transition: "opacity .15s",
                                  }}
                                >
                                  <IconBtn
                                    title="Edit"
                                    onClick={() => {
                                      setEditingRow(ri);
                                      setEditedData({ ...row });
                                    }}
                                    size={26}
                                    color={TEAL}
                                  >
                                    <svg
                                      width="11"
                                      height="11"
                                      viewBox="0 0 11 11"
                                      fill="none"
                                    >
                                      <path
                                        d="M7.5 1.5l2 2L3 10H1V8L7.5 1.5z"
                                        stroke="currentColor"
                                        strokeWidth="1.3"
                                        strokeLinejoin="round"
                                      />
                                    </svg>
                                  </IconBtn>
                                  <IconBtn
                                    title="Delete"
                                    onClick={() => setDeleteConfirm(ri)}
                                    size={26}
                                    color="#ff6b6b"
                                  >
                                    <svg
                                      width="11"
                                      height="11"
                                      viewBox="0 0 11 11"
                                      fill="none"
                                    >
                                      <path
                                        d="M1.5 3h8M4 3V2h3v1M2.5 3l.5 7h5l.5-7"
                                        stroke="currentColor"
                                        strokeWidth="1.3"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                      />
                                    </svg>
                                  </IconBtn>
                                </div>
                              )}
                            </td>
                            {tableData.columns?.map((col) => (
                              <td key={col} className="tbl-cell">
                                {editingRow === ri ? (
                                  <input
                                    className="inline-input"
                                    type="text"
                                    value={editedData[col] ?? ""}
                                    onChange={(e) =>
                                      setEditedData({
                                        ...editedData,
                                        [col]: e.target.value || null,
                                      })
                                    }
                                    placeholder="NULL"
                                  />
                                ) : row[col] === null ? (
                                  <NullBadge />
                                ) : typeof row[col] === "object" ? (
                                  <span
                                    style={{
                                      fontSize: 10,
                                      color: `${MAUVE}90`,
                                      fontFamily: F,
                                    }}
                                  >
                                    {JSON.stringify(row[col]).slice(0, 60)}
                                  </span>
                                ) : (
                                  <span
                                    style={{ color: "rgba(255,255,255,.65)" }}
                                  >
                                    {String(row[col])}
                                  </span>
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                        {tableData.rows?.length === 0 && (
                          <tr>
                            <td
                              colSpan={(tableData.columns?.length || 0) + 1}
                              style={{
                                padding: "60px 20px",
                                textAlign: "center",
                              }}
                            >
                              <div
                                style={{
                                  fontSize: 28,
                                  opacity: 0.15,
                                  marginBottom: 12,
                                }}
                              >
                                ◻◻
                              </div>
                              <p
                                style={{
                                  fontSize: 11,
                                  color: "rgba(255,255,255,.2)",
                                  fontFamily: F,
                                  letterSpacing: 1,
                                }}
                              >
                                TABLE IS EMPTY
                              </p>
                              <p
                                style={{
                                  fontSize: 10,
                                  color: "rgba(255,255,255,.1)",
                                  fontFamily: F,
                                  marginTop: 4,
                                }}
                              >
                                Add the first row to get started
                              </p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  )}

                  {/* SCHEMA TAB */}
                  {activeTab === "schema" && (
                    <table
                      style={{ width: "100%", borderCollapse: "collapse" }}
                    >
                      <thead>
                        <tr>
                          {["Column", "Type", "Nullable", "Default", "Key"].map(
                            (h) => (
                              <th key={h} className="tbl-head">
                                {h}
                              </th>
                            ),
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {tableSchema.columns?.map((col) => (
                          <tr key={col.name} className="schema-row">
                            <td className="tbl-cell">
                              <span style={{ color: "#fff", fontWeight: 600 }}>
                                {col.name}
                              </span>
                            </td>
                            <td className="tbl-cell">
                              <span
                                style={{
                                  background: "rgba(0,255,209,.07)",
                                  border: `1px solid ${TEAL}20`,
                                  color: `${TEAL}bb`,
                                  borderRadius: 5,
                                  padding: "2px 8px",
                                  fontSize: 10,
                                  fontFamily: F,
                                }}
                              >
                                {col.data_type}
                                {col.max_length ? `(${col.max_length})` : ""}
                              </span>
                            </td>
                            <td className="tbl-cell">
                              <span
                                style={{
                                  fontSize: 9,
                                  fontWeight: 700,
                                  letterSpacing: 1,
                                  color: col.is_nullable
                                    ? "rgba(255,255,255,.25)"
                                    : "rgba(255,100,100,.5)",
                                }}
                              >
                                {col.is_nullable ? "YES" : "NO"}
                              </span>
                            </td>
                            <td className="tbl-cell">
                              {col.default_value ? (
                                <span
                                  style={{ color: `${MAUVE}80`, fontSize: 10 }}
                                >
                                  {col.default_value}
                                </span>
                              ) : (
                                <span
                                  style={{
                                    color: "rgba(255,255,255,.12)",
                                    fontSize: 10,
                                  }}
                                >
                                  —
                                </span>
                              )}
                            </td>
                            <td className="tbl-cell">
                              {col.is_primary_key && <PKBadge />}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  {/* INDEXES TAB */}
                  {activeTab === "indexes" && (
                    <table
                      style={{ width: "100%", borderCollapse: "collapse" }}
                    >
                      <thead>
                        <tr>
                          {["Index Name", "Columns", "Type"].map((h) => (
                            <th key={h} className="tbl-head">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {tableSchema.indexes?.map((idx) => (
                          <tr key={idx.name} className="schema-row">
                            <td className="tbl-cell">
                              <span style={{ color: "#fff", fontWeight: 600 }}>
                                {idx.name}
                              </span>
                            </td>
                            <td className="tbl-cell">
                              <span
                                style={{ color: `${TEAL}80`, fontSize: 10 }}
                              >
                                {idx.columns?.join(", ")}
                              </span>
                            </td>
                            <td className="tbl-cell">
                              {idx.is_primary ? (
                                <Tag color={LIME}>Primary</Tag>
                              ) : idx.is_unique ? (
                                <Tag color={MAUVE}>Unique</Tag>
                              ) : (
                                <Tag color="rgba(255,255,255,.3)">Index</Tag>
                              )}
                            </td>
                          </tr>
                        ))}
                        {(!tableSchema.indexes ||
                          tableSchema.indexes.length === 0) && (
                          <tr>
                            <td
                              colSpan={3}
                              style={{
                                padding: "50px 20px",
                                textAlign: "center",
                              }}
                            >
                              <p
                                style={{
                                  fontSize: 11,
                                  color: "rgba(255,255,255,.15)",
                                  fontFamily: F,
                                  letterSpacing: 1,
                                }}
                              >
                                NO INDEXES
                              </p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  )}
                </div>

                {/* ── Pagination ── */}
                {activeTab === "data" &&
                  tableData &&
                  pagination.total > pagination.limit && (
                    <div
                      style={{
                        padding: "12px 20px",
                        borderTop: "1px solid rgba(255,255,255,.05)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        background: "rgba(255,255,255,.01)",
                        flexShrink: 0,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 10,
                          color: "rgba(255,255,255,.2)",
                          fontFamily: F,
                          letterSpacing: 0.5,
                        }}
                      >
                        {pagination.offset + 1}–
                        {Math.min(
                          pagination.offset + pagination.limit,
                          pagination.total,
                        )}
                        <span style={{ color: "rgba(255,255,255,.1)" }}>
                          {" "}
                          / {pagination.total.toLocaleString()} rows
                        </span>
                      </span>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        {[
                          { label: "«", page: 1, disabled: currentPage === 1 },
                          {
                            label: "‹",
                            page: currentPage - 1,
                            disabled: currentPage === 1,
                          },
                        ].map(({ label, page, disabled }) => (
                          <IconBtn
                            key={label}
                            onClick={() => goToPage(page)}
                            disabled={disabled}
                            size={28}
                          >
                            <span style={{ fontFamily: F, fontSize: 13 }}>
                              {label}
                            </span>
                          </IconBtn>
                        ))}
                        <span
                          style={{
                            padding: "4px 14px",
                            background: `${LIME}0f`,
                            border: `1px solid ${LIME}20`,
                            borderRadius: 7,
                            fontSize: 10,
                            color: LIME,
                            fontFamily: F,
                            fontWeight: 700,
                            letterSpacing: 0.5,
                          }}
                        >
                          {currentPage}{" "}
                          <span style={{ color: `${LIME}50` }}>
                            / {totalPages}
                          </span>
                        </span>
                        {[
                          {
                            label: "›",
                            page: currentPage + 1,
                            disabled: currentPage === totalPages,
                          },
                          {
                            label: "»",
                            page: totalPages,
                            disabled: currentPage === totalPages,
                          },
                        ].map(({ label, page, disabled }) => (
                          <IconBtn
                            key={label}
                            onClick={() => goToPage(page)}
                            disabled={disabled}
                            size={28}
                          >
                            <span style={{ fontFamily: F, fontSize: 13 }}>
                              {label}
                            </span>
                          </IconBtn>
                        ))}
                      </div>
                    </div>
                  )}
              </>
            ) : (
              /* empty state */
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                <svg
                  width="48"
                  height="48"
                  viewBox="0 0 48 48"
                  fill="none"
                  style={{ opacity: 0.12 }}
                >
                  <rect
                    x="4"
                    y="4"
                    width="40"
                    height="40"
                    rx="6"
                    stroke="white"
                    strokeWidth="2"
                  />
                  <line
                    x1="4"
                    y1="16"
                    x2="44"
                    y2="16"
                    stroke="white"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="16"
                    y1="16"
                    x2="16"
                    y2="44"
                    stroke="white"
                    strokeWidth="1.5"
                  />
                </svg>
                <p
                  style={{
                    fontSize: 11,
                    color: "rgba(255,255,255,.18)",
                    fontFamily: F,
                    letterSpacing: 1.5,
                  }}
                >
                  SELECT A TABLE
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ════ ADD ROW MODAL ════ */}
      {showAddModal && tableSchema && (
        <Modal
          title={`Insert into ${selectedTable}`}
          onClose={() => {
            setShowAddModal(false);
            setNewRowData({});
          }}
          footer={
            <>
              <Btn
                variant="ghost"
                onClick={() => {
                  setShowAddModal(false);
                  setNewRowData({});
                }}
              >
                Cancel
              </Btn>
              <Btn variant="primary" onClick={handleAddRow} disabled={saving}>
                {saving ? "Inserting…" : "Insert Row →"}
              </Btn>
            </>
          }
        >
          {tableSchema.columns?.map((col) => (
            <FieldInput
              key={col.name}
              label={col.name}
              type={col.data_type}
              required={!col.is_nullable}
              placeholder={
                col.default_value ? `Default: ${col.default_value}` : undefined
              }
              value={newRowData[col.name]}
              onChange={(e) =>
                setNewRowData({
                  ...newRowData,
                  [col.name]: e.target.value || null,
                })
              }
            />
          ))}
        </Modal>
      )}

      {/* ════ DELETE MODAL ════ */}
      {deleteConfirm !== null && tableData?.rows?.[deleteConfirm] && (
        <Modal
          title="Confirm deletion"
          onClose={() => setDeleteConfirm(null)}
          footer={
            <>
              <Btn variant="ghost" onClick={() => setDeleteConfirm(null)}>
                Cancel
              </Btn>
              <Btn
                variant="danger"
                onClick={() => handleDelete(tableData.rows[deleteConfirm])}
                disabled={saving}
              >
                {saving ? "Deleting…" : "Delete Row"}
              </Btn>
            </>
          }
        >
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 14,
              padding: "4px 0",
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                flexShrink: 0,
                background: "rgba(255,80,80,.1)",
                border: "1px solid rgba(255,80,80,.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path
                  d="M2.5 5h13M7 5V3.5h4V5M3.5 5l1 11h9l1-11M7 8v5M11 8v5"
                  stroke="#ff6b6b"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <p
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#fff",
                  fontFamily: F,
                  marginBottom: 4,
                }}
              >
                Delete this row?
              </p>
              <p
                style={{
                  fontSize: 11,
                  color: "rgba(255,255,255,.3)",
                  fontFamily: F,
                  lineHeight: 1.7,
                }}
              >
                This action is permanent and cannot be undone. The row will be
                removed from{" "}
                <span style={{ color: "rgba(255,255,255,.5)" }}>
                  {selectedTable}
                </span>
                .
              </p>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
