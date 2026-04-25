"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDatabaseStore } from "@/store";
import { useAuth } from "@/contexts/AuthContext";

/* ── TOKENS ── */
const LIME = "#C8FF00";
const TEAL = "#00FFD1";
const VIOLET = "#A78BFA";
const ORANGE = "#F97316";
const RED = "#EF4444";
const F = "'IBM Plex Mono', monospace";
const S = "'Instrument Serif', Georgia, serif";

/* ── STATUS CONFIG ── */
const STATUS = {
  active: { color: LIME, label: "Active", pulse: true },
  paused: { color: ORANGE, label: "Paused", pulse: false },
  provisioning: { color: TEAL, label: "Provisioning", pulse: true },
  error: { color: RED, label: "Error", pulse: false },
  readonly: { color: VIOLET, label: "Read-only", pulse: false },
  deleting: { color: RED, label: "Deleting", pulse: false },
};
const getStatus = (s) =>
  STATUS[s] || { color: "#6b7280", label: s, pulse: false };

/* ── MICRO COMPONENTS ── */

function StatusDot({ status }) {
  const { color, pulse } = getStatus(status);
  return (
    <span
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {pulse && (
        <span
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            background: color,
            opacity: 0.28,
            animation: "ping 2.2s cubic-bezier(0,0,.2,1) infinite",
          }}
        />
      )}
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: color,
          display: "block",
          boxShadow: `0 0 7px ${color}99`,
        }}
      />
    </span>
  );
}

function StatusPill({ status }) {
  const { color, label } = getStatus(status);
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        background: `${color}0E`,
        border: `1px solid ${color}22`,
        borderRadius: 100,
        padding: "3px 9px",
      }}
    >
      <StatusDot status={status} />
      <span
        style={{
          fontSize: 9,
          color,
          fontWeight: 700,
          letterSpacing: 1.5,
          fontFamily: F,
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
    </div>
  );
}

function Bar({ pct, color }) {
  const c = color || (pct > 82 ? ORANGE : pct > 56 ? TEAL : LIME);
  return (
    <div
      style={{
        height: 2.5,
        background: "rgba(255,255,255,.07)",
        borderRadius: 2,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: `${Math.min(pct, 100)}%`,
          height: "100%",
          background: c,
          borderRadius: 2,
          boxShadow: `0 0 6px ${c}55`,
          transition: "width 1.2s cubic-bezier(.16,1,.3,1)",
        }}
      />
    </div>
  );
}

function Skel({ w = "100%", h = 14, r = 6 }) {
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: r,
        background:
          "linear-gradient(90deg,rgba(255,255,255,.04) 0%,rgba(255,255,255,.085) 50%,rgba(255,255,255,.04) 100%)",
        backgroundSize: "200% 100%",
        animation: "shimmer 1.7s ease infinite",
      }}
    />
  );
}

