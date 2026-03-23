"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useSidebar } from "@/app/(dashboard)/layout";

/* ── DESIGN TOKENS ── */
const LIME = "#C8FF00";
const TEAL = "#00FFD1";
const ORANGE = "#F97316";
const VIOLET = "#A78BFA";
const F = "'IBM Plex Mono', monospace";
const S = "'Instrument Serif', Georgia, serif";

/* ── NAVIGATION ── */
const NAV_SECTIONS = [
  {
    label: "Main",
    items: [
      { name: "Dashboard", href: "/dashboard", exact: true, icon: "grid" },
      { name: "Databases", href: "/databases", exact: false, icon: "db" },
      { name: "Teams", href: "/teams", exact: false, icon: "team" },
    ],
  },
  {
    label: "Manage",
    items: [
      { name: "Activity", href: "/activity", exact: false, icon: "activity" },
      { name: "Billing", href: "/billing", exact: false, icon: "billing" },
      { name: "Settings", href: "/settings", exact: false, icon: "settings" },
    ],
  },
];

/* ── ICONS ── */
function NavIcon({ name, size = 15, color = "currentColor" }) {
  const s = { width: size, height: size, flexShrink: 0 };
  const map = {
    grid: (
      <svg
        style={s}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" />
      </svg>
    ),
    db: (
      <svg
        style={s}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
        <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" />
      </svg>
    ),
    team: (
      <svg
        style={s}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    activity: (
      <svg
        style={s}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
    billing: (
      <svg
        style={s}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="1" y="4" width="22" height="16" rx="2" />
        <line x1="1" y1="10" x2="23" y2="10" />
      </svg>
    ),
    settings: (
      <svg
        style={s}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="3" />
        <path d="M19.07 4.93a10 10 0 0 0-14.14 0M4.93 19.07a10 10 0 0 0 14.14 0M2 12h2M20 12h2M12 2v2M12 20v2" />
      </svg>
    ),
    logo: (
      <svg style={s} viewBox="0 0 16 16" fill="none">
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
    ),
    plus: (
      <svg
        style={s}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      >
        <path d="M12 5v14M5 12h14" />
      </svg>
    ),
    close: (
      <svg
        style={s}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      >
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    ),
  };
  return map[name] || null;
}

/* ── STORAGE BAR ── */
function StorageBar({ pct }) {
  const color = pct > 80 ? ORANGE : pct > 55 ? TEAL : LIME;
  return (
    <div
      style={{
        height: 3,
        background: "rgba(255,255,255,.06)",
        borderRadius: 2,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: `${Math.min(pct, 100)}%`,
          height: "100%",
          background: color,
          borderRadius: 2,
          transition: "width 1.2s cubic-bezier(.16,1,.3,1)",
          boxShadow: `0 0 5px ${color}55`,
        }}
      />
    </div>
  );
}

/* ── PLAN CONFIG ── */
const PLAN_CONFIG = {
  free: { label: "Free", color: "rgba(255,255,255,.3)", storagePct: 0 },
  hobby: { label: "Hobby", color: LIME, storagePct: 84 },
  pro: { label: "Pro", color: TEAL, storagePct: 22 },
  scale: { label: "Scale", color: VIOLET, storagePct: 7 },
};

/* ══════════════════════════════════════════════
   SIDEBAR
══════════════════════════════════════════════ */
export default function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { sidebarOpen, setSidebarOpen, isMobile } = useSidebar() || {};
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setTimeout(() => setMounted(true), 60);
  }, []);

  const isActive = (href, exact) =>
    exact ? pathname === href : pathname.startsWith(href);

  const userTier = (user?.user_metadata?.tier || "hobby").toLowerCase();
  const plan = PLAN_CONFIG[userTier] || PLAN_CONFIG.hobby;
  const displayName =
    user?.user_metadata?.display_name || user?.email?.split("@")[0] || "User";
  const avatarLetter = displayName[0]?.toUpperCase() || "U";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Instrument+Serif:ital@0;1&display=swap');
        .sb-nav-item {
          display: flex; align-items: center; gap: 9px;
          padding: 9px 12px; border-radius: 9px;
          font-size: 11.5px; font-weight: 600; letter-spacing: .3px;
          text-decoration: none; transition: all .18s;
          border-left: 2px solid transparent;
          margin-bottom: 1px; font-family: ${F};
        }
        .sb-nav-item:not(.active):hover {
          background: rgba(255,255,255,.04) !important;
          color: rgba(255,255,255,.7) !important;
          border-left-color: rgba(255,255,255,.1) !important;
        }
        .sb-icon-btn {
          display: flex; align-items: center; justify-content: center;
          width: 28px; height: 28px; border-radius: 7px;
          background: transparent; border: 1px solid rgba(255,255,255,.08);
          cursor: pointer; transition: all .18s; color: rgba(255,255,255,.3);
          flex-shrink: 0;
        }
        .sb-icon-btn:hover { background: rgba(255,255,255,.05); border-color: rgba(255,255,255,.12); color: #fff; }
        @keyframes sbSlideIn { from { opacity:0; transform:translateX(-8px); } to { opacity:1; transform:none; } }
        @keyframes sbFadeIn  { from { opacity:0; } to { opacity:1; } }
      `}</style>

      {/* Mobile overlay */}
      {isMobile && sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,.6)",
            backdropFilter: "blur(4px)",
            zIndex: 49,
            animation: "sbFadeIn .2s ease",
          }}
        />
      )}

      <aside
        style={{
          position: "fixed",
          left: 0,
          top: 0,
          bottom: 0,
          width: 228,
          background: "#080808",
          borderRight: "1px solid rgba(255,255,255,.05)",
          display: "flex",
          flexDirection: "column",
          zIndex: 50,
          fontFamily: F,
          transform: isMobile
            ? sidebarOpen
              ? "translateX(0)"
              : "translateX(-100%)"
            : "translateX(0)",
          transition: "transform .28s cubic-bezier(.16,1,.3,1)",
        }}
      >
        {/* ── LOGO ── */}
        <div
          style={{
            height: 58,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 18px",
            borderBottom: "1px solid rgba(255,255,255,.04)",
            flexShrink: 0,
          }}
        >
          <Link
            href="/dashboard"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              textDecoration: "none",
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                background: LIME,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                boxShadow: `0 0 16px ${LIME}30`,
              }}
            >
              <NavIcon name="logo" size={15} />
            </div>
            <span
              style={{
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: 2.5,
                color: "#fff",
              }}
            >
              COCODB
            </span>
          </Link>

          {isMobile && (
            <button
              className="sb-icon-btn"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
            >
              <NavIcon name="close" size={13} color="currentColor" />
            </button>
          )}
        </div>

        {/* ── NEW DATABASE CTA ── */}
        <div style={{ padding: "14px 14px 8px", flexShrink: 0 }}>
          <Link
            href="/databases/new"
            onClick={() => isMobile && setSidebarOpen(false)}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 7,
              width: "100%",
              height: 36,
              borderRadius: 9,
              background: LIME,
              color: "#080808",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: 0.5,
              textDecoration: "none",
              transition: "all .2s",
              boxShadow: `0 4px 20px ${LIME}20`,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#d4f500";
              e.currentTarget.style.boxShadow = `0 4px 24px ${LIME}35`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = LIME;
              e.currentTarget.style.boxShadow = `0 4px 20px ${LIME}20`;
            }}
          >
            <NavIcon name="plus" size={12} color="#080808" />
            New Database
          </Link>
        </div>

        {/* ── NAV ── */}
        <nav style={{ flex: 1, padding: "6px 10px", overflowY: "auto" }}>
          {NAV_SECTIONS.map((section, si) => (
            <div key={section.label} style={{ marginBottom: 18 }}>
              <div
                style={{
                  fontSize: 8,
                  letterSpacing: 3,
                  color: "rgba(255,255,255,.13)",
                  textTransform: "uppercase",
                  fontWeight: 700,
                  padding: "0 8px",
                  marginBottom: 6,
                }}
              >
                {section.label}
              </div>
              {section.items.map((item, ii) => {
                const active = isActive(item.href, item.exact);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => isMobile && setSidebarOpen(false)}
                    className={`sb-nav-item${active ? " active" : ""}`}
                    style={{
                      color: active ? "#fff" : "rgba(255,255,255,.28)",
                      background: active
                        ? "rgba(200,255,0,.07)"
                        : "transparent",
                      borderLeftColor: active ? LIME : "transparent",
                      paddingLeft: 12,
                      animation: mounted
                        ? `sbSlideIn .38s ease ${(si * 3 + ii) * 0.045}s both`
                        : "none",
                    }}
                  >
                    <NavIcon
                      name={item.icon}
                      size={14}
                      color={active ? LIME : "rgba(255,255,255,.28)"}
                    />
                    <span style={{ flex: 1 }}>{item.name}</span>
                    {active && (
                      <span
                        style={{
                          width: 5,
                          height: 5,
                          borderRadius: "50%",
                          background: LIME,
                          boxShadow: `0 0 6px ${LIME}`,
                          flexShrink: 0,
                        }}
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* ── PLAN CARD + PROFILE ── */}
        <div
          style={{
            padding: "0 12px 16px",
            borderTop: "1px solid rgba(255,255,255,.04)",
            paddingTop: 14,
            flexShrink: 0,
          }}
        >
          {/* Plan card */}
          <div
            style={{
              background: `${plan.color === LIME ? LIME : plan.color}08`,
              border: `1px solid ${plan.color}18`,
              borderRadius: 11,
              padding: "12px 13px",
              marginBottom: 14,
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Top shine */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 1,
                background: `linear-gradient(90deg,transparent,${plan.color}35,transparent)`,
              }}
            />

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: "50%",
                    background: plan.color,
                    boxShadow: `0 0 6px ${plan.color}`,
                  }}
                />
                <span
                  style={{
                    fontSize: 9,
                    letterSpacing: 2,
                    color: plan.color,
                    fontWeight: 700,
                    textTransform: "uppercase",
                  }}
                >
                  {plan.label} Plan
                </span>
              </div>
              <span
                style={{
                  fontSize: 9,
                  color: "rgba(255,255,255,.2)",
                  letterSpacing: 0.5,
                }}
              >
                {plan.storagePct}% used
              </span>
            </div>

            <StorageBar pct={plan.storagePct} />

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 6,
                marginBottom:
                  userTier !== "pro" && userTier !== "scale" ? 10 : 0,
              }}
            >
              <span style={{ fontSize: 9, color: "rgba(255,255,255,.18)" }}>
                {userTier === "hobby"
                  ? "4.2 GB / 5 GB"
                  : userTier === "pro"
                    ? "11 GB / 50 GB"
                    : userTier === "scale"
                      ? "35 GB / 500 GB"
                      : "0 GB / 1 GB"}
              </span>
            </div>

            {userTier !== "pro" && userTier !== "scale" && (
              <Link
                href="/billing"
                style={{
                  display: "block",
                  width: "100%",
                  padding: "7px 0",
                  background: LIME,
                  color: "#080808",
                  borderRadius: 7,
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: 0.8,
                  textAlign: "center",
                  textDecoration: "none",
                  fontFamily: F,
                  transition: "all .2s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "#d4f500")
                }
                onMouseLeave={(e) => (e.currentTarget.style.background = LIME)}
              >
                Upgrade →
              </Link>
            )}
          </div>

          {/* User row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              padding: "2px 3px",
            }}
          >
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: "50%",
                background: `linear-gradient(135deg,${LIME}45,${TEAL}45)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 12,
                fontWeight: 700,
                color: "#080808",
                flexShrink: 0,
                boxShadow: `0 0 10px ${LIME}18`,
              }}
            >
              {avatarLetter}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: "rgba(255,255,255,.7)",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {displayName}
              </div>
              <div
                style={{
                  fontSize: 9,
                  color: "rgba(255,255,255,.2)",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  marginTop: 1,
                }}
              >
                {user?.email}
              </div>
            </div>
            <Link href="/settings" style={{ flexShrink: 0 }}>
              <button className="sb-icon-btn" title="Settings">
                <NavIcon name="settings" size={12} color="currentColor" />
              </button>
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
