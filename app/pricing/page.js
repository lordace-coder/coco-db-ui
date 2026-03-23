"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { billingApi } from "@lib/api";

/* ── TOKENS ── */
const LIME = "#C8FF00";
const TEAL = "#00FFD1";
const VIOLET = "#A78BFA";
const ORANGE = "#F97316";
const F = "'IBM Plex Mono', monospace";
const S = "'Instrument Serif', Georgia, serif";

/* ── FALLBACK PLANS ── */
const FALLBACK = [
  {
    tier: "free",
    price: 0,
    limits: {
      max_databases: 2,
      max_storage_mb: 100,
      max_connections: 5,
      max_rows_per_table: 10000,
      backup_retention_days: 0,
    },
    features: {
      api_access: true,
      ssl_connections: true,
      custom_extensions: false,
    },
  },
  {
    tier: "hobby",
    price: 5,
    limits: {
      max_databases: 5,
      max_storage_mb: 1000,
      max_connections: 20,
      max_rows_per_table: 100000,
      backup_retention_days: 7,
    },
    features: {
      api_access: true,
      ssl_connections: true,
      custom_extensions: false,
    },
  },
  {
    tier: "pro",
    price: 25,
    limits: {
      max_databases: 20,
      max_storage_mb: 10000,
      max_connections: 100,
      max_rows_per_table: -1,
      backup_retention_days: 30,
    },
    features: {
      api_access: true,
      ssl_connections: true,
      custom_extensions: true,
      point_in_time_recovery: true,
    },
  },
];

/* Per-tier styling config */
const TIER_CONFIG = {
  free: {
    color: "rgba(255,255,255,.3)",
    label: "Free",
    accent: "rgba(255,255,255,.22)",
  },
  hobby: { color: LIME, label: "Hobby", accent: LIME, popular: true },
  pro: { color: TEAL, label: "Pro", accent: TEAL },
};

/* ── COMPARISON TABLE DATA ── */
const COMP_ROWS = [
  { feature: "Databases", free: "2", hobby: "5", pro: "20" },
  { feature: "Storage / DB", free: "100 MB", hobby: "1 GB", pro: "10 GB" },
  { feature: "Connections / DB", free: "5", hobby: "20", pro: "100" },
  {
    feature: "Rows / table",
    free: "10,000",
    hobby: "100,000",
    pro: "Unlimited",
  },
  { feature: "Team members", free: null, hobby: "5", pro: "20" },
  { feature: "Backup retention", free: null, hobby: "7 days", pro: "30 days" },
  { feature: "Auto-pause", free: "7 days", hobby: "Never", pro: "Never" },
  { feature: "Custom extensions", free: null, hobby: null, pro: true },
  { feature: "SLA", free: null, hobby: "99%", pro: "99.9%" },
  { feature: "Support", free: "Community", hobby: "Email", pro: "Priority" },
];

