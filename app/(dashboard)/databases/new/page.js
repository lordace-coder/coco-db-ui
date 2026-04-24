"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { databasesApi } from "@lib/api";

/* ── TOKENS ── */
const LIME = "#C8FF00";
const TEAL = "#00FFD1";
const VIOLET = "#A78BFA";
const ORANGE = "#F97316";
const F = "'IBM Plex Mono', monospace";
const S = "'Instrument Serif', Georgia, serif";

/* ── TIER FEATURES ── */
const FEATURES = [
  { icon: "🗄️", label: "100 MB storage" },
  { icon: "🔗", label: "5 max connections" },
  { icon: "📋", label: "10,000 rows / table" },
  { icon: "🔒", label: "SSL enforced" },
  { icon: "⚡", label: "Scale-to-zero" },
  { icon: "💾", label: "Auto-backups" },
];

/* ── TERMINAL LINES shown during provisioning ── */
const DEPLOY_LINES = [
  {
    t: 300,
    text: "  ▶  Allocating compute...",
    color: "rgba(255,255,255,.35)",
  },
  { t: 700, text: `  ✓  Instance provisioned      [0.4s]`, color: LIME },
  { t: 1000, text: `  ✓  Connection pool enabled   [0.1s]`, color: LIME },
  { t: 1300, text: `  ✓  Scale-to-zero configured  [0.0s]`, color: LIME },
  { t: 1600, text: `  ✓  SSL certificate issued    [0.1s]`, color: LIME },
  { t: 1900, text: `  ✓  Automated backups active  [0.0s]`, color: LIME },
  { t: 2200, text: "", color: "" },
  {
    t: 2400,
    text: `  DATABASE_URL=postgresql://…`,
    color: "rgba(255,255,255,.3)",
  },
  {
    t: 2600,
    text: `  Deploy time: 1.8s  ·  Idle cost: $0.00`,
    color: `${LIME}CC`,
  },
];

