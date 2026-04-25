"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useDatabaseStore, useActivityStore } from "@/store";
import { useAuth } from "@/contexts/AuthContext";

/* ─────────────────────────────────────────────
   DESIGN TOKENS — mirrors CocoDB landing exactly
───────────────────────────────────────────── */
const LIME = "#C8FF00";
const TEAL = "#00FFD1";
const VIOLET = "#A78BFA";
const ORANGE = "#F97316";
const F = "'IBM Plex Mono', monospace";
const S = "'Instrument Serif', Georgia, serif";

/* Static sparkline for query volume chart */
const SPARKLINE = [
  28, 44, 31, 58, 72, 61, 83, 67, 95, 78, 88, 104, 92, 118, 107, 132, 119, 144,
  128, 156, 142, 167, 158, 178,
];

/* ─────────────────────────────────────────────
   MICRO COMPONENTS
───────────────────────────────────────────── */

/* Animated roll-up counter — eased cubic */
function AnimCount({ to = 0, suffix = "", decimals = 0 }) {
  const [n, setN] = useState(0);
  const [go, setGo] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setGo(true);
          obs.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!go) return;
    let raf, t0;
    const dur = 950;
    const tick = (ts) => {
      if (!t0) t0 = ts;
      const p = Math.min((ts - t0) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setN(ease * to);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [go, to]);

  return (
    <span ref={ref}>
      {decimals ? n.toFixed(decimals) : Math.floor(n)}
      {suffix}
    </span>
  );
}

/* Inline sparkline SVG — smooth polyline + gradient fill */
function Spark({ data, color = LIME, h = 48 }) {
  const W = 400;
  const min = Math.min(...data),
    max = Math.max(...data);
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * W;
      const y = h - ((v - min) / (max - min)) * (h - 8) - 4;
      return `${x},${y}`;
    })
    .join(" ");
  const id = `sp${color.replace(/\W/g, "")}`;
  return (
    <svg
      width="100%"
      height={h}
      viewBox={`0 0 ${W} ${h}`}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity=".18" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <polygon points={`0,${h} ${pts} ${W},${h}`} fill={`url(#${id})`} />
    </svg>
  );
}

/* Pulsing status indicator */
function StatusDot({ status }) {
  const map = {
    active: LIME,
    paused: ORANGE,
    provisioning: TEAL,
    error: "#EF4444",
  };
  const C = map[status] || "#6b7280";
  return (
    <span
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {status === "active" && (
        <span
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            background: C,
            opacity: 0.3,
            animation: "ping 2.2s cubic-bezier(0,0,.2,1) infinite",
          }}
        />
      )}
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: C,
          display: "block",
          boxShadow: `0 0 7px ${C}BB`,
          flexShrink: 0,
        }}
      />
    </span>
  );
}

/* Thin storage progress bar */
function Bar({ pct, color }) {
  const c = color || (pct > 82 ? ORANGE : pct > 56 ? TEAL : LIME);
  return (
    <div
      style={{
        height: 2.5,
        background: "rgba(255,255,255,.06)",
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
          transition: "width 1.3s cubic-bezier(.16,1,.3,1)",
        }}
      />
    </div>
  );
}

/* Ghost shimmer skeleton */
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

/* Elevated card panel */
function Panel({
  children,
  accent = LIME,
  style: sx = {},
  delay = 0,
  mounted,
}) {
  return (
    <div
      style={{
        background: "rgba(255,255,255,.05)",
        border: "1px solid rgba(255,255,255,.08)",
        borderRadius: 16,
        overflow: "hidden",
        position: "relative",
        opacity: mounted ? 1 : 0,
        transform: mounted ? "none" : "translateY(14px)",
        transition: `opacity .65s cubic-bezier(.16,1,.3,1) ${delay}s,
                  transform .65s cubic-bezier(.16,1,.3,1) ${delay}s`,
        ...sx,
      }}
    >
      {/* Gradient top accent line */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 1.5,
          background: `linear-gradient(90deg,transparent,${accent}30,transparent)`,
          pointerEvents: "none",
        }}
      />
      {children}
    </div>
  );
}

