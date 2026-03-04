"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";

const F = "'IBM Plex Mono',monospace";
const S = "'Instrument Serif',Georgia,serif";

/* ══════════════════════════════════════════
   LOGO
══════════════════════════════════════════ */
function Logo({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <defs>
        <linearGradient
          id="nfG1"
          x1="0"
          y1="0"
          x2="32"
          y2="32"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#00ffaa" />
          <stop offset="100%" stopColor="#00ccff" />
        </linearGradient>
        <linearGradient
          id="nfG2"
          x1="0"
          y1="0"
          x2="32"
          y2="32"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#00ffaa" stopOpacity=".15" />
          <stop offset="100%" stopColor="#00ccff" stopOpacity=".05" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#nfG2)" />
      <rect
        width="32"
        height="32"
        rx="9"
        stroke="url(#nfG1)"
        strokeWidth="1"
        strokeOpacity=".3"
      />
      <path
        d="M22 10.5C19.8 8.9 17 8 14 8C9.6 8 6 11.6 6 16C6 20.4 9.6 24 14 24C17 24 19.8 23.1 22 21.5"
        stroke="url(#nfG1)"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
      <line
        x1="10"
        y1="13.5"
        x2="19"
        y2="13.5"
        stroke="url(#nfG1)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity=".6"
      />
      <line
        x1="10"
        y1="16"
        x2="21"
        y2="16"
        stroke="url(#nfG1)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <line
        x1="10"
        y1="18.5"
        x2="19"
        y2="18.5"
        stroke="url(#nfG1)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity=".6"
      />
      <circle cx="25" cy="9" r="2.5" fill="#00ffaa" opacity=".9" />
      <circle cx="25" cy="9" r="1.2" fill="#000" opacity=".6" />
    </svg>
  );
}

/* ══════════════════════════════════════════
   CORRUPTED DB TABLE
   — rows that fragment, corrupt, and disappear
══════════════════════════════════════════ */
const COLS = ["id", "route", "status", "handler", "latency_ms"];
const INTACT = [
  ["1", "/ (home)", "200", "HomeController", "1.2"],
  ["2", "/dashboard", "200", "DashController", "0.9"],
  ["3", "/login", "200", "AuthController", "1.1"],
  ["4", "/settings", "200", "SettingsController", "2.3"],
  ["5", "/api/v1/db", "200", "ApiController", "0.7"],
];

function corruptString(str, level) {
  if (level === 0) return str;
  const GLYPHS = "░▒▓█▄▀▌▐╔╗╝╚╠╣╦╩╬│─┼╫╪▲▼◆■●";
  return str
    .split("")
    .map((ch) => {
      if (Math.random() < level * 0.55)
        return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      return ch;
    })
    .join("");
}