export default function NewDatabasePage() {
  const [nameSuffix, setNameSuffix] = useState("");
  const [pgVersion, setPgVersion] = useState("16");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);
  const [termLines, setTermLines] = useState([]);
  const [focused, setFocused] = useState(false);
  const router = useRouter();
  const inputRef = useRef(null);

  useEffect(() => {
    setTimeout(() => setMounted(true), 80);
  }, []);

  /* Auto-focus input on mount */
  useEffect(() => {
    if (mounted) setTimeout(() => inputRef.current?.focus(), 350);
  }, [mounted]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    setTermLines([]);

    /* Play terminal animation while API call runs */
    const timers = DEPLOY_LINES.map((l, i) =>
      setTimeout(() => setTermLines((prev) => [...prev, l]), l.t),
    );

    try {
      const database = await databasesApi.create(nameSuffix, pgVersion);
      timers.forEach(clearTimeout);
      /* Small delay so the terminal animation gets a moment to breathe */
      setTimeout(() => router.push(`/databases/${database.id}`), 400);
    } catch (err) {
      timers.forEach(clearTimeout);
      setTermLines([]);
      setError(err.detail || "Failed to create database. Please try again.");
      setLoading(false);
    }
  };

  const handleNameChange = (e) => {
    const val = e.target.value.toLowerCase();
    if (/^[a-z0-9-]*$/.test(val)) setNameSuffix(val);
  };

  const previewName = nameSuffix
    ? `cocodb_${nameSuffix}`
    : "cocodb_auto_xxxxxxxx";
  const isValid = nameSuffix === "" || nameSuffix.length >= 2;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Instrument+Serif:ital@0;1&display=swap');
        *, *::before, *::after { box-sizing:border-box; }

        @keyframes ping    { 75%,100%{ transform:scale(2.2); opacity:0; } }
        @keyframes fadeUp  { from{ opacity:0; transform:translateY(10px); } to{ opacity:1; transform:none; } }
        @keyframes shimmer { 0%{ background-position:-200% 0; } 100%{ background-position:200% 0; } }
        @keyframes spin    { to{ transform:rotate(360deg); } }
        @keyframes blink   { 0%,49%{ opacity:1; } 50%,100%{ opacity:0; } }

        .db-input {
          flex:1; background:transparent; border:none; outline:none;
          font-family:${F}; font-size:13px; color:#fff;
          letter-spacing:.3px; padding:0; min-width:0;
          caret-color:${LIME};
        }
        .db-input::placeholder { color:rgba(255,255,255,.2); }

        .feature-row { transition:background .18s, border-color .18s; }
        .feature-row:hover { background:rgba(255,255,255,.04) !important; }

        .submit-btn {
          transition:all .22s cubic-bezier(.16,1,.3,1);
          cursor:pointer; border:none;
        }
        .submit-btn:not(:disabled):hover {
          background:#d4f500 !important;
          box-shadow:0 6px 36px ${LIME}44 !important;
          transform:translateY(-1px);
        }
        .submit-btn:disabled { opacity:.55; cursor:not-allowed; }

        .cancel-btn { transition:all .2s; }
        .cancel-btn:hover {
          background:rgba(255,255,255,.07) !important;
          border-color:rgba(255,255,255,.15) !important;
          color:rgba(255,255,255,.6) !important;
        }

        .new-db-wrapper { padding:24px 16px 80px; }
        .new-db-card-body { padding:24px 18px 20px; }
        .feature-grid { grid-template-columns:1fr 1fr; }
        .actions-row { flex-direction:row; }
        .term-line { white-space:pre-wrap; word-break:break-all; }

        @media(max-width:480px){
          .new-db-wrapper { padding:16px 12px 80px; }
          .new-db-card-body { padding:18px 14px 16px; }
          .feature-grid { grid-template-columns:1fr; }
          .actions-row { flex-direction:column; }
          .pg-version-badge { display:none; }
        }

        ::-webkit-scrollbar { width:2px; }
        ::-webkit-scrollbar-thumb { background:${LIME}40; border-radius:2px; }
        ::selection { background:rgba(200,255,0,.16); }
      `}</style>

      <div className="new-db-wrapper" style={{ fontFamily: F, color: "#fff", minHeight: "100vh" }}>
        <div style={{ maxWidth: 580, margin: "0 auto" }}>
          {/* ── BREADCRUMB ── */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              marginBottom: 36,
              opacity: mounted ? 1 : 0,
              transform: mounted ? "none" : "translateY(8px)",
              transition: "all .5s ease .05s",
            }}
          >
            <Link
              href="/databases"
              style={{
                fontSize: 10,
                color: "rgba(255,255,255,.25)",
                textDecoration: "none",
                fontFamily: F,
                letterSpacing: 1.5,
                textTransform: "uppercase",
                fontWeight: 600,
                transition: "color .2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = LIME)}
              onMouseLeave={(e) =>
                (e.currentTarget.style.color = "rgba(255,255,255,.25)")
              }
            >
              Databases
            </Link>
            <svg
              width="10"
              height="10"
              viewBox="0 0 24 24"
              fill="none"
              stroke="rgba(255,255,255,.15)"
              strokeWidth={2.5}
              strokeLinecap="round"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
            <span
              style={{
                fontSize: 10,
                color: LIME,
                letterSpacing: 1.5,
                textTransform: "uppercase",
                fontWeight: 700,
              }}
            >
              New Database
            </span>
          </div>

          {/* ── PAGE HEADING ── */}
          <div
            style={{
              marginBottom: 36,
              position: "relative",
              opacity: mounted ? 1 : 0,
              transform: mounted ? "none" : "translateY(12px)",
              transition: "all .6s cubic-bezier(.16,1,.3,1) .1s",
            }}
          >
            {/* Ghost text */}
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: -2,
                transform: "translateY(-52%)",
                fontSize: "clamp(48px,8vw,80px)",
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
              DEPLOY
            </div>
            <div style={{ position: "relative", zIndex: 1 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 7,
                  marginBottom: 6,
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
                  Postgres {pgVersion} · Scale-to-zero
                </span>
              </div>
              <h1
                style={{
                  fontFamily: S,
                  fontSize: "clamp(28px,5vw,42px)",
                  fontWeight: 400,
                  letterSpacing: "-.03em",
                  lineHeight: 1.05,
                  color: "#fff",
                  margin: 0,
                }}
              >
                New database.{" "}
                <span
                  style={{ fontStyle: "italic", color: "rgba(255,255,255,.2)" }}
                >
                  Live in 2 seconds.
                </span>
              </h1>
            </div>
          </div>

          {/* ── MAIN CARD ── */}
          <div
            style={{
              background: "rgba(255,255,255,.04)",
              border: "1px solid rgba(255,255,255,.08)",
              borderRadius: 18,
              overflow: "hidden",
              position: "relative",
              opacity: mounted ? 1 : 0,
              transform: mounted ? "none" : "translateY(16px)",
              transition: "all .65s cubic-bezier(.16,1,.3,1) .18s",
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
                background: `linear-gradient(90deg,transparent,${LIME}35,transparent)`,
              }}
            />

            {/* Card body */}
            <div className="new-db-card-body" style={{ padding: "32px 32px 28px" }}>
              {/* ── ERROR ── */}
              {error && (
                <div
                  style={{
                    background: "rgba(239,68,68,.08)",
                    border: "1px solid rgba(239,68,68,.22)",
                    borderRadius: 10,
                    padding: "12px 16px",
                    marginBottom: 24,
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 10,
                    animation: "fadeUp .3s ease both",
                  }}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ flexShrink: 0, marginTop: 1 }}
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  <span
                    style={{
                      fontSize: 11,
                      color: "rgba(239,68,68,.85)",
                      fontFamily: F,
                      lineHeight: 1.6,
                    }}
                  >
                    {error}
                  </span>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {/* ── NAME INPUT ── */}
                <div style={{ marginBottom: 28 }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: 9,
                      letterSpacing: 2.5,
                      color: "rgba(255,255,255,.2)",
                      textTransform: "uppercase",
                      fontWeight: 700,
                      marginBottom: 10,
                    }}
                  >
                    Database Name
                  </label>

                  {/* Input wrapper */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      background: focused
                        ? "rgba(255,255,255,.07)"
                        : "rgba(255,255,255,.04)",
                      border: `1px solid ${focused ? `${LIME}45` : "rgba(255,255,255,.1)"}`,
                      borderRadius: 11,
                      boxShadow: focused ? `0 0 0 3px ${LIME}08` : "none",
                      transition: "all .22s",
                      overflow: "hidden",
                    }}
                  >
                    {/* Prefix */}
                    <div
                      style={{
                        padding: "13px 14px 13px 16px",
                        background: "rgba(255,255,255,.04)",
                        borderRight: "1px solid rgba(255,255,255,.08)",
                        flexShrink: 0,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 12,
                          color: "rgba(255,255,255,.3)",
                          fontFamily: F,
                          letterSpacing: 0.3,
                          userSelect: "none",
                        }}
                      >
                        cocodb_
                      </span>
                    </div>

                    {/* Input */}
                    <input
                      ref={inputRef}
                      className="db-input"
                      type="text"
                      value={nameSuffix}
                      onChange={handleNameChange}
                      onFocus={() => setFocused(true)}
                      onBlur={() => setFocused(false)}
                      placeholder="myapp"
                      disabled={loading}
                      style={{ padding: "13px 16px" }}
                    />

                    {/* Live length indicator */}
                    {nameSuffix && (
                      <div
                        style={{
                          padding: "0 14px",
                          fontSize: 9,
                          color:
                            nameSuffix.length >= 2
                              ? `${LIME}80`
                              : `${ORANGE}80`,
                          fontFamily: F,
                          letterSpacing: 1,
                          flexShrink: 0,
                        }}
                      >
                        {nameSuffix.length}
                      </div>
                    )}
                  </div>

                  {/* Hint row */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginTop: 8,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 9.5,
                        color: "rgba(255,255,255,.18)",
                        fontFamily: F,
                        letterSpacing: 0.3,
                        lineHeight: 1.6,
                      }}
                    >
                      Lowercase, numbers, hyphens · blank for auto-name
                    </span>
                    {nameSuffix.length === 1 && (
                      <span
                        style={{
                          fontSize: 9,
                          color: ORANGE,
                          fontFamily: F,
                          fontWeight: 600,
                        }}
                      >
                        min 2 chars
                      </span>
                    )}
                  </div>
                </div>

                {/* ── PREVIEW ── */}
                {nameSuffix && (
                  <div
                    style={{
                      background: "rgba(0,0,0,.4)",
                      border: "1px solid rgba(255,255,255,.07)",
                      borderRadius: 9,
                      padding: "11px 16px",
                      marginBottom: 24,
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      animation: "fadeUp .3s ease both",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 9,
                        color: "rgba(255,255,255,.2)",
                        fontFamily: F,
                        letterSpacing: 1,
                        flexShrink: 0,
                      }}
                    >
                      PREVIEW
                    </span>
                    <code
                      style={{
                        fontSize: 11,
                        color: LIME,
                        fontFamily: F,
                        letterSpacing: 0.3,
                      }}
                    >
                      {previewName}
                    </code>
                    <span
                      style={{
                        display: "inline-block",
                        width: 6,
                        height: 13,
                        background: LIME,
                        verticalAlign: "middle",
                        marginLeft: 1,
                        animation: "blink 1.1s step-end infinite",
                        opacity: 0.6,
                      }}
                    />
                  </div>
                )}

                {/* ── PG VERSION SELECTOR ── */}
                <div style={{ marginBottom: 28 }}>
                  <label
                    style={{
                      display: "block",
                      fontSize: 9,
                      letterSpacing: 2.5,
                      color: "rgba(255,255,255,.2)",
                      textTransform: "uppercase",
                      fontWeight: 700,
                      marginBottom: 10,
                    }}
                  >
                    PostgreSQL Version
                  </label>
                  <div style={{ display: "flex", gap: 8 }}>
                    {["16", "17"].map((v) => {
                      const active = pgVersion === v;
                      return (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setPgVersion(v)}
                          disabled={loading}
                          style={{
                            flex: 1,
                            padding: "12px 0",
                            background: active ? `${LIME}12` : "rgba(255,255,255,.04)",
                            border: `1px solid ${active ? `${LIME}40` : "rgba(255,255,255,.09)"}`,
                            borderRadius: 10,
                            fontFamily: F,
                            fontSize: 12,
                            fontWeight: 700,
                            letterSpacing: 0.5,
                            color: active ? LIME : "rgba(255,255,255,.3)",
                            cursor: loading ? "not-allowed" : "pointer",
                            transition: "all .2s",
                            boxShadow: active ? `0 0 0 1px ${LIME}18` : "none",
                          }}
                        >
                          PostgreSQL {v}
                          {v === "17" && (
                            <span className="pg-version-badge" style={{
                              marginLeft: 6,
                              fontSize: 7.5,
                              letterSpacing: 1.2,
                              background: `${TEAL}20`,
                              color: TEAL,
                              border: `1px solid ${TEAL}30`,
                              borderRadius: 4,
                              padding: "1px 5px",
                              fontWeight: 700,
                              verticalAlign: "middle",
                            }}>
                              LATEST
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* ── FREE TIER INFO ── */}
                <div
                  style={{
                    background: "rgba(255,255,255,.025)",
                    border: "1px solid rgba(255,255,255,.07)",
                    borderRadius: 12,
                    overflow: "hidden",
                    marginBottom: 28,
                  }}
                >
                  {/* Header */}
                  <div
                    style={{
                      padding: "12px 18px",
                      borderBottom: "1px solid rgba(255,255,255,.06)",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 8 }}
                    >
                      <div
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 5,
                          background: `${LIME}14`,
                          border: `1px solid ${LIME}22`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <span style={{ fontSize: 9 }}>🚀</span>
                      </div>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          letterSpacing: 1.5,
                          color: "rgba(255,255,255,.5)",
                          textTransform: "uppercase",
                        }}
                      >
                        Hobby Plan — Included
                      </span>
                    </div>
                    <Link
                      href="/billing"
                      style={{
                        fontSize: 9,
                        color: `${LIME}70`,
                        fontFamily: F,
                        textDecoration: "none",
                        fontWeight: 700,
                        letterSpacing: 0.8,
                        transition: "color .2s",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = LIME)}
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.color = `${LIME}70`)
                      }
                    >
                      Upgrade →
                    </Link>
                  </div>

                  {/* Feature grid */}
                  <div
                    className="feature-grid"
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                    }}
                  >
                    {FEATURES.map((f, i) => (
                      <div
                        key={i}
                        className="feature-row"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          padding: "10px 18px",
                          borderBottom:
                            i < FEATURES.length - 2
                              ? "1px solid rgba(255,255,255,.04)"
                              : "none",
                          borderRight:
                            i % 2 === 0
                              ? "1px solid rgba(255,255,255,.04)"
                              : "none",
                          background: "transparent",
                        }}
                      >
                        <span
                          style={{
                            width: 22,
                            height: 22,
                            borderRadius: 6,
                            background: `${LIME}0C`,
                            border: `1px solid ${LIME}18`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 10,
                            flexShrink: 0,
                          }}
                        >
                          {f.icon}
                        </span>
                        <span
                          style={{
                            fontSize: 10.5,
                            color: "rgba(255,255,255,.38)",
                            fontFamily: F,
                            letterSpacing: 0.2,
                          }}
                        >
                          {f.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ── ACTIONS ── */}
                <div className="actions-row" style={{ display: "flex", gap: 10 }}>
                  <button
                    type="submit"
                    className="submit-btn"
                    disabled={loading || !isValid}
                    style={{
                      flex: 1,
                      padding: "14px 20px",
                      background: LIME,
                      color: "#080808",
                      borderRadius: 11,
                      fontSize: 12,
                      fontWeight: 700,
                      letterSpacing: 0.5,
                      fontFamily: F,
                      boxShadow: `0 4px 22px ${LIME}22`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                    }}
                  >
                    {loading ? (
                      <>
                        <div
                          style={{
                            width: 13,
                            height: 13,
                            borderRadius: "50%",
                            border: "2px solid rgba(0,0,0,.2)",
                            borderTop: "2px solid #080808",
                            animation: "spin .7s linear infinite",
                            flexShrink: 0,
                          }}
                        />
                        Provisioning…
                      </>
                    ) : (
                      <>
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#080808"
                          strokeWidth={2.5}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M5 3l14 9-14 9V3z" />
                        </svg>
                        Deploy Database
                      </>
                    )}
                  </button>

                  <Link
                    href="/databases"
                    className="cancel-btn"
                    style={{
                      padding: "14px 22px",
                      background: "rgba(255,255,255,.04)",
                      border: "1px solid rgba(255,255,255,.09)",
                      borderRadius: 11,
                      fontSize: 11,
                      fontWeight: 600,
                      letterSpacing: 0.5,
                      fontFamily: F,
                      color: "rgba(255,255,255,.35)",
                      textDecoration: "none",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Cancel
                  </Link>
                </div>
              </form>
            </div>

            {/* ── DEPLOY TERMINAL (shown while loading) ── */}
            {loading && termLines.length > 0 && (
              <div
                style={{
                  borderTop: "1px solid rgba(255,255,255,.06)",
                  background: "#030303",
                  padding: "20px 24px",
                  animation: "fadeUp .3s ease both",
                }}
              >
                {/* Terminal title bar dots */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    marginBottom: 14,
                  }}
                >
                  {["#ff5f57", "#ffbd2e", "#28c840"].map((c) => (
                    <div
                      key={c}
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: c,
                        opacity: 0.6,
                      }}
                    />
                  ))}
                  <span
                    style={{
                      fontSize: 8,
                      color: "rgba(255,255,255,.15)",
                      letterSpacing: 2,
                      marginLeft: 6,
                      fontFamily: F,
                    }}
                  >
                    COCODB CLI — provisioning
                  </span>
                </div>

                {termLines.map((l, i) => (
                  <div
                    key={i}
                    className="term-line"
                    style={{
                      fontSize: 11,
                      color: l.color,
                      lineHeight: 1.9,
                      minHeight: l.text ? 20 : 8,
                      fontFamily: F,
                      animation: "fadeUp .2s ease both",
                    }}
                  >
                    {l.text}
                  </div>
                ))}

                {/* Blinking cursor */}
                <span
                  style={{
                    display: "inline-block",
                    width: 7,
                    height: 14,
                    background: LIME,
                    verticalAlign: "middle",
                    animation: "blink 1s step-end infinite",
                    marginTop: 4,
                  }}
                />
              </div>
            )}
          </div>

          {/* ── TRUST LINE ── */}
          <div
            style={{
              marginTop: 20,
              textAlign: "center",
              fontSize: 10,
              color: "rgba(255,255,255,.12)",
              fontFamily: F,
              letterSpacing: 1,
              opacity: mounted ? 1 : 0,
              transition: "opacity .7s ease .5s",
            }}
          >
            Standard postgresql:// · works with Prisma, Drizzle, Rails, Django,
            and more
          </div>
        </div>
      </div>
    </>
  );
}