/* ── MICRO ── */
function Check({ color = LIME }) {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
function Cross() {
  return (
    <span
      style={{ fontSize: 13, color: "rgba(255,255,255,.15)", lineHeight: 1 }}
    >
      —
    </span>
  );
}

function Skel({ w = "100%", h = 16, r = 8 }) {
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

function Reveal({ children, delay = 0, mounted }) {
  return (
    <div
      style={{
        opacity: mounted ? 1 : 0,
        transform: mounted ? "none" : "translateY(16px)",
        transition: `opacity .65s cubic-bezier(.16,1,.3,1) ${delay}s,
                  transform .65s cubic-bezier(.16,1,.3,1) ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

/* ── PRICING CARD ── */
function PlanCard({ plan, i, mounted }) {
  const [hover, setHover] = useState(false);
  const cfg = TIER_CONFIG[plan.tier] || TIER_CONFIG.free;
  const color = cfg.color;
  const isPopular = !!cfg.popular;

  const storageLabel =
    plan.limits.max_storage_mb >= 1000
      ? `${plan.limits.max_storage_mb / 1000} GB`
      : `${plan.limits.max_storage_mb} MB`;

  const rowsLabel =
    plan.limits.max_rows_per_table === -1
      ? "Unlimited"
      : plan.limits.max_rows_per_table.toLocaleString();

  const features = [
    { label: `${plan.limits.max_databases} databases`, ok: true },
    { label: `${storageLabel} storage / DB`, ok: true },
    { label: `${plan.limits.max_connections} connections`, ok: true },
    { label: `${rowsLabel} rows / table`, ok: true },
    {
      label: `${plan.limits.backup_retention_days}d backups`,
      ok: plan.limits.backup_retention_days > 0,
    },
    { label: "Custom extensions", ok: !!plan.features.custom_extensions },
    { label: "SSL enforced", ok: true },
    { label: "Scale-to-zero", ok: true },
  ];

  return (
    <Reveal delay={i * 0.1 + 0.2} mounted={mounted}>
      <div
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        style={{
          background: isPopular
            ? `rgba(200,255,0,.035)`
            : hover
              ? "rgba(255,255,255,.05)"
              : "rgba(255,255,255,.03)",
          border: `1px solid ${
            isPopular
              ? `rgba(200,255,0,.28)`
              : hover
                ? `${color}22`
                : "rgba(255,255,255,.08)"
          }`,
          borderRadius: 18,
          padding: "30px 28px 26px",
          position: "relative",
          overflow: "hidden",
          transition: "all .3s cubic-bezier(.16,1,.3,1)",
          transform: isPopular
            ? "translateY(-6px)"
            : hover
              ? "translateY(-2px)"
              : "none",
          boxShadow: isPopular
            ? `0 24px 60px rgba(0,0,0,.4), 0 0 0 1px ${LIME}18`
            : hover
              ? "0 16px 40px rgba(0,0,0,.3)"
              : "none",
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Top accent gradient */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 1.5,
            background: `linear-gradient(90deg,transparent,${color}${isPopular ? "55" : "28"},transparent)`,
          }}
        />

        {/* Ambient glow */}
        <div
          style={{
            position: "absolute",
            bottom: -60,
            right: -40,
            width: 200,
            height: 200,
            borderRadius: "50%",
            background: `radial-gradient(ellipse,${color}06 0%,transparent 65%)`,
            pointerEvents: "none",
            opacity: hover || isPopular ? 1 : 0,
            transition: "opacity .3s",
          }}
        />

        {/* Popular badge */}
        {isPopular && (
          <div
            style={{
              position: "absolute",
              top: 16,
              right: 16,
              fontSize: 8,
              letterSpacing: 2,
              background: LIME,
              color: "#080808",
              padding: "3px 10px",
              borderRadius: 100,
              fontWeight: 700,
              fontFamily: F,
            }}
          >
            POPULAR
          </div>
        )}

        {/* Tier label */}
        <div
          style={{
            fontSize: 8.5,
            letterSpacing: 3,
            color: `${color}90`,
            textTransform: "uppercase",
            fontWeight: 700,
            fontFamily: F,
            marginBottom: 14,
          }}
        >
          {cfg.label}
        </div>

        {/* Price */}
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 4,
            marginBottom: 20,
          }}
        >
          <span
            style={{
              fontFamily: S,
              fontSize: 56,
              color: "#fff",
              lineHeight: 1,
              letterSpacing: "-.03em",
            }}
          >
            {plan.price === 0 ? "Free" : `$${plan.price}`}
          </span>
          {plan.price > 0 && (
            <span
              style={{
                fontSize: 11,
                color: "rgba(255,255,255,.22)",
                fontFamily: F,
              }}
            >
              /month
            </span>
          )}
        </div>

        {/* Divider */}
        <div
          style={{
            height: 1,
            background: `linear-gradient(90deg,${color}30,transparent)`,
            marginBottom: 20,
          }}
        />

        {/* Feature list */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            gap: 10,
            marginBottom: 24,
          }}
        >
          {features.map((f, j) => (
            <div
              key={j}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 9,
                opacity: f.ok ? 1 : 0.35,
              }}
            >
              <div
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 5,
                  flexShrink: 0,
                  background: f.ok ? `${color}10` : "rgba(255,255,255,.04)",
                  border: `1px solid ${f.ok ? `${color}22` : "rgba(255,255,255,.08)"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {f.ok ? <Check color={color} /> : <Cross />}
              </div>
              <span
                style={{
                  fontSize: 11.5,
                  color: f.ok
                    ? "rgba(255,255,255,.55)"
                    : "rgba(255,255,255,.2)",
                  fontFamily: F,
                  letterSpacing: 0.2,
                }}
              >
                {f.label}
              </span>
            </div>
          ))}
        </div>

        {/* CTA */}
        <Link
          href="/signup"
          style={{
            display: "block",
            width: "100%",
            padding: "13px 0",
            background: isPopular ? LIME : "transparent",
            border: `1px solid ${isPopular ? "transparent" : `${color}35`}`,
            borderRadius: 10,
            textAlign: "center",
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: 0.5,
            fontFamily: F,
            color: isPopular ? "#080808" : color,
            textDecoration: "none",
            transition: "all .22s",
            boxShadow: isPopular ? `0 4px 22px ${LIME}22` : "none",
          }}
          onMouseEnter={(e) => {
            if (isPopular) {
              e.currentTarget.style.background = "#d4f500";
              e.currentTarget.style.boxShadow = `0 4px 32px ${LIME}44`;
            } else {
              e.currentTarget.style.background = `${color}12`;
            }
          }}
          onMouseLeave={(e) => {
            if (isPopular) {
              e.currentTarget.style.background = LIME;
              e.currentTarget.style.boxShadow = `0 4px 22px ${LIME}22`;
            } else {
              e.currentTarget.style.background = "transparent";
            }
          }}
        >
          {plan.price === 0 ? "Start for free →" : `Get ${cfg.label} →`}
        </Link>
      </div>
    </Reveal>
  );
}

/* ════════════════════════════════════════
   PAGE
════════════════════════════════════════ */
export default function PricingPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    billingApi
      .getPlans()
      .then((r) => setPlans(r.plans?.length ? r.plans : FALLBACK))
      .catch(() => setPlans(FALLBACK))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setTimeout(() => setMounted(true), 80);
  }, []);

  /* Cell renderer for comparison table */
  const cell = (val, tierIdx) => {
    const color = [LIME, LIME, TEAL][tierIdx] || LIME;
    if (val === null || val === undefined || val === false) return <Cross />;
    if (val === true) return <Check color={color} />;
    return (
      <span
        style={{
          fontSize: 11,
          fontFamily: F,
          color:
            tierIdx === 1
              ? LIME
              : tierIdx === 2
                ? TEAL
                : "rgba(255,255,255,.45)",
          fontWeight: 600,
        }}
      >
        {val}
      </span>
    );
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Instrument+Serif:ital@0;1&display=swap');
        *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }

        @keyframes shimmer { 0%{ background-position:-200% 0; } 100%{ background-position:200% 0; } }
        @keyframes spin    { to{ transform:rotate(360deg); } }
        @keyframes tick    { from{ transform:translateX(0); } to{ transform:translateX(-33.33%); } }
        @keyframes fadeUp  { from{ opacity:0; transform:translateY(14px); } to{ opacity:1; transform:none; } }
        @keyframes float   { 0%,100%{ transform:translateY(0); } 50%{ transform:translateY(-8px); } }

        .comp-row { transition:background .18s; border-bottom:1px solid rgba(255,255,255,.04); }
        .comp-row:last-child { border-bottom:none; }
        .comp-row:hover { background:rgba(255,255,255,.025) !important; }

        ::-webkit-scrollbar { width:2px; height:2px; }
        ::-webkit-scrollbar-thumb { background:${LIME}40; border-radius:2px; }
        ::selection { background:rgba(200,255,0,.16); }

        @media(max-width:860px) {
          .plan-grid { grid-template-columns:1fr !important; }
          .comp-cols  { grid-template-columns:1fr 70px 70px 70px !important; }
        }
      `}</style>

      <div
        style={{
          background: "#080808",
          color: "#fff",
          fontFamily: F,
          minHeight: "100vh",
        }}
      >
        {/* ── NAVBAR ── */}
        <nav
          style={{
            position: "sticky",
            top: 0,
            zIndex: 100,
            background: "rgba(8,8,8,.85)",
            backdropFilter: "blur(22px)",
            borderBottom: "1px solid rgba(255,255,255,.05)",
            padding: "0 clamp(20px,5vw,60px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            height: 60,
          }}
        >
          <Link
            href="/"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              textDecoration: "none",
            }}
          >
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                background: LIME,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                <path
                  d="M12 5C10.8 4.2 9.2 3.6 7.2 3.6C4.4 3.6 2 6 2 8.8C2 11.6 4.4 14 7.2 14C9.2 14 10.8 13.4 12 12.6"
                  stroke="#080808"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <line
                  x1="5"
                  y1="7"
                  x2="10"
                  y2="7"
                  stroke="#080808"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                <line
                  x1="5"
                  y1="9"
                  x2="11"
                  y2="9"
                  stroke="#080808"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: 2.5,
                color: "#fff",
              }}
            >
              COCODB
            </span>
          </Link>

          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Link
              href="/login"
              style={{
                fontSize: 10,
                letterSpacing: 2,
                color: "rgba(255,255,255,.28)",
                textDecoration: "none",
                textTransform: "uppercase",
                fontWeight: 600,
                transition: "color .22s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = LIME)}
              onMouseLeave={(e) =>
                (e.currentTarget.style.color = "rgba(255,255,255,.28)")
              }
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              style={{
                background: LIME,
                color: "#080808",
                borderRadius: 8,
                padding: "8px 18px",
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 0.5,
                textDecoration: "none",
                fontFamily: F,
                transition: "background .2s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "#d4f500")
              }
              onMouseLeave={(e) => (e.currentTarget.style.background = LIME)}
            >
              Free →
            </Link>
          </div>
        </nav>

        {/* ── HERO ── */}
        <section
          style={{
            padding:
              "clamp(72px,10vw,130px) clamp(20px,5vw,60px) clamp(60px,8vw,100px)",
            textAlign: "center",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Ghost bg word */}
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%,-50%)",
              fontSize: "clamp(120px,20vw,280px)",
              fontFamily: S,
              fontStyle: "italic",
              color: "transparent",
              WebkitTextStroke: "1px rgba(255,255,255,.02)",
              lineHeight: 1,
              whiteSpace: "nowrap",
              pointerEvents: "none",
              userSelect: "none",
              letterSpacing: "-.05em",
            }}
          >
            PRICE
          </div>

          {/* Ambient blobs */}
          <div
            style={{
              position: "absolute",
              top: "10%",
              left: "15%",
              width: 300,
              height: 300,
              borderRadius: "50%",
              background: `radial-gradient(ellipse,${LIME}08 0%,transparent 65%)`,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: "5%",
              right: "12%",
              width: 260,
              height: 260,
              borderRadius: "50%",
              background: `radial-gradient(ellipse,${TEAL}07 0%,transparent 65%)`,
              pointerEvents: "none",
            }}
          />

          <div style={{ position: "relative", zIndex: 1 }}>
            <Reveal delay={0.05} mounted={mounted}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 22,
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
                    color: "rgba(255,255,255,.25)",
                    textTransform: "uppercase",
                    fontWeight: 600,
                  }}
                >
                  Honest Pricing · No Surprises
                </span>
              </div>
            </Reveal>

            <Reveal delay={0.12} mounted={mounted}>
              <h1
                style={{
                  fontFamily: S,
                  fontSize: "clamp(44px,8vw,96px)",
                  fontWeight: 400,
                  letterSpacing: "-.035em",
                  lineHeight: 0.95,
                  marginBottom: "clamp(16px,2vw,28px)",
                }}
              >
                <span
                  style={{
                    color: "rgba(255,255,255,.18)",
                    fontStyle: "italic",
                    display: "block",
                  }}
                >
                  Stop overpaying
                </span>
                <span style={{ color: LIME }}>for Postgres.</span>
              </h1>
            </Reveal>

            <Reveal delay={0.2} mounted={mounted}>
              <p
                style={{
                  fontSize: "clamp(12px,1.3vw,14px)",
                  color: "rgba(255,255,255,.28)",
                  maxWidth: 400,
                  margin: "0 auto",
                  lineHeight: 1.85,
                  fontFamily: F,
                }}
              >
                Scale-to-zero on every plan. No credit card for Free. First
                instance live in under 2 seconds.
              </p>
            </Reveal>
          </div>
        </section>

        {/* ── PLAN CARDS ── */}
        <section
          style={{ padding: "0 clamp(20px,5vw,60px) clamp(80px,10vw,120px)" }}
        >
          <div style={{ maxWidth: 1020, margin: "0 auto" }}>
            {loading ? (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3,1fr)",
                  gap: 14,
                }}
              >
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    style={{
                      background: "rgba(255,255,255,.03)",
                      border: "1px solid rgba(255,255,255,.07)",
                      borderRadius: 18,
                      padding: "30px 28px",
                      height: 460,
                      display: "flex",
                      flexDirection: "column",
                      gap: 14,
                    }}
                  >
                    <Skel w="40%" h={10} />
                    <Skel w="60%" h={48} r={4} />
                    <Skel h={1} r={0} />
                    {[0, 1, 2, 3, 4, 5].map((j) => (
                      <Skel key={j} h={12} w={`${70 + j * 4}%`} />
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <div
                className="plan-grid"
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3,1fr)",
                  gap: 14,
                  alignItems: "end",
                }}
              >
                {plans.map((plan, i) => (
                  <PlanCard
                    key={plan.tier}
                    plan={plan}
                    i={i}
                    mounted={mounted}
                  />
                ))}
              </div>
            )}

            <Reveal delay={0.5} mounted={mounted}>
              <p
                style={{
                  textAlign: "center",
                  marginTop: 20,
                  fontSize: 10.5,
                  color: "rgba(255,255,255,.13)",
                  fontFamily: F,
                  letterSpacing: 0.8,
                }}
              >
                All plans include SSL, automated backups, and scale-to-zero · No
                credit card required for Free tier
              </p>
            </Reveal>
          </div>
        </section>

        {/* ── TICKER ── */}
        <div
          style={{
            borderTop: "1px solid rgba(255,255,255,.04)",
            borderBottom: "1px solid rgba(255,255,255,.04)",
            padding: "13px 0",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              whiteSpace: "nowrap",
              animation: "tick 30s linear infinite",
            }}
          >
            {[0, 1, 2].map((r) => (
              <div key={r} style={{ display: "flex", alignItems: "center" }}>
                {[
                  "Scale to zero",
                  "$0 idle cost",
                  "Vanilla Postgres 16",
                  "No vendor lock-in",
                  "Standard postgresql://",
                  "Auto-backups",
                  "SSL enforced",
                  "Cancel anytime",
                ].map((item, i) => (
                  <span
                    key={i}
                    style={{
                      padding: "0 24px",
                      fontSize: 10,
                      letterSpacing: 3,
                      textTransform: "uppercase",
                      fontFamily: F,
                      color: "rgba(255,255,255,.1)",
                      fontWeight: 600,
                    }}
                  >
                    {item}
                    <span style={{ color: `${LIME}30`, margin: "0 10px" }}>
                      ◆
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ── COMPARISON TABLE ── */}
        <section
          style={{
            padding: "clamp(64px,9vw,120px) clamp(20px,5vw,60px)",
          }}
        >
          <div style={{ maxWidth: 860, margin: "0 auto" }}>
            <Reveal delay={0.08} mounted={mounted}>
              <div
                style={{
                  textAlign: "center",
                  marginBottom: "clamp(36px,5vw,60px)",
                }}
              >
                <div
                  style={{
                    fontSize: 9,
                    letterSpacing: 5,
                    color: "rgba(255,255,255,.2)",
                    textTransform: "uppercase",
                    fontWeight: 600,
                    marginBottom: 14,
                  }}
                >
                  Full breakdown
                </div>
                <h2
                  style={{
                    fontFamily: S,
                    fontSize: "clamp(28px,5vw,54px)",
                    fontWeight: 400,
                    letterSpacing: "-.03em",
                    lineHeight: 1,
                  }}
                >
                  The honest comparison.
                  <br />
                  <span
                    style={{
                      fontStyle: "italic",
                      color: "rgba(255,255,255,.2)",
                    }}
                  >
                    Every detail, no fine print.
                  </span>
                </h2>
              </div>
            </Reveal>

            <Reveal delay={0.16} mounted={mounted}>
              <div
                style={{
                  background: "rgba(255,255,255,.025)",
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
                    background: `linear-gradient(90deg,transparent,${LIME}28,transparent)`,
                  }}
                />

                {/* Table header */}
                <div
                  className="comp-cols"
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 120px 120px 120px",
                    padding: "12px 24px",
                    borderBottom: "1px solid rgba(255,255,255,.06)",
                    background: "rgba(255,255,255,.02)",
                  }}
                >
                  <span
                    style={{
                      fontSize: 8,
                      letterSpacing: 2.2,
                      color: "rgba(255,255,255,.15)",
                      textTransform: "uppercase",
                      fontWeight: 700,
                    }}
                  >
                    Feature
                  </span>
                  {["Free", "Hobby", "Pro"].map((t, i) => {
                    const color =
                      i === 1 ? LIME : i === 2 ? TEAL : "rgba(255,255,255,.3)";
                    return (
                      <div key={t} style={{ textAlign: "center" }}>
                        <span
                          style={{
                            fontSize: 9,
                            letterSpacing: 2,
                            color,
                            textTransform: "uppercase",
                            fontWeight: 700,
                            fontFamily: F,
                          }}
                        >
                          {t}
                        </span>
                        {i === 1 && (
                          <span
                            style={{
                              display: "block",
                              fontSize: 7,
                              letterSpacing: 2,
                              color: `${LIME}55`,
                              marginTop: 2,
                            }}
                          >
                            ★ BEST
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Rows */}
                {COMP_ROWS.map((row, i) => (
                  <div
                    key={i}
                    className="comp-row"
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 120px 120px 120px",
                      padding: "13px 24px",
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 12,
                        color: "rgba(255,255,255,.38)",
                        fontFamily: F,
                      }}
                    >
                      {row.feature}
                    </span>
                    {[row.free, row.hobby, row.pro].map((val, j) => (
                      <div
                        key={j}
                        style={{
                          textAlign: "center",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background:
                            j === 1 ? "rgba(200,255,0,.012)" : "transparent",
                        }}
                      >
                        {cell(val, j)}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── FINAL CTA ── */}
        <section
          style={{
            padding: "clamp(72px,10vw,130px) clamp(20px,5vw,60px)",
            textAlign: "center",
            position: "relative",
            overflow: "hidden",
            borderTop: "1px solid rgba(255,255,255,.04)",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `radial-gradient(ellipse 55% 45% at 50% 110%,${LIME}08 0%,transparent 70%)`,
              pointerEvents: "none",
            }}
          />
          <Reveal delay={0.06} mounted={mounted}>
            <div style={{ position: "relative", zIndex: 1 }}>
              <div
                style={{
                  fontFamily: S,
                  fontSize: "clamp(40px,8vw,110px)",
                  fontWeight: 400,
                  letterSpacing: "-.035em",
                  lineHeight: 0.93,
                  marginBottom: "clamp(18px,2.5vw,36px)",
                }}
              >
                <span
                  style={{
                    color: "rgba(255,255,255,.12)",
                    fontStyle: "italic",
                    display: "block",
                  }}
                >
                  Ready to ship?
                </span>
                <span style={{ color: LIME }}>Start building.</span>
              </div>
              <p
                style={{
                  fontSize: "clamp(12px,1.2vw,14px)",
                  color: "rgba(255,255,255,.22)",
                  maxWidth: 360,
                  margin: "0 auto clamp(24px,3.5vw,40px)",
                  lineHeight: 1.85,
                  fontFamily: F,
                }}
              >
                Free tier, no credit card. First instance live in under 30
                seconds.
              </p>
              <Link
                href="/signup"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  background: LIME,
                  color: "#080808",
                  borderRadius: 12,
                  padding: "16px 48px",
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: 0.5,
                  textDecoration: "none",
                  fontFamily: F,
                  boxShadow: `0 0 80px ${LIME}1A`,
                  transition: "all .22s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#d4f500";
                  e.currentTarget.style.boxShadow = `0 0 80px ${LIME}44`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = LIME;
                  e.currentTarget.style.boxShadow = `0 0 80px ${LIME}1A`;
                }}
              >
                Deploy now — it's free →
              </Link>
              <div
                style={{
                  marginTop: 14,
                  fontSize: 9.5,
                  color: "rgba(255,255,255,.1)",
                  letterSpacing: 1.5,
                  fontFamily: F,
                }}
              >
                JOIN 1,200+ DEVELOPERS · NO CREDIT CARD
              </div>
            </div>
          </Reveal>
        </section>

        {/* ── FOOTER ── */}
        <footer
          style={{
            borderTop: "1px solid rgba(255,255,255,.04)",
            padding: "clamp(24px,3vw,36px) clamp(20px,5vw,60px)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              style={{
                width: 20,
                height: 20,
                borderRadius: 5,
                background: LIME,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="11" height="11" viewBox="0 0 16 16" fill="none">
                <path
                  d="M12 5C10.8 4.2 9.2 3.6 7.2 3.6C4.4 3.6 2 6 2 8.8C2 11.6 4.4 14 7.2 14C9.2 14 10.8 13.4 12 12.6"
                  stroke="#080808"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <line
                  x1="5"
                  y1="7"
                  x2="10"
                  y2="7"
                  stroke="#080808"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                <line
                  x1="5"
                  y1="9"
                  x2="11"
                  y2="9"
                  stroke="#080808"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 2.5,
                color: "rgba(255,255,255,.3)",
              }}
            >
              COCODB
            </span>
          </div>
          <span
            style={{
              fontSize: 10,
              color: "rgba(255,255,255,.1)",
              fontFamily: F,
              letterSpacing: 0.8,
            }}
          >
            © 2025 CocoDB · Built by{" "}
            <span style={{ color: LIME }}>Patrick</span>
          </span>
        </footer>
      </div>
    </>
  );
}