function CorruptedTable() {
  const [tick, setTick] = useState(0);
  const [corruptRow, setCorrupt] = useState(null); // which row is most corrupted
  const [deadRows, setDead] = useState([]);
  const [phase, setPhase] = useState("idle"); // idle | corrupting | dead
  const [queryText, setQuery] = useState(
    "SELECT * FROM routes WHERE path = '/this-page-doesnt-exist'",
  );
  const [queryCursor, setQC] = useState(0);

  // Type out the query
  useEffect(() => {
    if (queryCursor >= queryText.length) return;
    const t = setTimeout(() => setQC((c) => c + 1), 28 + Math.random() * 18);
    return () => clearTimeout(t);
  }, [queryCursor, queryText]);

  // Start corruption cascade after query finishes
  useEffect(() => {
    if (queryCursor < queryText.length) return;
    const t1 = setTimeout(() => setPhase("corrupting"), 600);
    return () => clearTimeout(t1);
  }, [queryCursor, queryText.length]);

  useEffect(() => {
    if (phase !== "corrupting") return;
    let row = 4; // start from bottom
    const cascade = () => {
      setCorrupt(row);
      if (row <= 0) {
        setPhase("dead");
        return;
      }
      row--;
      setTimeout(cascade, 340 + Math.random() * 200);
    };
    const t = setTimeout(cascade, 300);
    return () => clearTimeout(t);
  }, [phase]);

  // Kill rows one by one after all are corrupted
  useEffect(() => {
    if (phase !== "dead") return;
    let i = INTACT.length - 1;
    const kill = () => {
      setDead((d) => [...d, i]);
      if (i <= 0) return;
      i--;
      setTimeout(kill, 180);
    };
    const t = setTimeout(kill, 300);
    return () => clearTimeout(t);
  }, [phase]);

  // Corruption flicker tick
  useEffect(() => {
    if (phase !== "corrupting" && phase !== "dead") return;
    const t = setInterval(() => setTick((n) => n + 1), 80);
    return () => clearInterval(t);
  }, [phase]);

  const getRowCorruptLevel = (i) => {
    if (phase === "idle") return 0;
    if (deadRows.includes(i)) return 1;
    if (corruptRow === null) return 0;
    const dist = i - corruptRow;
    if (dist < 0) return 0.9 + Math.random() * 0.1;
    if (dist === 0) return 0.6 + Math.random() * 0.3;
    if (dist === 1) return 0.25 + Math.random() * 0.2;
    return 0;
  };

  const errorRow = queryCursor >= queryText.length;

  return (
    <div style={{ width: "100%", fontFamily: F }}>
      {/* Query bar */}
      <div
        style={{
          marginBottom: 10,
          padding: "10px 16px",
          background: "rgba(255,255,255,.02)",
          border: "1px solid rgba(255,255,255,.07)",
          borderRadius: 10,
          fontSize: 11,
          color: "rgba(255,255,255,.5)",
        }}
      >
        <span style={{ color: "#00ffaa", marginRight: 8 }}>psql›</span>
        <span style={{ color: "rgba(255,255,255,.7)" }}>
          {queryText.slice(0, queryCursor)}
        </span>
        {queryCursor < queryText.length && (
          <span
            style={{
              display: "inline-block",
              width: 6,
              height: 12,
              background: "#00ffaa",
              verticalAlign: "middle",
              animation: "blink 1s step-end infinite",
            }}
          />
        )}
      </div>

      {/* Table */}
      <div
        style={{
          position: "relative",
          borderRadius: 14,
          overflow: "hidden",
          border: "1px solid rgba(255,255,255,.07)",
        }}
      >
        {/* Scanline overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,.08) 2px,rgba(0,0,0,.08) 3px)",
            pointerEvents: "none",
            zIndex: 3,
            mixBlendMode: "overlay",
          }}
        />

        {/* Header */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "40px 1.6fr 0.7fr 1.2fr 0.7fr",
            background: "rgba(255,255,255,.03)",
            borderBottom: "1px solid rgba(255,255,255,.06)",
            padding: "8px 0",
          }}
        >
          {COLS.map((c) => (
            <div
              key={c}
              style={{
                padding: "0 14px",
                fontSize: 9,
                fontWeight: 600,
                color: "rgba(255,255,255,.22)",
                textTransform: "uppercase",
                letterSpacing: 2,
              }}
            >
              {c}
            </div>
          ))}
        </div>

        {/* Data rows */}
        {INTACT.map((row, i) => {
          const lvl = getRowCorruptLevel(i);
          const dead = deadRows.includes(i);
          const color = dead
            ? "rgba(255,80,80,.0)"
            : lvl > 0.7
              ? `rgba(255,${Math.floor(80 + (1 - lvl) * 60)},${Math.floor(80 * (1 - lvl))},.${dead ? 0 : Math.floor((1 - lvl) * 8) + 2})`
              : "rgba(255,255,255,.55)";

          return (
            <div
              key={i}
              style={{
                display: dead ? "none" : "grid",
                gridTemplateColumns: "40px 1.6fr 0.7fr 1.2fr 0.7fr",
                padding: "9px 0",
                borderBottom: "1px solid rgba(255,255,255,.03)",
                background:
                  lvl > 0.5 ? `rgba(255,60,60,${lvl * 0.04})` : "transparent",
                transition: "background .1s",
                transform:
                  lvl > 0.7
                    ? `translateX(${(Math.random() - 0.5) * lvl * 6}px)`
                    : "none",
              }}
            >
              {row.map((cell, j) => (
                <div
                  key={j}
                  style={{
                    padding: "0 14px",
                    fontSize: 11,
                    color:
                      j === 2
                        ? lvl > 0.3
                          ? `rgba(255,80,80,.8)`
                          : "#00ffaa"
                        : color,
                    fontWeight: j === 0 ? "600" : "400",
                    transition: "color .15s",
                    overflow: "hidden",
                    whiteSpace: "nowrap",
                    textOverflow: "ellipsis",
                  }}
                >
                  {lvl > 0.1 ? corruptString(cell, lvl) : cell}
                </div>
              ))}
            </div>
          );
        })}

        {/* 404 Error row */}
        {errorRow && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "40px 1.6fr 0.7fr 1.2fr 0.7fr",
              padding: "9px 0",
              background: "rgba(255,50,50,.06)",
              animation: "rowSlide .4s cubic-bezier(.16,1,.3,1)",
            }}
          >
            {["—", "/this-page-doesnt-exist", "404", "NULL", "—"].map(
              (cell, j) => (
                <div
                  key={j}
                  style={{
                    padding: "0 14px",
                    fontSize: 11,
                    color:
                      j === 2
                        ? "#ff6464"
                        : j === 3
                          ? "rgba(255,100,100,.5)"
                          : "rgba(255,100,100,.4)",
                    fontFamily: F,
                  }}
                >
                  {cell}
                </div>
              ),
            )}
          </div>
        )}

        {/* Bottom status */}
        {phase === "dead" && (
          <div
            style={{
              padding: "10px 14px",
              borderTop: "1px solid rgba(255,60,60,.15)",
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: "rgba(255,40,40,.04)",
              animation: "fadeUp .4s ease",
            }}
          >
            <span
              style={{
                fontSize: 10,
                color: "rgba(255,100,100,.7)",
                fontFamily: F,
              }}
            >
              ERROR: relation 'routes' index corrupted — 0 rows returned
            </span>
            <span
              style={{
                marginLeft: "auto",
                fontSize: 10,
                color: "rgba(255,100,100,.4)",
                fontFamily: F,
              }}
            >
              exit code 404
            </span>
          </div>
        )}
        {phase === "idle" && queryCursor >= queryText.length && (
          <div
            style={{
              padding: "10px 14px",
              borderTop: "1px solid rgba(255,255,255,.04)",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span
              style={{
                fontSize: 10,
                color: "rgba(255,255,255,.18)",
                fontFamily: F,
              }}
            >
              5 rows displayed · scanning for match…
            </span>
            <span
              style={{
                marginLeft: "auto",
                width: 80,
                height: 3,
                background: "rgba(255,255,255,.06)",
                borderRadius: 2,
                overflow: "hidden",
                position: "relative",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  height: "100%",
                  width: "40%",
                  background: "#00ffaa",
                  borderRadius: 2,
                  animation: "scanBar 1.2s ease-in-out infinite",
                }}
              />
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   BIG 404 with mouse parallax
══════════════════════════════════════════ */
function Big404() {
  const rafRef = useRef(null);
  const tgt = useRef({ x: 0, y: 0 });
  const cur = useRef({ x: 0, y: 0 });
  const layersRef = useRef(null);

  useEffect(() => {
    const onMove = (e) => {
      tgt.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      tgt.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const tick = () => {
      cur.current.x += (tgt.current.x - cur.current.x) * 0.05;
      cur.current.y += (tgt.current.y - cur.current.y) * 0.05;
      const el = layersRef.current;
      if (el) {
        const x = cur.current.x,
          y = cur.current.y;
        const r = el.children[0],
          b = el.children[1],
          m = el.children[2];
        if (r) r.style.transform = `translate(${x * -22}px,${y * -14}px)`;
        if (b) b.style.transform = `translate(${x * 16}px,${y * 10}px)`;
        if (m) m.style.transform = `translate(${x * -5}px,${y * -3}px)`;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  const sz = "clamp(110px,16vw,200px)";
  const shared = {
    position: "absolute",
    inset: 0,
    fontSize: sz,
    fontFamily: S,
    fontWeight: 400,
    letterSpacing: "-.05em",
    lineHeight: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    userSelect: "none",
    pointerEvents: "none",
    willChange: "transform",
  };

  return (
    <div
      style={{
        position: "relative",
        height: "clamp(120px,18vw,210px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 8,
      }}
    >
      {/* Glow */}
      <div
        style={{
          position: "absolute",
          fontSize: sz,
          fontFamily: S,
          color: "#ff3366",
          opacity: 0.05,
          filter: "blur(48px)",
          letterSpacing: "-.05em",
          lineHeight: 1,
          userSelect: "none",
          pointerEvents: "none",
        }}
      >
        404
      </div>

      <div ref={layersRef} style={{ position: "absolute", inset: 0 }}>
        {/* Red chromatic */}
        <span
          style={{
            ...shared,
            color: "#ff3366",
            opacity: 0.22,
            mixBlendMode: "screen",
            animation: "glitchR 5s steps(1) infinite",
          }}
        >
          404
        </span>
        {/* Cyan chromatic */}
        <span
          style={{
            ...shared,
            color: "#00ccff",
            opacity: 0.22,
            mixBlendMode: "screen",
            animation: "glitchB 5s steps(1) infinite",
          }}
        >
          404
        </span>
        {/* Main */}
        <span
          style={{
            ...shared,
            position: "relative",
            background:
              "linear-gradient(160deg,#fff 0%,rgba(255,255,255,.5) 60%,rgba(255,255,255,.12) 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            animation: "glitchMain 5s steps(1) infinite",
          }}
        >
          404
        </span>
      </div>

      {/* Scanlines over number */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(0,0,0,.1) 3px,rgba(0,0,0,.1) 4px)",
          pointerEvents: "none",
          mixBlendMode: "overlay",
        }}
      />
    </div>
  );
}

/* ══════════════════════════════════════════
   QUICK LINKS
══════════════════════════════════════════ */
const LINKS = [
  {
    href: "/dashboard",
    label: "Dashboard",
    desc: "Back to your projects",
    accent: "#00ffaa",
  },
  { href: "/", label: "Home", desc: "CocoDB landing page", accent: "#00ccff" },
  {
    href: "/docs",
    label: "Docs",
    desc: "Read the documentation",
    accent: "#7c5cfc",
  },
];

function NavLink({ href, label, desc, accent, i }) {
  const [h, setH] = useState(false);
  return (
    <Link
      href={href}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "14px 18px",
        borderRadius: 12,
        textDecoration: "none",
        background: h ? "rgba(255,255,255,.04)" : "rgba(255,255,255,.015)",
        border: `1px solid ${h ? `${accent}28` : "rgba(255,255,255,.06)"}`,
        transition: "all .22s cubic-bezier(.16,1,.3,1)",
        transform: h ? "translateX(5px)" : "none",
        animation: `fadeUp .6s cubic-bezier(.16,1,.3,1) ${0.6 + i * 0.07}s both`,
      }}
    >
      <div
        style={{
          width: 34,
          height: 34,
          borderRadius: 9,
          background: `${accent}0d`,
          border: `1px solid ${accent}1a`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <span
          style={{
            fontSize: 13,
            color: accent,
            opacity: h ? 1 : 0.45,
            transition: "opacity .2s",
          }}
        >
          {label === "Dashboard" ? "⬡" : label === "Home" ? "◈" : "◎"}
        </span>
      </div>
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: h ? "#fff" : "rgba(255,255,255,.6)",
            fontFamily: F,
            marginBottom: 1,
            transition: "color .2s",
          }}
        >
          {label}
        </div>
        <div
          style={{
            fontSize: 10,
            color: "rgba(255,255,255,.18)",
            fontFamily: F,
          }}
        >
          {desc}
        </div>
      </div>
      <span
        style={{
          fontSize: 12,
          color: h ? accent : "rgba(255,255,255,.1)",
          transition: "all .2s",
          transform: h ? "translateX(2px)" : "none",
        }}
      >
        →
      </span>
    </Link>
  );
}

/* ══════════════════════════════════════════
   PAGE
══════════════════════════════════════════ */
export default function NotFound() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <style>{STYLES}</style>
      <div className="nf-root">
        <div className="nf-bg" aria-hidden />
        <div className="nf-grid" aria-hidden />

        {/* ── Nav ── */}
        <nav className="nf-nav">
          <Link
            href="/"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              textDecoration: "none",
            }}
          >
            <Logo size={24} />
            <span
              style={{
                fontSize: 13,
                fontWeight: 700,
                fontFamily: F,
                letterSpacing: 2.5,
                color: "#fff",
              }}
            >
              COCODB
            </span>
          </Link>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              padding: "4px 14px",
              borderRadius: 100,
              background: "rgba(255,60,60,.06)",
              border: "1px solid rgba(255,60,60,.14)",
            }}
          >
            <span className="nf-pulse-dot" />
            <span
              style={{
                fontSize: 9,
                color: "rgba(255,140,140,.65)",
                fontFamily: F,
                letterSpacing: 2.5,
                textTransform: "uppercase",
                fontWeight: 700,
              }}
            >
              Route Error 404
            </span>
          </div>
        </nav>

        {/* ── Body ── */}
        <main
          className="nf-body"
          style={{ opacity: mounted ? 1 : 0, transition: "opacity .5s ease" }}
        >
          {/* ── LEFT col ── */}
          <div className="nf-left">
            {/* 404 hero */}
            <div
              style={{
                animation: "fadeUp .7s cubic-bezier(.16,1,.3,1) .05s both",
              }}
            >
              <Big404 />
            </div>

            {/* Headline */}
            <div
              style={{
                animation: "fadeUp .7s cubic-bezier(.16,1,.3,1) .15s both",
                marginBottom: 20,
              }}
            >
              <h1
                style={{
                  fontSize: "clamp(20px,2.4vw,30px)",
                  fontFamily: S,
                  fontWeight: 400,
                  color: "#fff",
                  letterSpacing: "-.025em",
                  lineHeight: 1.3,
                  marginBottom: 10,
                }}
              >
                Query returned
                <br />
                <span
                  style={{
                    fontStyle: "italic",
                    color: "rgba(255,255,255,.28)",
                  }}
                >
                  zero rows.
                </span>
              </h1>
              <p
                style={{
                  fontSize: 12.5,
                  color: "rgba(255,255,255,.25)",
                  fontFamily: F,
                  lineHeight: 1.85,
                  maxWidth: 340,
                }}
              >
                CocoDB's router scanned every registered route and found no
                match for this path. The table below shows what happened.
              </p>
            </div>

            {/* Navigation links */}
            <div
              style={{
                animation: "fadeUp .7s cubic-bezier(.16,1,.3,1) .2s both",
              }}
            >
              <p
                style={{
                  fontSize: 9,
                  color: "rgba(255,255,255,.14)",
                  fontFamily: F,
                  textTransform: "uppercase",
                  letterSpacing: 3,
                  marginBottom: 10,
                }}
              >
                Navigate to
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                {LINKS.map((l, i) => (
                  <NavLink key={l.href} {...l} i={i} />
                ))}
              </div>
            </div>

            {/* Footer note */}
            <p
              style={{
                marginTop: 24,
                fontSize: 10,
                color: "rgba(255,255,255,.1)",
                fontFamily: F,
                animation: "fadeUp .6s .8s both",
              }}
            >
              Think this is a mistake?{" "}
              <Link
                href="/contact"
                style={{ color: "rgba(0,255,170,.32)", textDecoration: "none" }}
                onMouseEnter={(e) => (e.target.style.color = "#00ffaa")}
                onMouseLeave={(e) =>
                  (e.target.style.color = "rgba(0,255,170,.32)")
                }
              >
                Report it →
              </Link>
            </p>
          </div>

          {/* ── DIVIDER ── */}
          <div className="nf-vr" />

          {/* ── RIGHT col — the corrupted DB table ── */}
          <div
            className="nf-right"
            style={{
              animation: "fadeUp .7s cubic-bezier(.16,1,.3,1) .1s both",
            }}
          >
            <div style={{ marginBottom: 14 }}>
              <span
                style={{
                  fontSize: 9,
                  color: "rgba(255,255,255,.18)",
                  fontFamily: F,
                  textTransform: "uppercase",
                  letterSpacing: 3,
                }}
              >
                Live query trace
              </span>
            </div>
            <CorruptedTable />
          </div>
        </main>
      </div>
    </>
  );
}