/* Panel title row */
function PanelHead({
  title,
  badge,
  href,
  hrefLabel = "View all →",
  accent = LIME,
}) {
  return (
    <div
      style={{
        padding: "14px 22px",
        borderBottom: "1px solid rgba(255,255,255,.045)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
        <span
          style={{
            fontFamily: S,
            fontSize: 18,
            color: "#fff",
            fontWeight: 400,
          }}
        >
          {title}
        </span>
        {badge !== undefined && (
          <span
            style={{
              fontSize: 9,
              letterSpacing: 1.8,
              color: "rgba(255,255,255,.22)",
              background: "rgba(255,255,255,.038)",
              borderRadius: 100,
              padding: "2px 9px",
              fontWeight: 600,
              fontFamily: F,
            }}
          >
            {badge}
          </span>
        )}
      </div>
      {href && (
        <Link
          href={href}
          style={{
            fontSize: 10,
            color: accent,
            textDecoration: "none",
            letterSpacing: 0.8,
            fontWeight: 700,
            fontFamily: F,
            opacity: 0.75,
            transition: "opacity .2s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = ".75")}
        >
          {hrefLabel}
        </Link>
      )}
    </div>
  );
}

/* Magnetic-feel primary button */
function PrimaryBtn({ children, href, onClick, style: sx = {} }) {
  const [h, setH] = useState(false);
  const props = {
    onMouseEnter: () => setH(true),
    onMouseLeave: () => setH(false),
  };
  const base = {
    display: "inline-flex",
    alignItems: "center",
    gap: 7,
    background: h ? "#d4f500" : LIME,
    color: "#080808",
    borderRadius: 9,
    padding: "10px 20px",
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 0.4,
    textDecoration: "none",
    fontFamily: F,
    boxShadow: h ? `0 4px 32px ${LIME}40` : `0 4px 18px ${LIME}1A`,
    transition: "all .22s cubic-bezier(.16,1,.3,1)",
    border: "none",
    cursor: "pointer",
    ...sx,
  };
  if (href)
    return (
      <Link href={href} style={base} {...props}>
        {children}
      </Link>
    );
  return (
    <button style={base} onClick={onClick} {...props}>
      {children}
    </button>
  );
}

/* ─────────────────────────────────────────────
   DASHBOARD PAGE
───────────────────────────────────────────── */
export default function DashboardPage() {
  const { databases, fetchDatabases, loading: dbLoading } = useDatabaseStore();

  const {
    warnings,
    summary,
    fetchActiveWarnings,
    fetchSummary,
    loading: actLoading,
  } = useActivityStore();

  const { loading: authLoading, user } = useAuth();

  const [mounted, setMounted] = useState(false);
  const [hoverDb, setHoverDb] = useState(null);
  const [chartRange, setChartRange] = useState("7d");

  const loading = dbLoading || actLoading || authLoading;

  useEffect(() => {
    if (!authLoading) {
      Promise.all([
        fetchDatabases(0, 5),
        fetchSummary(),
        fetchActiveWarnings(),
      ]).catch(console.error);
    }
  }, [authLoading, fetchDatabases, fetchSummary, fetchActiveWarnings]);

  useEffect(() => {
    setTimeout(() => setMounted(true), 90);
  }, []);

  /* Derived counts */
  const activeCount = databases.filter((d) => d.status === "active").length;
  const pausedCount = databases.filter((d) => d.status === "paused").length;

  /* Formatted date */
  const now = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  /* Time-aware greeting */
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  /* User display name */
  const displayName =
    user?.user_metadata?.display_name || user?.email?.split("@")[0] || null;

  /* Stat card config — only real data touched */
  const STATS = [
    {
      label: "Total Databases",
      value: databases.length,
      sub: `${activeCount} active · ${pausedCount} paused`,
      color: LIME,
      icon: (c) => (
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke={c}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <ellipse cx="12" cy="5" rx="9" ry="3" />
          <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
          <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" />
        </svg>
      ),
    },
    {
      label: "Running Now",
      value: activeCount,
      sub: "active instances",
      color: TEAL,
      icon: (c) => (
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke={c}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 8 12 12 14.5 14.5" />
        </svg>
      ),
    },
    {
      label: "Actions (7d)",
      value: summary?.total_actions_7d || 0,
      sub: "last 7 days",
      color: VIOLET,
      icon: (c) => (
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke={c}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
      ),
    },
    {
      label: "Warnings",
      value: warnings.length,
      sub: warnings.length > 0 ? "needs attention" : "all systems ok",
      color: warnings.length > 0 ? ORANGE : LIME,
      icon: (c) => (
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke={c}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      ),
    },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Instrument+Serif:ital@0;1&display=swap');

        *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }

        @keyframes ping    { 75%,100%{ transform:scale(2.4); opacity:0; } }
        @keyframes fadeUp  { from{ opacity:0; transform:translateY(14px); } to{ opacity:1; transform:none; } }
        @keyframes shimmer { 0%{ background-position:-200% 0; } 100%{ background-position:200% 0; } }
        @keyframes blink   { 0%,49%{ opacity:1; } 50%,100%{ opacity:0; } }
        @keyframes spin    { to{ transform:rotate(360deg); } }
        @keyframes float   { 0%,100%{ transform:translateY(0); } 50%{ transform:translateY(-5px); } }

        .db-row {
          transition:background .18s,border-color .18s;
          border-bottom:1px solid rgba(255,255,255,.038);
        }
        .db-row:last-child { border-bottom:none; }
        .db-row:hover { background:rgba(200,255,0,.03) !important; }

        .stat-card {
          transition:border-color .28s, transform .28s, box-shadow .28s;
        }
        .stat-card:hover {
          border-color:rgba(200,255,0,.22) !important;
          transform:translateY(-2px);
          box-shadow:0 16px 40px rgba(0,0,0,.4);
        }

        .warn-row {
          transition:background .18s;
          border-bottom:1px solid rgba(255,255,255,.035);
        }
        .warn-row:last-child { border-bottom:none; }
        .warn-row:hover { background:rgba(249,115,22,.02) !important; }

        .range-btn {
          background:none; cursor:pointer;
          font-family:${F}; font-size:9px; font-weight:700;
          letter-spacing:1.5px; padding:5px 11px; border-radius:7px;
          transition:all .2s; border:1px solid transparent;
          text-transform:uppercase;
        }



        ::-webkit-scrollbar { width:2px; height:2px; }
        ::-webkit-scrollbar-thumb { background:${LIME}40; border-radius:2px; }
        ::selection { background:rgba(200,255,0,.16); }

        @media(max-width:900px) {
          .main-grid { grid-template-columns:1fr !important; }
          .stat-grid { grid-template-columns:1fr 1fr !important; }
          .db-table-cols { grid-template-columns:1fr 80px 80px !important; }
          .db-table-col-hide { display:none !important; }
        }
        @media(max-width:500px) {
          .stat-grid { grid-template-columns:1fr !important; }
          .dash-pad { padding:16px 16px 60px !important; }
        }
      `}</style>

      <div style={{ fontFamily: F, color: "#fff", minHeight: "100vh" }}>
        {/* ── MAIN CONTENT ── */}
        <div
          className="dash-pad"
          style={{ padding: "32px 32px 60px", width: "100%", maxWidth: "100%" }}
        >
          {/* ── PAGE HEADER ── */}
          <div
            style={{
              marginBottom: 32,
              opacity: mounted ? 1 : 0,
              transform: mounted ? "none" : "translateY(10px)",
              transition: "all .55s ease .05s",
            }}
          >
            {/* Ghost watermark heading */}
            <div style={{ position: "relative", marginBottom: 6 }}>
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  left: -4,
                  transform: "translateY(-50%)",
                  fontSize: "clamp(60px,8vw,100px)",
                  fontFamily: S,
                  fontStyle: "italic",
                  color: "transparent",
                  WebkitTextStroke: "1px rgba(255,255,255,.025)",
                  lineHeight: 1,
                  whiteSpace: "nowrap",
                  pointerEvents: "none",
                  userSelect: "none",
                  zIndex: 0,
                  letterSpacing: "-.04em",
                }}
              >
                OVERVIEW
              </div>
              <div style={{ position: "relative", zIndex: 1 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 6,
                  }}
                >
                  <span
                    style={{
                      width: 5,
                      height: 5,
                      borderRadius: "50%",
                      background: LIME,
                      display: "block",
                      boxShadow: `0 0 10px ${LIME}`,
                    }}
                  />
                  <span
                    style={{
                      fontSize: 9,
                      letterSpacing: 3.5,
                      color: "rgba(255,255,255,.2)",
                      textTransform: "uppercase",
                      fontWeight: 600,
                    }}
                  >
                    {now}
                  </span>
                </div>
                <h1
                  style={{
                    fontFamily: S,
                    fontSize: "clamp(34px,4vw,50px)",
                    fontWeight: 400,
                    letterSpacing: "-.03em",
                    lineHeight: 1,
                    color: "#fff",
                  }}
                >
                  {greeting}{displayName ? `, ${displayName}` : ""}.{" "}
                  <span
                    style={{
                      fontStyle: "italic",
                      color: "rgba(255,255,255,.18)",
                    }}
                  >
                    Here's your stack.
                  </span>
                </h1>
              </div>
            </div>
          </div>

          {/* ── STAT CARDS ── */}
          <div
            className="stat-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4,1fr)",
              gap: 12,
              marginBottom: 16,
            }}
          >
            {STATS.map((s, i) => (
              <div
                key={i}
                className="stat-card"
                style={{
                  background: "rgba(255,255,255,.05)",
                  border: "1px solid rgba(255,255,255,.08)",
                  borderRadius: 16,
                  padding: "20px 22px",
                  position: "relative",
                  overflow: "hidden",
                  opacity: mounted ? 1 : 0,
                  transform: mounted ? "none" : "translateY(16px)",
                  transition: `opacity .6s cubic-bezier(.16,1,.3,1) ${i * 0.075 + 0.12}s,
                            transform .6s cubic-bezier(.16,1,.3,1) ${i * 0.075 + 0.12}s,
                            border-color .28s, box-shadow .28s`,
                }}
              >
                {/* Subtle corner accent */}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 1.5,
                    background: `linear-gradient(90deg,transparent,${s.color}30,transparent)`,
                  }}
                />
                {/* Faint glow orb */}
                <div
                  style={{
                    position: "absolute",
                    bottom: -30,
                    right: -20,
                    width: 100,
                    height: 100,
                    borderRadius: "50%",
                    background: `radial-gradient(ellipse,${s.color}07 0%,transparent 65%)`,
                    pointerEvents: "none",
                  }}
                />

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: 14,
                  }}
                >
                  <span
                    style={{
                      fontSize: 8.5,
                      letterSpacing: 2.5,
                      color: "rgba(255,255,255,.2)",
                      textTransform: "uppercase",
                      fontWeight: 600,
                    }}
                  >
                    {s.label}
                  </span>
                  <div
                    style={{
                      width: 27,
                      height: 27,
                      borderRadius: 7,
                      background: `${s.color}0C`,
                      border: `1px solid ${s.color}1A`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {s.icon(s.color)}
                  </div>
                </div>

                {loading && databases.length === 0 ? (
                  <Skel w="48%" h={32} r={4} />
                ) : (
                  <div
                    style={{
                      fontFamily: S,
                      fontSize: 40,
                      color: "#fff",
                      lineHeight: 1,
                      letterSpacing: "-.035em",
                      marginBottom: 6,
                    }}
                  >
                    <AnimCount to={s.value} />
                  </div>
                )}

                <div
                  style={{
                    fontSize: 10,
                    color: `${s.color}65`,
                    fontWeight: 700,
                    letterSpacing: 0.5,
                  }}
                >
                  {s.sub}
                </div>
              </div>
            ))}
          </div>

          {/* ── CHART STRIP ── */}
          <Panel
            accent={LIME}
            delay={0.34}
            mounted={mounted}
            style={{ marginBottom: 16, padding: "18px 22px" }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 14,
              }}
            >
              <div>
                <span
                  style={{
                    fontSize: 8.5,
                    letterSpacing: 2.5,
                    color: "rgba(255,255,255,.2)",
                    textTransform: "uppercase",
                    fontWeight: 600,
                    display: "block",
                    marginBottom: 4,
                  }}
                >
                  Query Volume
                </span>
                <div
                  style={{ display: "flex", alignItems: "baseline", gap: 10 }}
                >
                  <span
                    style={{
                      fontFamily: S,
                      fontSize: 26,
                      color: "#fff",
                      letterSpacing: "-.02em",
                    }}
                  >
                    {(summary?.total_actions_7d || 0).toLocaleString()}
                  </span>
                  {summary?.total_actions_7d > 0 && (
                    <span
                      style={{
                        fontSize: 10,
                        color: `${LIME}80`,
                        fontWeight: 700,
                      }}
                    >
                      actions
                    </span>
                  )}
                </div>
              </div>
              <div style={{ display: "flex", gap: 4 }}>
                {["24h", "7d", "30d"].map((r) => (
                  <button
                    key={r}
                    className="range-btn"
                    onClick={() => setChartRange(r)}
                    style={{
                      color: chartRange === r ? LIME : "rgba(255,255,255,.2)",
                      background: chartRange === r ? `${LIME}0E` : "none",
                      border: `1px solid ${chartRange === r ? `${LIME}28` : "transparent"}`,
                    }}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <Spark data={SPARKLINE} color={LIME} h={44} />
          </Panel>

          {/* ── MAIN TWO-COLUMN GRID ── */}
          <div
            className="main-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 310px",
              gap: 14,
            }}
          >
            {/* ── DATABASES TABLE ── */}
            <Panel accent={LIME} delay={0.42} mounted={mounted}>
              <PanelHead
                title="Databases"
                badge={`${databases.length} total`}
                href="/databases"
              />

              {/* Column headers */}
              <div
                className="db-table-cols"
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 90px 120px 88px",
                  padding: "9px 22px",
                  borderBottom: "1px solid rgba(255,255,255,.038)",
                }}
              >
                {[
                  { label: "Name", hide: "" },
                  { label: "Status", hide: "" },
                  { label: "Storage", hide: "" },
                  { label: "Region", hide: "db-table-col-hide" },
                ].map(({ label, hide }) => (
                  <span
                    key={label}
                    className={hide}
                    style={{
                      fontSize: 7.5,
                      letterSpacing: 2,
                      color: "rgba(255,255,255,.14)",
                      textTransform: "uppercase",
                      fontWeight: 700,
                    }}
                  >
                    {label}
                  </span>
                ))}
              </div>

              {/* Loading state */}
              {loading &&
                databases.length === 0 &&
                [0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 90px 120px 88px",
                      padding: "15px 22px",
                      gap: 12,
                      borderBottom: "1px solid rgba(255,255,255,.035)",
                    }}
                  >
                    <Skel h={11} />
                    <Skel h={11} w="55%" />
                    <Skel h={11} w="70%" />
                    <Skel h={11} w="45%" />
                  </div>
                ))}

              {/* Empty state */}
              {!loading && databases.length === 0 && (
                <div style={{ padding: "56px 22px", textAlign: "center" }}>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 14,
                      background: "rgba(255,255,255,.03)",
                      border: "1px solid rgba(255,255,255,.07)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      margin: "0 auto 14px",
                    }}
                  >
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
                  </div>
                  <div
                    style={{
                      fontFamily: S,
                      fontSize: 17,
                      color: "rgba(255,255,255,.4)",
                      marginBottom: 6,
                    }}
                  >
                    No databases yet
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "rgba(255,255,255,.17)",
                      marginBottom: 20,
                      fontFamily: F,
                      lineHeight: 1.7,
                    }}
                  >
                    Deploy your first Postgres instance in under 2 seconds.
                  </div>
                  <PrimaryBtn
                    href="/databases/new"
                    style={{ fontSize: 10, padding: "8px 18px" }}
                  >
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#080808"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                    >
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                    Create database
                  </PrimaryBtn>
                </div>
              )}

              {/* DB rows */}
              {databases.slice(0, 6).map((db, i) => {
                const storagePct =
                  db.max_storage_mb > 0
                    ? Math.round((db.storage_mb / db.max_storage_mb) * 100)
                    : 0;
                const isHover = hoverDb === db.id;
                return (
                  <Link
                    key={db.id}
                    href={`/databases/${db.id}`}
                    style={{ textDecoration: "none", display: "block" }}
                  >
                    <div
                      className="db-row db-table-cols"
                      onMouseEnter={() => setHoverDb(db.id)}
                      onMouseLeave={() => setHoverDb(null)}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 90px 120px 88px",
                        padding: "14px 22px",
                        alignItems: "center",
                        animation: mounted
                          ? `fadeUp .38s ease ${i * 0.06 + 0.48}s both`
                          : "none",
                      }}
                    >
                      {/* Name + meta */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                        }}
                      >
                        <div
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: 8,
                            background: isHover
                              ? `${LIME}14`
                              : "rgba(255,255,255,.07)",
                            border: `1px solid ${isHover ? `${LIME}30` : "rgba(255,255,255,.1)"}`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                            transition: "all .2s",
                          }}
                        >
                          <svg
                            width="13"
                            height="13"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke={isHover ? LIME : "rgba(255,255,255,.25)"}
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
                        <div>
                          <div
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              fontFamily: F,
                              color: isHover ? "#fff" : "rgba(255,255,255,.68)",
                              transition: "color .2s",
                              letterSpacing: 0.2,
                            }}
                          >
                            {db.db_name}
                          </div>
                          <div
                            style={{
                              fontSize: 9,
                              color: "rgba(255,255,255,.17)",
                              marginTop: 2,
                              fontFamily: F,
                              letterSpacing: 0.3,
                            }}
                          >
                            {db.storage_mb} / {db.max_storage_mb} MB
                          </div>
                        </div>
                      </div>

                      {/* Status */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 7,
                        }}
                      >
                        <StatusDot status={db.status} />
                        <span
                          style={{
                            fontSize: 9.5,
                            color: "rgba(255,255,255,.28)",
                            textTransform: "capitalize",
                            fontFamily: F,
                          }}
                        >
                          {db.status}
                        </span>
                      </div>

                      {/* Storage bar */}
                      <div>
                        <Bar pct={storagePct} />
                        <span
                          style={{
                            fontSize: 8.5,
                            color: "rgba(255,255,255,.18)",
                            fontFamily: F,
                            marginTop: 4,
                            display: "block",
                          }}
                        >
                          {storagePct}%
                        </span>
                      </div>

                      {/* Region + chevron */}
                      <div
                        className="db-table-col-hide"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 9,
                            color: "rgba(255,255,255,.2)",
                            fontFamily: F,
                            letterSpacing: 0.3,
                          }}
                        >
                          {db.region || "us-east-1"}
                        </span>
                        <svg
                          width="10"
                          height="10"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke={
                            isHover ? `${LIME}70` : "rgba(255,255,255,.12)"
                          }
                          strokeWidth={2.2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          style={{ transition: "stroke .2s", flexShrink: 0 }}
                        >
                          <polyline points="9 18 15 12 9 6" />
                        </svg>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </Panel>

            {/* ── RIGHT COLUMN ── */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {/* ── ACTIVE WARNINGS ── */}
              <Panel accent={ORANGE} delay={0.46} mounted={mounted}>
                <PanelHead
                  title="Warnings"
                  badge={
                    warnings.length > 0 ? String(warnings.length) : undefined
                  }
                  href="/activity"
                  accent={ORANGE}
                />

                {loading && warnings.length === 0 && (
                  <div style={{ padding: "16px 18px" }}>
                    <Skel h={52} r={10} />
                  </div>
                )}

                {!loading && warnings.length === 0 && (
                  <div style={{ padding: "32px 18px", textAlign: "center" }}>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: "50%",
                        background: `${LIME}0D`,
                        border: `1px solid ${LIME}1E`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        margin: "0 auto 10px",
                      }}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke={LIME}
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                    <div
                      style={{
                        fontFamily: S,
                        fontSize: 15,
                        color: "rgba(255,255,255,.4)",
                        marginBottom: 3,
                      }}
                    >
                      All clear
                    </div>
                    <div
                      style={{
                        fontSize: 10,
                        color: "rgba(255,255,255,.15)",
                        fontFamily: F,
                      }}
                    >
                      No active warnings
                    </div>
                  </div>
                )}

                {warnings.slice(0, 5).map((w) => (
                  <div
                    key={w.id}
                    className="warn-row"
                    style={{ padding: "13px 18px" }}
                  >
                    <div
                      style={{
                        display: "flex",
                        gap: 9,
                        alignItems: "flex-start",
                      }}
                    >
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: "50%",
                          background: `${ORANGE}0E`,
                          border: `1px solid ${ORANGE}22`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          marginTop: 1,
                        }}
                      >
                        <svg
                          width="11"
                          height="11"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke={ORANGE}
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                          <line x1="12" y1="9" x2="12" y2="13" />
                          <line x1="12" y1="17" x2="12.01" y2="17" />
                        </svg>
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p
                          style={{
                            fontSize: 11,
                            color: "rgba(255,255,255,.45)",
                            lineHeight: 1.65,
                            fontFamily: F,
                            marginBottom: 6,
                          }}
                        >
                          {w.message}
                        </p>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <span
                            style={{
                              fontSize: 9,
                              color: "rgba(255,255,255,.16)",
                              fontFamily: F,
                              letterSpacing: 0.4,
                            }}
                          >
                            {new Date(w.created_at).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                              },
                            )}
                          </span>
                          <Link
                            href="/activity"
                            style={{
                              fontSize: 9,
                              color: `${ORANGE}88`,
                              textDecoration: "none",
                              fontWeight: 700,
                              letterSpacing: 1.2,
                              textTransform: "uppercase",
                              fontFamily: F,
                            }}
                          >
                            View →
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </Panel>

              {/* ── QUICK DEPLOY CTA ── */}
              <div
                style={{
                  background: `rgba(255,255,255,.05)`,
                  border: `1px solid ${LIME}18`,
                  borderRadius: 16,
                  padding: "20px 20px",
                  position: "relative",
                  overflow: "hidden",
                  opacity: mounted ? 1 : 0,
                  transform: mounted ? "none" : "translateY(14px)",
                  transition: "all .65s cubic-bezier(.16,1,.3,1) .54s",
                }}
              >
                {/* Top edge glow line */}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 1,
                    background: `linear-gradient(90deg,transparent,${LIME}48,transparent)`,
                  }}
                />
                {/* Background orb */}
                <div
                  style={{
                    position: "absolute",
                    bottom: -40,
                    right: -30,
                    width: 130,
                    height: 130,
                    borderRadius: "50%",
                    background: `radial-gradient(ellipse,${LIME}07 0%,transparent 65%)`,
                    pointerEvents: "none",
                  }}
                />

                <div
                  style={{
                    fontFamily: S,
                    fontSize: 21,
                    color: "#fff",
                    lineHeight: 1.15,
                    marginBottom: 8,
                  }}
                >
                  Deploy in{" "}
                  <span style={{ color: LIME, fontStyle: "italic" }}>
                    under 2s.
                  </span>
                </div>
                <p
                  style={{
                    fontSize: 10.5,
                    color: "rgba(255,255,255,.26)",
                    lineHeight: 1.75,
                    marginBottom: 14,
                    fontFamily: F,
                  }}
                >
                  One command. Standard postgresql:// string. Zero DevOps.
                </p>

                {/* Code snippet */}
                <div
                  style={{
                    background: "rgba(0,0,0,.55)",
                    border: "1px solid rgba(255,255,255,.07)",
                    borderRadius: 8,
                    padding: "9px 13px",
                    marginBottom: 13,
                    position: "relative",
                  }}
                >
                  <code
                    style={{
                      fontSize: 10,
                      color: LIME,
                      letterSpacing: 0.3,
                      fontFamily: F,
                    }}
                  >
                    cocodb deploy --name my-app
                  </code>
                  {/* Blinking cursor */}
                  <span
                    style={{
                      display: "inline-block",
                      width: 6,
                      height: 13,
                      background: LIME,
                      verticalAlign: "middle",
                      marginLeft: 3,
                      marginBottom: -1,
                      animation: "blink 1.1s step-end infinite",
                      opacity: 0.7,
                    }}
                  />
                </div>

                <PrimaryBtn
                  href="/databases/new"
                  style={{
                    width: "100%",
                    justifyContent: "center",
                    padding: "11px 0",
                    fontSize: 11,
                  }}
                >
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#080808"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  New Database
                </PrimaryBtn>
              </div>

              {/* ── SYSTEM STATUS MICRO-CARD ── */}
              <Panel
                accent={TEAL}
                delay={0.6}
                mounted={mounted}
                style={{ padding: "16px 20px" }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 10,
                  }}
                >
                  <span
                    style={{
                      fontSize: 8.5,
                      letterSpacing: 2.5,
                      color: "rgba(255,255,255,.2)",
                      textTransform: "uppercase",
                      fontWeight: 600,
                    }}
                  >
                    System Status
                  </span>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      background: `${LIME}10`,
                      border: `1px solid ${LIME}28`,
                      borderRadius: 100,
                      padding: "3px 10px",
                    }}
                  >
                    <span
                      style={{
                        width: 5,
                        height: 5,
                        borderRadius: "50%",
                        background: LIME,
                        display: "block",
                        boxShadow: `0 0 6px ${LIME}`,
                      }}
                    />
                    <span
                      style={{
                        fontSize: 8.5,
                        color: LIME,
                        fontWeight: 700,
                        letterSpacing: 1.5,
                      }}
                    >
                      OPERATIONAL
                    </span>
                  </div>
                </div>

                {[
                  { label: "API", ok: true },
                  { label: "Database", ok: true },
                  { label: "Dashboard", ok: true },
                ].map((item) => (
                  <div
                    key={item.label}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "6px 0",
                      borderBottom: "1px solid rgba(255,255,255,.035)",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 10,
                        color: "rgba(255,255,255,.28)",
                        fontFamily: F,
                      }}
                    >
                      {item.label}
                    </span>
                    <span
                      style={{
                        fontSize: 9,
                        color: item.ok ? LIME : ORANGE,
                        fontWeight: 700,
                        letterSpacing: 1,
                        textTransform: "uppercase",
                      }}
                    >
                      {item.ok ? "✓ OK" : "✗ Down"}
                    </span>
                  </div>
                ))}

                <Link
                  href="/status"
                  style={{
                    display: "block",
                    marginTop: 10,
                    fontSize: 9,
                    color: `${TEAL}60`,
                    fontWeight: 700,
                    textDecoration: "none",
                    letterSpacing: 1.2,
                    textTransform: "uppercase",
                    fontFamily: F,
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = TEAL)}
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.color = `${TEAL}60`)
                  }
                >
                  View status page →
                </Link>
              </Panel>
            </div>
            {/* / right col */}
          </div>
          {/* / main grid */}
        </div>
        {/* / content */}
      </div>
    </>
  );
}
