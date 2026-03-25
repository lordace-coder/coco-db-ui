"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { databasesApi, explorerApi } from "@lib/api";

const LIME = "#C8FF00";
const F = "'IBM Plex Mono', monospace";

const s = {
  // layout
  page: {
    display: "flex",
    flexDirection: "column",
    height: "calc(100vh - 8rem)",
    fontFamily: F,
    gap: 0,
  },
  // breadcrumb
  breadcrumb: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    marginBottom: 20,
    flexShrink: 0,
    flexWrap: "wrap",
  },
  bcSep: { color: "rgba(255,255,255,.12)", fontSize: 11 },
  bcCurrent: {
    fontSize: 11,
    color: "rgba(255,255,255,.45)",
    fontFamily: F,
    letterSpacing: 0.5,
  },
  // main row
  mainRow: { display: "flex", gap: 14, flex: 1, minHeight: 0 },
  // history sidebar
  sidebar: {
    width: 260,
    flexShrink: 0,
    display: "flex",
    flexDirection: "column",
    background: "#0d0d0d",
    border: "1px solid rgba(255,255,255,.06)",
    borderRadius: 16,
    overflow: "hidden",
  },
  sidebarHead: {
    padding: "12px 14px",
    borderBottom: "1px solid rgba(255,255,255,.05)",
    background: "rgba(255,255,255,.015)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexShrink: 0,
  },
  sidebarLabel: {
    fontSize: 9,
    fontWeight: 700,
    letterSpacing: 2.5,
    color: "rgba(255,255,255,.2)",
    fontFamily: F,
    textTransform: "uppercase",
  },
  countBadge: {
    padding: "2px 8px",
    borderRadius: 10,
    background: "rgba(0,191,165,.1)",
    border: "1px solid rgba(0,191,165,.18)",
    fontSize: 9,
    color: "#00BFA5",
    fontWeight: 700,
    fontFamily: F,
  },
  histList: { flex: 1, overflowY: "auto", padding: 6 },
  histEmpty: {
    padding: "28px 12px",
    textAlign: "center",
    fontSize: 10,
    color: "rgba(255,255,255,.2)",
    letterSpacing: 0.5,
  },
  histItem: (active) => ({
    padding: "8px 10px",
    borderRadius: 8,
    cursor: "pointer",
    background: active ? "rgba(200,255,0,.06)" : "transparent",
    border: `1px solid ${active ? "rgba(200,255,0,.18)" : "transparent"}`,
    marginBottom: 2,
    textAlign: "left",
    width: "100%",
    transition: "all .15s",
  }),
  histSql: {
    fontSize: 10,
    color: "rgba(255,255,255,.75)",
    fontFamily: F,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    marginBottom: 4,
    display: "block",
  },
  histMeta: { display: "flex", alignItems: "center", gap: 5 },
  histDot: (ok) => ({
    width: 5,
    height: 5,
    borderRadius: "50%",
    background: ok ? "#00E676" : "#FF4455",
    flexShrink: 0,
  }),
  histTime: { fontSize: 9, color: "rgba(255,255,255,.25)", fontFamily: F },
  // editor area
  editorArea: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
    minHeight: 0,
    gap: 14,
  },
  // editor card
  editorCard: {
    background: "#0d0d0d",
    border: "1px solid rgba(255,255,255,.06)",
    borderRadius: 16,
    display: "flex",
    flexDirection: "column",
    flexShrink: 0,
    overflow: "hidden",
  },
  cardToolbar: {
    padding: "10px 16px",
    borderBottom: "1px solid rgba(255,255,255,.05)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    flexWrap: "wrap",
  },
  panelTitle: {
    fontSize: 9,
    fontWeight: 700,
    letterSpacing: 2,
    color: "rgba(255,255,255,.2)",
    textTransform: "uppercase",
    fontFamily: F,
  },
  toolbarRight: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  shortcutHint: {
    fontSize: 9,
    color: "rgba(255,255,255,.22)",
    letterSpacing: 0.5,
    fontFamily: F,
  },
  kbd: {
    padding: "2px 5px",
    borderRadius: 4,
    border: "1px solid rgba(255,255,255,.12)",
    background: "rgba(255,255,255,.04)",
    color: "rgba(255,255,255,.35)",
    fontFamily: F,
    fontSize: 8,
  },
  runBtn: (disabled) => ({
    display: "flex",
    alignItems: "center",
    gap: 6,
    padding: "7px 14px",
    borderRadius: 8,
    border: `1px solid ${disabled ? "rgba(200,255,0,.1)" : "rgba(200,255,0,.25)"}`,
    background: disabled ? "rgba(200,255,0,.03)" : "rgba(200,255,0,.08)",
    color: disabled ? "rgba(200,255,0,.3)" : LIME,
    fontFamily: F,
    fontSize: 9,
    fontWeight: 700,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    cursor: disabled ? "not-allowed" : "pointer",
    transition: "all .15s",
  }),
  textarea: {
    width: "100%",
    minHeight: 140,
    resize: "vertical",
    padding: "14px 16px",
    background: "transparent",
    border: "none",
    outline: "none",
    fontFamily: F,
    fontSize: 12,
    lineHeight: 1.7,
    color: "rgba(255,255,255,.85)",
    caretColor: LIME,
  },
  // results card
  resultsCard: {
    background: "#0d0d0d",
    border: "1px solid rgba(255,255,255,.06)",
    borderRadius: 16,
    flex: 1,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  resultsBody: { flex: 1, overflowY: "auto", overflowX: "auto" },
  // table
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: 11,
    fontFamily: F,
  },
  th: {
    padding: "9px 14px",
    fontSize: 9,
    fontWeight: 700,
    letterSpacing: 1.8,
    textTransform: "uppercase",
    color: "rgba(255,255,255,.2)",
    borderBottom: "1px solid rgba(255,255,255,.06)",
    background: "#0a0a0a",
    position: "sticky",
    top: 0,
    zIndex: 5,
    whiteSpace: "nowrap",
    textAlign: "left",
  },
  td: {
    padding: "10px 14px",
    borderBottom: "1px solid rgba(255,255,255,.03)",
    color: "rgba(255,255,255,.5)",
    verticalAlign: "middle",
    whiteSpace: "nowrap",
  },
  nullVal: { color: "rgba(255,255,255,.2)", fontStyle: "italic", fontSize: 10 },
  rowCount: {
    padding: "10px 16px",
    fontSize: 9,
    color: "rgba(255,255,255,.22)",
    borderTop: "1px solid rgba(255,255,255,.05)",
    letterSpacing: 0.5,
    flexShrink: 0,
  },
  // error
  errorBox: {
    margin: "14px 16px",
    padding: "12px 14px",
    borderRadius: 10,
    border: "1px solid rgba(255,68,85,.2)",
    background: "rgba(255,68,85,.06)",
    display: "flex",
    gap: 10,
    alignItems: "flex-start",
  },
  errorLabel: {
    fontSize: 9,
    fontWeight: 700,
    color: "#FF4455",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 4,
    fontFamily: F,
  },
  errorMsg: {
    fontSize: 10,
    color: "rgba(255,68,85,.7)",
    fontFamily: F,
    lineHeight: 1.5,
  },
  // success
  successBox: {
    display: "flex",
    alignItems: "flex-start",
    gap: 12,
    padding: "20px 16px",
  },
  successIconWrap: {
    width: 30,
    height: 30,
    borderRadius: "50%",
    border: "1.5px solid #00E676",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  successTitle: {
    fontSize: 11,
    fontWeight: 600,
    color: "rgba(255,255,255,.85)",
    marginBottom: 4,
    fontFamily: F,
  },
  successMsg: {
    fontSize: 10,
    color: "rgba(255,255,255,.35)",
    fontFamily: F,
    lineHeight: 1.5,
  },
  // empty
  emptyResults: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    minHeight: 160,
    gap: 10,
    opacity: 0.35,
  },
  emptyLabel: {
    fontSize: 10,
    color: "rgba(255,255,255,.4)",
    letterSpacing: 0.5,
    fontFamily: F,
  },
  // loader
  loader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
  },
};