/* ══════════════════════════════════════════
   STYLES
══════════════════════════════════════════ */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  html,body{background:#000}

  .nf-root {
    min-height: 100vh;
    background: #000;
    display: flex;
    flex-direction: column;
    position: relative;
    overflow: hidden;
  }

  /* ── Background blobs ── */
  .nf-bg {
    position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden;
  }
  .nf-bg::before {
    content:'';
    position: absolute;
    width: 900px; height: 900px;
    top: -400px; left: -200px;
    background: radial-gradient(ellipse, rgba(255,40,90,.055) 0%, transparent 58%);
    animation: blobA 24s ease-in-out infinite;
    will-change: transform; border-radius: 50%;
  }
  .nf-bg::after {
    content:'';
    position: absolute;
    width: 700px; height: 700px;
    bottom: -250px; right: -100px;
    background: radial-gradient(ellipse, rgba(0,140,255,.045) 0%, transparent 58%);
    animation: blobB 30s ease-in-out infinite;
    will-change: transform; border-radius: 50%;
  }

  .nf-grid {
    position: fixed; inset: 0; z-index: 0; pointer-events: none;
    background-image:
      linear-gradient(rgba(255,255,255,.012) 1px, transparent 1px),
      linear-gradient(90deg,rgba(255,255,255,.012) 1px, transparent 1px);
    background-size: 70px 70px;
    mask-image: radial-gradient(ellipse 95% 90% at 50% 50%, black 5%, transparent 100%);
    -webkit-mask-image: radial-gradient(ellipse 95% 90% at 50% 50%, black 5%, transparent 100%);
    opacity: .55;
  }

  /* ── Nav ── */
  .nf-nav {
    position: fixed; top: 0; left: 0; right: 0; z-index: 100;
    padding: 0 36px; height: 56px;
    display: flex; align-items: center; justify-content: space-between;
    border-bottom: 1px solid rgba(255,255,255,.04);
    background: rgba(0,0,0,.55);
    backdrop-filter: blur(20px);
  }

  /* ── Pulse dot ── */
  .nf-pulse-dot {
    width: 5px; height: 5px; border-radius: 50%;
    background: #ff6464;
    box-shadow: 0 0 6px #ff6464;
    animation: pulseDot 2s ease-in-out infinite;
  }

  /* ── Body layout ── */
  .nf-body {
    position: relative; z-index: 1;
    flex: 1;
    display: grid;
    grid-template-columns: 420px 1px 1fr;
    align-items: center;
    max-width: 1100px;
    width: 100%;
    margin: 56px auto 0;
    padding: 48px 40px;
    min-height: calc(100vh - 56px);
    gap: 0;
  }

  .nf-left {
    padding-right: 52px;
    display: flex;
    flex-direction: column;
  }

  .nf-vr {
    align-self: stretch;
    background: linear-gradient(to bottom, transparent, rgba(255,255,255,.06) 20%, rgba(255,255,255,.06) 80%, transparent);
  }

  .nf-right {
    padding-left: 52px;
    display: flex;
    flex-direction: column;
  }

  /* ── Keyframes ── */
  @keyframes fadeUp {
    from { opacity:0; transform:translateY(18px); }
    to   { opacity:1; transform:translateY(0); }
  }
  @keyframes rowSlide {
    from { opacity:0; transform:translateY(-6px); }
    to   { opacity:1; transform:translateY(0); }
  }
  @keyframes blink { 0%,50%{opacity:1} 51%,100%{opacity:0} }
  @keyframes spin  { to { transform: rotate(360deg); } }
  @keyframes pulseDot {
    0%,100% { opacity:1; box-shadow: 0 0 6px #ff6464; }
    50%     { opacity:.35; box-shadow: 0 0 14px #ff6464; }
  }
  @keyframes blobA {
    0%,100% { transform: translate(0,0) scale(1); }
    40%     { transform: translate(100px,70px) scale(1.12); }
    70%     { transform: translate(-50px,40px) scale(.91); }
  }
  @keyframes blobB {
    0%,100% { transform: translate(0,0) scale(1); }
    35%     { transform: translate(-80px,-60px) scale(1.09); }
    65%     { transform: translate(60px,-30px) scale(.93); }
  }
  @keyframes scanBar {
    0%   { left:-40%; }
    100% { left:140%; }
  }
  @keyframes glitchR {
    0%,87%,100% { transform:translate(0,0); opacity:.22; }
    88%         { transform:translate(-8px,1px) skewX(-3deg); opacity:.35; }
    89%         { transform:translate(4px,-1px); opacity:.18; }
    90%         { transform:translate(-4px,2px); opacity:.28; }
    91%         { transform:translate(0,0); opacity:.22; }
  }
  @keyframes glitchB {
    0%,87%,100% { transform:translate(0,0); opacity:.22; }
    88%         { transform:translate(9px,-1px) skewX(3deg); opacity:.32; }
    89%         { transform:translate(-3px,2px); opacity:.15; }
    90%         { transform:translate(5px,-2px); opacity:.25; }
    91%         { transform:translate(0,0); opacity:.22; }
  }
  @keyframes glitchMain {
    0%,87%,100% { filter:none; }
    88%         { filter:blur(.7px) brightness(1.4); }
    89%         { filter:none; }
    90%         { filter:blur(.3px); }
    91%         { filter:none; }
  }

  ::selection { background:#ff336622; color:#fff; }
  ::-webkit-scrollbar { width:4px; }
  ::-webkit-scrollbar-thumb { background:rgba(255,255,255,.08); border-radius:4px; }

  /* ── Mobile ── */
  @media (max-width: 800px) {
    .nf-body {
      grid-template-columns: 1fr !important;
      padding: 36px 20px 56px !important;
      align-items: flex-start;
      min-height: unset;
      gap: 40px;
    }
    .nf-vr   { display: none; }
    .nf-left { padding-right: 0 !important; }
    .nf-right{ padding-left: 0 !important; }
  }
`;