/* Animated mount wrapper */
function Reveal({ children, delay = 0, mounted }) {
  return (
    <div
      style={{
        opacity: mounted ? 1 : 0,
        transform: mounted ? "none" : "translateY(14px)",
        transition: `opacity .6s cubic-bezier(.16,1,.3,1) ${delay}s, transform .6s cubic-bezier(.16,1,.3,1) ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

/* ── GRID CARD ── */
function GridCard({ db, i, mounted }) {
  const [hover, setHover] = useState(false);
  const storagePct =
    db.max_storage_mb > 0
      ? Math.round((db.storage_mb / db.max_storage_mb) * 100)
      : 0;
  const connPct =
    db.max_connections > 0
      ? Math.round((db.current_connections / db.max_connections) * 100)
      : 0;
  const { color } = getStatus(db.status);
  const storageColor = storagePct > 82 ? ORANGE : storagePct > 56 ? TEAL : LIME;
  const connColor = connPct > 82 ? ORANGE : connPct > 56 ? TEAL : LIME;

  return (
    <Reveal delay={i * 0.055 + 0.15} mounted={mounted}>
      <Link
        href={`/databases/${db.id}`}
        style={{ textDecoration: "none", display: "block" }}
      >
        <div
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          style={{
            background: hover
              ? "rgba(255,255,255,.06)"
              : "rgba(255,255,255,.04)",
            border: `1px solid ${hover ? `${color}28` : "rgba(255,255,255,.08)"}`,
            borderRadius: 16,
            padding: "22px 22px 18px",
            position: "relative",
            overflow: "hidden",
            transition: "all .28s cubic-bezier(.16,1,.3,1)",
            transform: hover ? "translateY(-2px)" : "none",
            boxShadow: hover
              ? `0 16px 40px rgba(0,0,0,.35), 0 0 0 1px ${color}14`
              : "none",
            cursor: "pointer",
          }}
        >
          {/* Top accent line */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 1.5,
              background: `linear-gradient(90deg,transparent,${color}${hover ? "50" : "22"},transparent)`,
              transition: "opacity .3s",
            }}
          />

          {/* Ambient glow */}
          <div
            style={{
              position: "absolute",
              bottom: -40,
              right: -20,
              width: 120,
              height: 120,
              borderRadius: "50%",
              background: `radial-gradient(ellipse,${color}07 0%,transparent 65%)`,
              pointerEvents: "none",
              opacity: hover ? 1 : 0,
              transition: "opacity .3s",
            }}
          />

          {/* Header row */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: 18,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 11,
                minWidth: 0,
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: hover ? `${color}12` : "rgba(255,255,255,.06)",
                  border: `1px solid ${hover ? `${color}28` : "rgba(255,255,255,.09)"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  transition: "all .25s",
                }}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={hover ? color : "rgba(255,255,255,.3)"}
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ transition: "stroke .25s" }}
                >
                  <ellipse cx="12" cy="5" rx="9" ry="3" />
                  <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
                  <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" />
                </svg>
              </div>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    fontFamily: F,
                    color: hover ? "#fff" : "rgba(255,255,255,.75)",
                    letterSpacing: 0.2,
                    transition: "color .2s",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {db.db_name}
                </div>
                <div
                  style={{
                    fontSize: 9,
                    color: "rgba(255,255,255,.18)",
                    fontFamily: F,
                    marginTop: 2,
                  }}
                >
                  {db.region || "us-east-1"} · pg{db.pg_version || "16"}
                </div>
              </div>
            </div>
            <StatusPill status={db.status} />
          </div>

          {/* Metrics */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 12,
              marginBottom: 18,
            }}
          >
            {/* Storage */}
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 6,
                }}
              >
                <span
                  style={{
                    fontSize: 9.5,
                    color: "rgba(255,255,255,.25)",
                    fontFamily: F,
                    letterSpacing: 0.5,
                  }}
                >
                  Storage
                </span>
                <span
                  style={{
                    fontSize: 9.5,
                    color: storageColor,
                    fontFamily: F,
                    fontWeight: 600,
                  }}
                >
                  {db.storage_mb} / {db.max_storage_mb} MB
                </span>
              </div>
              <Bar pct={storagePct} color={storageColor} />
            </div>

            {/* Connections */}
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 6,
                }}
              >
                <span
                  style={{
                    fontSize: 9.5,
                    color: "rgba(255,255,255,.25)",
                    fontFamily: F,
                    letterSpacing: 0.5,
                  }}
                >
                  Connections
                </span>
                <span
                  style={{
                    fontSize: 9.5,
                    color: connColor,
                    fontFamily: F,
                    fontWeight: 600,
                  }}
                >
                  {db.current_connections} / {db.max_connections}
                </span>
              </div>
              <Bar pct={connPct} color={connColor} />
            </div>
          </div>

          {/* Footer */}
          <div
            style={{
              borderTop: "1px solid rgba(255,255,255,.045)",
              paddingTop: 13,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span
              style={{
                fontSize: 9,
                color: "rgba(255,255,255,.18)",
                fontFamily: F,
              }}
            >
              Created{" "}
              {new Date(db.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span
                style={{
                  fontSize: 9,
                  color: hover ? color : "rgba(255,255,255,.2)",
                  fontFamily: F,
                  fontWeight: 700,
                  letterSpacing: 0.8,
                  transition: "color .2s",
                }}
              >
                Manage
              </span>
              <svg
                width="10"
                height="10"
                viewBox="0 0 24 24"
                fill="none"
                stroke={hover ? color : "rgba(255,255,255,.2)"}
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ transition: "stroke .2s" }}
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </div>
          </div>
        </div>
      </Link>
    </Reveal>
  );
}