const BcLink = ({ href, children }) => (
  <Link
    href={href}
    style={{
      color: "rgba(255,255,255,.22)",
      fontSize: 11,
      textDecoration: "none",
      fontFamily: F,
      letterSpacing: 0.5,
    }}
  >
    {children}
  </Link>
);

const RunIcon = () => (
  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
    <path d="M2 1.5l6 3.5-6 3.5V1.5z" fill="currentColor" />
  </svg>
);

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path
      d="M2 7l3.5 3.5L12 3.5"
      stroke="#00E676"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CodeIcon = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
    <path
      d="M9 10l-4 4 4 4M19 10l4 4-4 4M16 8l-4 12"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default function SQLEditorPage() {
  const { id } = useParams();
  const [database, setDatabase] = useState(null);
  const [sql, setSql] = useState("SELECT * FROM ");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [activeHistIdx, setActiveHistIdx] = useState(null);

  useEffect(() => {
    loadDatabase();
  }, [id]);

  const loadDatabase = async () => {
    try {
      const dbData = await databasesApi.get(id);
      setDatabase(dbData);
    } catch (err) {
      console.error("Failed to load database:", err);
    } finally {
      setInitialLoading(false);
    }
  };

  const executeQuery = async () => {
    if (!sql.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const response = await explorerApi.executeSql(id, sql);
      setResult(response);
      setHistory((prev) => [
        { sql, timestamp: new Date(), success: true },
        ...prev.slice(0, 19),
      ]);
    } catch (err) {
      setError(err.detail || "Query execution failed");
      setHistory((prev) => [
        { sql, timestamp: new Date(), success: false, error: err.detail },
        ...prev.slice(0, 19),
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      executeQuery();
    }
  };

  if (initialLoading) {
    return (
      <div style={s.loader}>
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          style={{ animation: "spin 0.7s linear infinite" }}
        >
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="rgba(200,255,0,.15)"
            strokeWidth="2"
          />
          <path
            d="M12 2a10 10 0 0110 10"
            stroke="${LIME}"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  const isDisabled = loading || !sql.trim();

  return (
    <div style={s.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&display=swap');
        .sql-hist-item:hover { background: rgba(255,255,255,.04) !important; border-color: rgba(255,255,255,.06) !important; }
        .sql-run-btn:hover:not(:disabled) { background: rgba(200,255,0,.14) !important; border-color: rgba(200,255,0,.4) !important; }
        .sql-result-row:hover td { background: rgba(255,255,255,.02); }
        textarea.sql-textarea::selection { background: rgba(200,255,0,.2); }
        textarea.sql-textarea { caret-color: #C8FF00; }
        ::-webkit-scrollbar { width: 3px; height: 3px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(200,255,0,.18); border-radius: 4px; }
      `}</style>

      {/* Breadcrumb */}
      <div style={s.breadcrumb}>
        <BcLink href="/databases">Databases</BcLink>
        <span style={s.bcSep}>›</span>
        <BcLink href={`/databases/${id}`}>
          {database?.db_name || "Database"}
        </BcLink>
        <span style={s.bcSep}>›</span>
        <span style={s.bcCurrent}>SQL Editor</span>
      </div>

      {/* Main */}
      <div style={s.mainRow}>
        {/* ── History sidebar ── */}
        <div style={s.sidebar}>
          <div style={s.sidebarHead}>
            <span style={s.sidebarLabel}>Query History</span>
            <span style={s.countBadge}>{history.length}</span>
          </div>
          <div style={s.histList}>
            {history.length === 0 ? (
              <p style={s.histEmpty}>No queries yet</p>
            ) : (
              history.map((item, i) => (
                <button
                  key={i}
                  className="sql-hist-item"
                  style={s.histItem(activeHistIdx === i)}
                  onClick={() => {
                    setSql(item.sql);
                    setActiveHistIdx(i);
                  }}
                >
                  <span style={s.histSql}>{item.sql}</span>
                  <div style={s.histMeta}>
                    <div style={s.histDot(item.success)} />
                    <span style={s.histTime}>
                      {item.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* ── Editor + Results ── */}
        <div style={s.editorArea}>
          {/* Editor card */}
          <div style={s.editorCard}>
            <div style={s.cardToolbar}>
              <span style={s.panelTitle}>Query Editor</span>
              <div style={s.toolbarRight}>
                <span style={s.shortcutHint}>
                  <span style={s.kbd}>Ctrl</span> +{" "}
                  <span style={s.kbd}>Enter</span> to run
                </span>
                <button
                  className="sql-run-btn"
                  style={s.runBtn(isDisabled)}
                  onClick={executeQuery}
                  disabled={isDisabled}
                >
                  {loading ? (
                    <>
                      <svg
                        width="10"
                        height="10"
                        viewBox="0 0 10 10"
                        style={{ animation: "spin .6s linear infinite" }}
                      >
                        <circle
                          cx="5"
                          cy="5"
                          r="4"
                          stroke="rgba(200,255,0,.2)"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M5 1a4 4 0 014 4"
                          stroke="#C8FF00"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>
                      Running...
                    </>
                  ) : (
                    <>
                      <RunIcon /> Run Query
                    </>
                  )}
                </button>
              </div>
            </div>
            <textarea
              className="sql-textarea"
              style={s.textarea}
              value={sql}
              onChange={(e) => setSql(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter your SQL query here..."
              spellCheck={false}
            />
          </div>

          {/* Results card */}
          <div style={s.resultsCard}>
            <div style={s.cardToolbar}>
              <span style={s.panelTitle}>Results</span>
              {result?.type === "select" && (
                <span
                  style={{
                    fontSize: 9,
                    color: "rgba(255,255,255,.22)",
                    fontFamily: F,
                    letterSpacing: 0.5,
                  }}
                >
                  {result.row_count} row{result.row_count !== 1 ? "s" : ""} ·{" "}
                  {result.columns?.length} col
                  {result.columns?.length !== 1 ? "s" : ""}
                </span>
              )}
            </div>

            {error && (
              <div style={s.errorBox}>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  style={{ flexShrink: 0, marginTop: 1 }}
                >
                  <circle
                    cx="8"
                    cy="8"
                    r="7"
                    stroke="#FF4455"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M8 5v3.5M8 11h.01"
                    stroke="#FF4455"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                </svg>
                <div>
                  <div style={s.errorLabel}>Query Error</div>
                  <div style={s.errorMsg}>{error}</div>
                </div>
              </div>
            )}

            <div style={s.resultsBody}>
              {result ? (
                result.type === "select" ? (
                  <>
                    <table style={s.table}>
                      <thead>
                        <tr>
                          {result.columns?.map((col) => (
                            <th key={col} style={s.th}>
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {result.rows?.map((row, i) => (
                          <tr key={i} className="sql-result-row">
                            {result.columns?.map((col) => (
                              <td key={col} style={s.td}>
                                {row[col] === null ? (
                                  <span style={s.nullVal}>NULL</span>
                                ) : typeof row[col] === "object" ? (
                                  JSON.stringify(row[col])
                                ) : (
                                  String(row[col])
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div style={s.rowCount}>
                      {result.row_count} row{result.row_count !== 1 ? "s" : ""}{" "}
                      returned
                    </div>
                  </>
                ) : (
                  <div style={s.successBox}>
                    <div style={s.successIconWrap}>
                      <CheckIcon />
                    </div>
                    <div>
                      <div style={s.successTitle}>
                        Query Executed Successfully
                      </div>
                      <div style={s.successMsg}>{result.message}</div>
                    </div>
                  </div>
                )
              ) : !error ? (
                <div style={s.emptyResults}>
                  <CodeIcon />
                  <span style={s.emptyLabel}>
                    Enter a SQL query and run it to see results
                  </span>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