/* ── LIST ROW ── */
function ListRow({ db, i, mounted }) {
  const [hover, setHover] = useState(false);
  const storagePct =
    db.max_storage_mb > 0
      ? Math.round((db.storage_mb / db.max_storage_mb) * 100)
      : 0;
  const connPct =
    db.max_connections > 0
      ? Math.round((db.current_connections / db.max_connections) * 100)
      : 0;
  const storageColor = storagePct > 82 ? ORANGE : storagePct > 56 ? TEAL : LIME;
  const connColor = connPct > 82 ? ORANGE : connPct > 56 ? TEAL : LIME;
  const { color } = getStatus(db.status);

  return (
    <Link
      href={`/databases/${db.id}`}
      style={{ textDecoration: "none", display: "block" }}
    >
      <div
        className="list-row-inner"
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 120px 160px 160px 110px 44px",
          alignItems: "center",
          padding: "14px 22px",
          borderBottom: "1px solid rgba(255,255,255,.04)",
          background: hover ? "rgba(255,255,255,.035)" : "transparent",
          transition: "background .18s",
          animation: mounted
            ? `fadeUp .38s ease ${i * 0.055 + 0.3}s both`
            : "none",
        }}
      >
        {/* Name */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              background: hover ? `${color}12` : "rgba(255,255,255,.055)",
              border: `1px solid ${hover ? `${color}28` : "rgba(255,255,255,.08)"}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              transition: "all .2s",
            }}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke={hover ? color : "rgba(255,255,255,.28)"}
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ transition: "stroke .2s" }}
            >
              <ellipse cx="12" cy="5" rx="9" ry="3" />
              <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
              <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" />
            </svg>
          </div>
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                fontFamily: F,
                color: hover ? "#fff" : "rgba(255,255,255,.7)",
                letterSpacing: 0.2,
                transition: "color .2s",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {db.db_name}
            </div>
            <div
              style={{
                fontSize: 9,
                color: "rgba(255,255,255,.18)",
                fontFamily: F,
                marginTop: 1,
              }}
            >
              {db.region || "us-east-1"}
            </div>
          </div>
        </div>

        {/* Status */}
        <div className="list-col-hide-sm">
          <StatusPill status={db.status} />
        </div>

        {/* Storage */}
        <div className="list-col-hide" style={{ paddingRight: 16 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 5,
            }}
          >
            <span
              style={{
                fontSize: 9,
                color: "rgba(255,255,255,.22)",
                fontFamily: F,
              }}
            >
              {storagePct}%
            </span>
            <span
              style={{
                fontSize: 9,
                color: storageColor,
                fontFamily: F,
                fontWeight: 600,
              }}
            >
              {db.storage_mb}/{db.max_storage_mb}MB
            </span>
          </div>
          <Bar pct={storagePct} color={storageColor} />
        </div>

        {/* Connections */}
        <div className="list-col-hide" style={{ paddingRight: 16 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 5,
            }}
          >
            <span
              style={{
                fontSize: 9,
                color: "rgba(255,255,255,.22)",
                fontFamily: F,
              }}
            >
              {connPct}%
            </span>
            <span
              style={{
                fontSize: 9,
                color: connColor,
                fontFamily: F,
                fontWeight: 600,
              }}
            >
              {db.current_connections}/{db.max_connections}
            </span>
          </div>
          <Bar pct={connPct} color={connColor} />
        </div>

        {/* Created */}
        <div
          className="list-col-hide"
          style={{ fontSize: 10, color: "rgba(255,255,255,.2)", fontFamily: F }}
        >
          {new Date(db.created_at).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })}
        </div>

        {/* Arrow */}
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <svg
            width="11"
            height="11"
            viewBox="0 0 24 24"
            fill="none"
            stroke={hover ? color : "rgba(255,255,255,.15)"}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ transition: "stroke .2s" }}
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </div>
      </div>
    </Link>
  );
}

/* ══════════════════════════════════════════
   PAGE
══════════════════════════════════════════ */
export default function DatabasesPage() {
  const { databases, fetchDatabases, loading } = useDatabaseStore();
  const { loading: authLoading } = useAuth();
  const searchParams = useSearchParams();

  const [viewMode, setViewMode] = useState("grid");
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [filterStatus, setFilterStatus] = useState("all");
  const [mounted, setMounted] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    if (!authLoading) fetchDatabases().catch(console.error);
  }, [authLoading, fetchDatabases]);

  useEffect(() => {
    const q = searchParams.get("search");
    if (q) setSearchQuery(q);
  }, [searchParams]);

  useEffect(() => {
    setTimeout(() => setMounted(true), 80);
  }, []);

  /* Filter */
  const filtered = databases.filter((db) => {
    const matchSearch = db.db_name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchStatus = filterStatus === "all" || db.status === filterStatus;
    return matchSearch && matchStatus;
  });

  /* Status counts for filter pills */
  const counts = databases.reduce((acc, db) => {
    acc[db.status] = (acc[db.status] || 0) + 1;
    return acc;
  }, {});

  const statusFilters = [
    { key: "all", label: "All", count: databases.length },
    { key: "active", label: "Active", count: counts.active || 0 },
    { key: "paused", label: "Paused", count: counts.paused || 0 },
    { key: "error", label: "Error", count: counts.error || 0 },
  ];

  /* Loading */
  if ((loading || authLoading) && databases.length === 0) {
    return (
      <>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Instrument+Serif:ital@0;1&display=swap');
          @keyframes spin    { to{ transform:rotate(360deg); } }
          @keyframes shimmer { 0%{ background-position:-200% 0; } 100%{ background-position:200% 0; } }
        `}</style>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "60vh",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              border: `2px solid rgba(255,255,255,.07)`,
              borderTop: `2px solid ${LIME}`,
              animation: "spin .8s linear infinite",
            }}
          />
          <span
            style={{
              fontSize: 11,
              color: "rgba(255,255,255,.2)",
              fontFamily: F,
              letterSpacing: 1.5,
            }}
          >
            LOADING DATABASES
          </span>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Instrument+Serif:ital@0;1&display=swap');

        *, *::before, *::after { box-sizing:border-box; }

        @keyframes ping    { 75%,100%{ transform:scale(2.4); opacity:0; } }
        @keyframes fadeUp  { from{ opacity:0; transform:translateY(14px); } to{ opacity:1; transform:none; } }
        @keyframes shimmer { 0%{ background-position:-200% 0; } 100%{ background-position:200% 0; } }
        @keyframes spin    { to{ transform:rotate(360deg); } }

        .view-btn { transition:all .2s; cursor:pointer; border:none; }
        .view-btn:hover { background:rgba(255,255,255,.08) !important; }

        .filter-pill { transition:all .22s; cursor:pointer; border:none; }

        .search-input {
          width:100%; padding:10px 14px 10px 38px;
          background:rgba(255,255,255,.05);
          border:1px solid rgba(255,255,255,.08);
          border-radius:10px; outline:none;
          font-family:${F}; font-size:11px;
          color:#fff; letter-spacing:.3px;
          transition:border-color .2s, background .2s;
        }
        .search-input::placeholder { color:rgba(255,255,255,.2); }
        .search-input:focus {
          border-color:${LIME}40;
          background:rgba(255,255,255,.07);
          box-shadow:0 0 0 3px ${LIME}08;
        }

        ::-webkit-scrollbar { width:2px; height:2px; }
        ::-webkit-scrollbar-thumb { background:${LIME}40; border-radius:2px; }
        ::selection { background:rgba(200,255,0,.16); }

        @media(max-width:860px) {
          .db-grid { grid-template-columns:1fr 1fr !important; }
          .list-header { grid-template-columns:1fr 100px 36px !important; }
          .list-row-inner { grid-template-columns:1fr 100px 36px !important; }
          .list-col-hide { display:none !important; }
        }
        @media(max-width:540px) {
          .db-grid { grid-template-columns:1fr !important; }
          .list-header { grid-template-columns:1fr 36px !important; }
          .list-row-inner { grid-template-columns:1fr 36px !important; }
          .list-col-hide-sm { display:none !important; }
        }
      `}</style>

      <div
        style={{
          fontFamily: F,
          color: "#fff",
          padding: "28px 28px 60px",
          minHeight: "100vh",
        }}
      >
        {/* ── PAGE HEADER ── */}
        <Reveal delay={0.04} mounted={mounted}>
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              marginBottom: 28,
              flexWrap: "wrap",
              gap: 16,
            }}
          >
            <div>
              {/* Ghost watermark */}
              <div style={{ position: "relative" }}>
                <div
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: -2,
                    transform: "translateY(-52%)",
                    fontSize: "clamp(52px,7vw,88px)",
                    fontFamily: S,
                    fontStyle: "italic",
                    color: "transparent",
                    WebkitTextStroke: "1px rgba(255,255,255,.022)",
                    lineHeight: 1,
                    whiteSpace: "nowrap",
                    pointerEvents: "none",
                    userSelect: "none",
                    letterSpacing: "-.04em",
                  }}
                >
                  DATABASES
                </div>
                <div style={{ position: "relative", zIndex: 1 }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 7,
                      marginBottom: 5,
                    }}
                  >
                    <span
                      style={{
                        width: 4,
                        height: 4,
                        borderRadius: "50%",
                        background: LIME,
                        display: "block",
                        boxShadow: `0 0 8px ${LIME}`,
                      }}
                    />
                    <span
                      style={{
                        fontSize: 8.5,
                        letterSpacing: 3.5,
                        color: "rgba(255,255,255,.2)",
                        textTransform: "uppercase",
                        fontWeight: 600,
                      }}
                    >
                      {databases.length} instances
                    </span>
                  </div>
                  <h1
                    style={{
                      fontFamily: S,
                      fontSize: "clamp(30px,4vw,44px)",
                      fontWeight: 400,
                      letterSpacing: "-.03em",
                      lineHeight: 1,
                      color: "#fff",
                      margin: 0,
                    }}
                  >
                    Databases.{" "}
                    <span
                      style={{
                        fontStyle: "italic",
                        color: "rgba(255,255,255,.2)",
                      }}
                    >
                      All of them.
                    </span>
                  </h1>
                </div>
              </div>
            </div>

            {/* New Database button */}
            <Link
              href="/databases/new"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                background: LIME,
                color: "#080808",
                borderRadius: 10,
                padding: "11px 22px",
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 0.5,
                textDecoration: "none",
                fontFamily: F,
                boxShadow: `0 4px 22px ${LIME}20`,
                transition: "all .22s",
                flexShrink: 0,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#d4f500";
                e.currentTarget.style.boxShadow = `0 4px 32px ${LIME}44`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = LIME;
                e.currentTarget.style.boxShadow = `0 4px 22px ${LIME}20`;
              }}
            >
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#080808"
                strokeWidth={2.6}
                strokeLinecap="round"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
              New Database
            </Link>
          </div>
        </Reveal>

        {/* ── TOOLBAR ── */}
        <Reveal delay={0.1} mounted={mounted}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              marginBottom: 18,
              flexWrap: "wrap",
            }}
          >
            {/* Left — search + status filters */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                flex: 1,
                flexWrap: "wrap",
              }}
            >
              {/* Search */}
              <div style={{ position: "relative", width: 220 }}>
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="rgba(255,255,255,.25)"
                  strokeWidth={2}
                  strokeLinecap="round"
                  style={{
                    position: "absolute",
                    left: 11,
                    top: "50%",
                    transform: "translateY(-50%)",
                    pointerEvents: "none",
                  }}
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="M21 21l-4.35-4.35" />
                </svg>
                <input
                  ref={searchRef}
                  className="search-input"
                  type="text"
                  placeholder="Search databases..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    style={{
                      position: "absolute",
                      right: 10,
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "rgba(255,255,255,.3)",
                      fontSize: 14,
                      lineHeight: 1,
                      padding: 0,
                    }}
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Status filter pills */}
              <div style={{ display: "flex", gap: 5 }}>
                {statusFilters.map((f) => {
                  const active = filterStatus === f.key;
                  const fColor =
                    f.key === "all" ? LIME : getStatus(f.key).color;
                  return (
                    <button
                      key={f.key}
                      className="filter-pill"
                      onClick={() => setFilterStatus(f.key)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 5,
                        padding: "5px 11px",
                        borderRadius: 100,
                        background: active
                          ? `${fColor}14`
                          : "rgba(255,255,255,.04)",
                        border: `1px solid ${active ? `${fColor}35` : "rgba(255,255,255,.07)"}`,
                        color: active ? fColor : "rgba(255,255,255,.3)",
                        fontSize: 9.5,
                        fontWeight: 700,
                        letterSpacing: 1.2,
                        textTransform: "uppercase",
                        fontFamily: F,
                      }}
                    >
                      {f.key !== "all" && (
                        <span
                          style={{
                            width: 4,
                            height: 4,
                            borderRadius: "50%",
                            background: active
                              ? fColor
                              : "rgba(255,255,255,.2)",
                            display: "block",
                            flexShrink: 0,
                          }}
                        />
                      )}
                      {f.label}
                      {f.count > 0 && (
                        <span
                          style={{
                            fontSize: 8,
                            background: active
                              ? `${fColor}22`
                              : "rgba(255,255,255,.06)",
                            borderRadius: 100,
                            padding: "1px 5px",
                            color: active ? fColor : "rgba(255,255,255,.25)",
                          }}
                        >
                          {f.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right — view toggle */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                background: "rgba(255,255,255,.04)",
                border: "1px solid rgba(255,255,255,.07)",
                borderRadius: 10,
                padding: 3,
                gap: 2,
              }}
            >
              {[
                {
                  mode: "grid",
                  icon: (
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="3" width="7" height="7" />
                      <rect x="14" y="3" width="7" height="7" />
                      <rect x="3" y="14" width="7" height="7" />
                      <rect x="14" y="14" width="7" height="7" />
                    </svg>
                  ),
                },
                {
                  mode: "list",
                  icon: (
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="8" y1="6" x2="21" y2="6" />
                      <line x1="8" y1="12" x2="21" y2="12" />
                      <line x1="8" y1="18" x2="21" y2="18" />
                      <circle
                        cx="3"
                        cy="6"
                        r="1"
                        fill="currentColor"
                        stroke="none"
                      />
                      <circle
                        cx="3"
                        cy="12"
                        r="1"
                        fill="currentColor"
                        stroke="none"
                      />
                      <circle
                        cx="3"
                        cy="18"
                        r="1"
                        fill="currentColor"
                        stroke="none"
                      />
                    </svg>
                  ),
                },
              ].map(({ mode, icon }) => {
                const active = viewMode === mode;
                return (
                  <button
                    key={mode}
                    className="view-btn"
                    onClick={() => setViewMode(mode)}
                    style={{
                      padding: "7px 10px",
                      borderRadius: 7,
                      background: active
                        ? "rgba(255,255,255,.09)"
                        : "transparent",
                      color: active ? LIME : "rgba(255,255,255,.3)",
                      boxShadow: active ? "0 1px 4px rgba(0,0,0,.3)" : "none",
                    }}
                  >
                    {icon}
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* ── RESULTS META ── */}
        {searchQuery && (
          <Reveal delay={0} mounted={mounted}>
            <div
              style={{
                fontSize: 10,
                color: "rgba(255,255,255,.2)",
                fontFamily: F,
                marginBottom: 14,
                letterSpacing: 0.5,
              }}
            >
              {filtered.length} result{filtered.length !== 1 ? "s" : ""} for{" "}
              <span style={{ color: LIME }}>"{searchQuery}"</span>
            </div>
          </Reveal>
        )}

        {/* ── EMPTY STATE ── */}
        {filtered.length === 0 && (
          <Reveal delay={0.1} mounted={mounted}>
            <div
              style={{
                background: "rgba(255,255,255,.03)",
                border: "1px solid rgba(255,255,255,.07)",
                borderRadius: 18,
                padding: "64px 24px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 14,
                  background: "rgba(255,255,255,.04)",
                  border: "1px solid rgba(255,255,255,.08)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 18px",
                }}
              >
                {searchQuery ? (
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="rgba(255,255,255,.2)"
                    strokeWidth={1.3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="M21 21l-4.35-4.35" />
                  </svg>
                ) : (
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="rgba(255,255,255,.2)"
                    strokeWidth={1.3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <ellipse cx="12" cy="5" rx="9" ry="3" />
                    <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
                    <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" />
                  </svg>
                )}
              </div>
              <div
                style={{
                  fontFamily: S,
                  fontSize: 22,
                  color: "rgba(255,255,255,.45)",
                  marginBottom: 8,
                }}
              >
                {searchQuery ? "No results found" : "No databases yet"}
              </div>
              <p
                style={{
                  fontSize: 11,
                  color: "rgba(255,255,255,.18)",
                  maxWidth: 340,
                  margin: "0 auto 24px",
                  lineHeight: 1.75,
                  fontFamily: F,
                }}
              >
                {searchQuery
                  ? `Nothing matched "${searchQuery}". Try a different name or clear the filter.`
                  : "Deploy your first Postgres 16 instance in under 2 seconds. No YAML. No DevOps."}
              </p>
              {!searchQuery ? (
                <Link
                  href="/databases/new"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 7,
                    background: LIME,
                    color: "#080808",
                    borderRadius: 9,
                    padding: "10px 22px",
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: 0.5,
                    textDecoration: "none",
                    fontFamily: F,
                  }}
                >
                  <svg
                    width="10"
                    height="10"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#080808"
                    strokeWidth={2.6}
                    strokeLinecap="round"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  Deploy first database
                </Link>
              ) : (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setFilterStatus("all");
                  }}
                  style={{
                    background: "rgba(255,255,255,.06)",
                    border: "1px solid rgba(255,255,255,.1)",
                    borderRadius: 9,
                    padding: "9px 20px",
                    fontSize: 11,
                    fontWeight: 600,
                    color: "rgba(255,255,255,.4)",
                    fontFamily: F,
                    cursor: "pointer",
                    transition: "all .2s",
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          </Reveal>
        )}

        {/* ── GRID VIEW ── */}
        {filtered.length > 0 && viewMode === "grid" && (
          <div
            className="db-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 12,
            }}
          >
            {filtered.map((db, i) => (
              <GridCard key={db.id} db={db} i={i} mounted={mounted} />
            ))}
          </div>
        )}

        {/* ── LIST VIEW ── */}
        {filtered.length > 0 && viewMode === "list" && (
          <Reveal delay={0.12} mounted={mounted}>
            <div
              style={{
                background: "rgba(255,255,255,.03)",
                border: "1px solid rgba(255,255,255,.07)",
                borderRadius: 16,
                overflow: "hidden",
                position: "relative",
              }}
            >
              {/* Top accent */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 1.5,
                  background: `linear-gradient(90deg,transparent,${LIME}22,transparent)`,
                }}
              />

              {/* Column headers */}
              <div
                className="list-header"
                style={{
                  display: "grid",
                  gridTemplateColumns: "2fr 120px 160px 160px 110px 44px",
                  padding: "10px 22px",
                  borderBottom: "1px solid rgba(255,255,255,.05)",
                  background: "rgba(255,255,255,.02)",
                }}
              >
                {[
                  { label: "Name", hide: "" },
                  { label: "Status", hide: "list-col-hide-sm" },
                  { label: "Storage", hide: "list-col-hide" },
                  { label: "Connections", hide: "list-col-hide" },
                  { label: "Created", hide: "list-col-hide" },
                  { label: "", hide: "" },
                ].map(({ label, hide }, i) => (
                  <span
                    key={i}
                    className={hide}
                    style={{
                      fontSize: 7.5,
                      letterSpacing: 2.2,
                      color: "rgba(255,255,255,.14)",
                      textTransform: "uppercase",
                      fontWeight: 700,
                      fontFamily: F,
                      textAlign: i === 5 ? "right" : "left",
                    }}
                  >
                    {label}
                  </span>
                ))}
              </div>

              {filtered.map((db, i) => (
                <ListRow key={db.id} db={db} i={i} mounted={mounted} />
              ))}
            </div>
          </Reveal>
        )}

        {/* ── FOOTER COUNT ── */}
        {filtered.length > 0 && (
          <div
            style={{
              marginTop: 20,
              fontSize: 10,
              color: "rgba(255,255,255,.14)",
              fontFamily: F,
              letterSpacing: 0.8,
              textAlign: "center",
            }}
          >
            Showing {filtered.length} of {databases.length} database
            {databases.length !== 1 ? "s" : ""}
          </div>
        )}
      </div>
    </>
  );
}
