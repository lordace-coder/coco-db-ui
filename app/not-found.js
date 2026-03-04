"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";

const F = "'IBM Plex Mono',monospace";
const S = "'Instrument Serif',Georgia,serif";

/* ═══════════════ SVG LOGO ═══════════════ */
function Logo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <defs>
        <linearGradient
          id="lg1"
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
          id="lg2"
          x1="0"
          y1="0"
          x2="32"
          y2="32"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#00ffaa" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#00ccff" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#lg2)" />
      <rect
        width="32"
        height="32"
        rx="9"
        stroke="url(#lg1)"
        strokeWidth="1"
        strokeOpacity="0.3"
      />
      <path
        d="M22 10.5C19.8 8.9 17 8 14 8C9.6 8 6 11.6 6 16C6 20.4 9.6 24 14 24C17 24 19.8 23.1 22 21.5"
        stroke="url(#lg1)"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
      <line
        x1="10"
        y1="13.5"
        x2="19"
        y2="13.5"
        stroke="url(#lg1)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.6"
      />
      <line
        x1="10"
        y1="16"
        x2="21"
        y2="16"
        stroke="url(#lg1)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <line
        x1="10"
        y1="18.5"
        x2="19"
        y2="18.5"
        stroke="url(#lg1)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.6"
      />
      <circle cx="25" cy="9" r="2.5" fill="#00ffaa" opacity="0.9" />
      <circle cx="25" cy="9" r="1.2" fill="#000" opacity="0.6" />
    </svg>
  );
}

/* ═══════════════ GLITCH 404 ═══════════════ */
function Glitch404() {
  return (
    <div
      style={{ position: "relative", display: "inline-block", lineHeight: 1 }}
    >
      {/* Shadow layers for glitch */}
      <span
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          fontSize: "clamp(100px,18vw,200px)",
          fontFamily: S,
          fontWeight: 400,
          color: "#00ffaa",
          opacity: 0.06,
          transform: "translate(-3px, 2px)",
          userSelect: "none",
          pointerEvents: "none",
          filter: "blur(0px)",
          animation: "glitchR 4s steps(1) infinite",
        }}
      >
        404
      </span>
      <span
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          fontSize: "clamp(100px,18vw,200px)",
          fontFamily: S,
          fontWeight: 400,
          color: "#00ccff",
          opacity: 0.06,
          transform: "translate(3px, -2px)",
          userSelect: "none",
          pointerEvents: "none",
          animation: "glitchB 4s steps(1) infinite",
        }}
      >
        404
      </span>
      {/* Main number */}
      <span
        style={{
          fontSize: "clamp(100px,18vw,200px)",
          fontFamily: S,
          fontWeight: 400,
          background:
            "linear-gradient(135deg,rgba(255,255,255,.9),rgba(255,255,255,.2))",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          letterSpacing: "-.04em",
          display: "block",
          animation: "glitchMain 4s steps(1) infinite",
        }}
      >
        404
      </span>
    </div>
  );
}

/* ═══════════════ TERMINAL ERROR ═══════════════ */
function TerminalError() {
  const lines = [
    { t: "❯ GET /this-page-doesnt-exist", c: "#fff", d: 0 },
    {
      t: "  ✗ Error 404: Resource not found",
      c: "rgba(255,100,100,.8)",
      d: 700,
    },
    {
      t: "  ✗ No matching route in cocodb router",
      c: "rgba(255,100,100,.6)",
      d: 1200,
    },
    { t: "", c: "", d: 1600 },
    { t: "  Suggested fix:", c: "rgba(255,255,255,.3)", d: 1900 },
    { t: "  → Navigate back to /dashboard", c: "#00ffaa", d: 2300 },
  ];
  const [n, setN] = useState(0);
  const ref = useRef(null);
  const [vis, setVis] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => e.isIntersecting && setVis(true),
      { threshold: 0.2 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!vis) return;
    const ts = lines.map((l, i) => setTimeout(() => setN(i + 1), l.d));
    return () => ts.forEach(clearTimeout);
  }, [vis]);

  return (
    <div
      ref={ref}
      style={{
        position: "relative",
        maxWidth: 480,
        width: "100%",
        margin: "0 auto",
      }}
    >
      {/* Spinning border */}
      <div
        style={{
          position: "absolute",
          inset: -1,
          borderRadius: 17,
          overflow: "hidden",
          opacity: 0.4,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-50%",
            left: "-50%",
            width: "200%",
            height: "200%",
            background:
              "conic-gradient(from 0deg,#00ffaa,#00ccff,#7c5cfc,#ff6b9d,#00ffaa)",
            animation: "spin 8s linear infinite",
            willChange: "transform",
          }}
        />
      </div>
      <div
        style={{
          position: "relative",
          background: "rgba(4,4,12,.95)",
          borderRadius: 16,
          overflow: "hidden",
          backdropFilter: "blur(20px)",
        }}
      >
        {/* Title bar */}
        <div
          style={{
            padding: "10px 14px",
            borderBottom: "1px solid rgba(255,255,255,.05)",
            display: "flex",
            alignItems: "center",
            gap: 6,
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
                opacity: 0.7,
              }}
            />
          ))}
          <span
            style={{
              flex: 1,
              textAlign: "center",
              fontSize: 10,
              color: "rgba(255,255,255,.15)",
              fontFamily: F,
            }}
          >
            cocodb-router · stderr
          </span>
        </div>
        {/* Lines */}
        <div style={{ padding: "16px 18px", minHeight: 160 }}>
          {lines.slice(0, n).map((l, i) => (
            <div
              key={i}
              style={{
                fontFamily: F,
                fontSize: 12,
                color: l.c || "transparent",
                lineHeight: 1.85,
                minHeight: l.t ? 20 : 10,
                animation: "termIn .25s ease",
              }}
            >
              {l.t || "\u00A0"}
            </div>
          ))}
          {n < lines.length && (
            <span
              style={{
                display: "inline-block",
                width: 6,
                height: 13,
                background: "#ff6464",
                animation: "blink 1s step-end infinite",
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════ QUICK LINKS ═══════════════ */
const LINKS = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: "⬡",
    desc: "Back to your projects",
  },
  { href: "/", label: "Home", icon: "◈", desc: "CocoDB landing page" },
  { href: "/docs", label: "Docs", icon: "◎", desc: "Read the docs" },
];

function QuickLink({ href, label, icon, desc }) {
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
        borderRadius: 14,
        textDecoration: "none",
        background: h ? "rgba(255,255,255,.04)" : "rgba(255,255,255,.02)",
        border: `1px solid ${h ? "rgba(255,255,255,.1)" : "rgba(255,255,255,.05)"}`,
        backdropFilter: "blur(12px)",
        transition: "all .25s ease",
        transform: h ? "translateX(4px)" : "translateX(0)",
      }}
    >
      <span
        style={{
          fontSize: 18,
          opacity: h ? 1 : 0.4,
          color: "#00ffaa",
          transition: "opacity .25s",
          lineHeight: 1,
        }}
      >
        {icon}
      </span>
      <div>
        <div
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: h ? "#fff" : "rgba(255,255,255,.6)",
            fontFamily: F,
            marginBottom: 2,
            transition: "color .25s",
          }}
        >
          {label}
        </div>
        <div
          style={{ fontSize: 10, color: "rgba(255,255,255,.2)", fontFamily: F }}
        >
          {desc}
        </div>
      </div>
      <span
        style={{
          marginLeft: "auto",
          fontSize: 14,
          color: h ? "#00ffaa" : "rgba(255,255,255,.1)",
          transition: "all .25s",
          transform: h ? "translateX(2px)" : "none",
        }}
      >
        →
      </span>
    </Link>
  );
}

/* ═══════════════ MAIN PAGE ═══════════════ */
export default function NotFoundPage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <style>{STYLES}</style>
      <div className="nf-root">
        {/* CSS blobs bg */}
        <div className="bg-blobs" aria-hidden />
        <div className="grid-overlay" aria-hidden />

        {/* Nav */}
        <nav
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            zIndex: 100,
            padding: "0 32px",
            height: 56,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid rgba(255,255,255,.04)",
            backdropFilter: "blur(20px)",
            background: "rgba(0,0,0,.4)",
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
          <Link
            href="/dashboard"
            style={{
              fontSize: 10,
              color: "rgba(255,255,255,.3)",
              fontFamily: F,
              textDecoration: "none",
              textTransform: "uppercase",
              letterSpacing: 2,
              transition: "color .2s",
            }}
            onMouseEnter={(e) => (e.target.style.color = "#fff")}
            onMouseLeave={(e) =>
              (e.target.style.color = "rgba(255,255,255,.3)")
            }
          >
            Dashboard →
          </Link>
        </nav>

        {/* Main content */}
        <main
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            padding: "100px 24px 60px",
            opacity: mounted ? 1 : 0,
            transform: mounted ? "none" : "translateY(20px)",
            transition: "all .8s cubic-bezier(.16,1,.3,1)",
            width: "100%",
            maxWidth: 700,
            margin: "0 auto",
          }}
        >
          {/* Status badge */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "5px 14px",
              borderRadius: 100,
              border: "1px solid rgba(255,100,100,.18)",
              background: "rgba(255,100,100,.05)",
              marginBottom: 28,
              animation: "fadeUp .7s cubic-bezier(.16,1,.3,1) .1s both",
            }}
          >
            <span
              style={{
                width: 5,
                height: 5,
                borderRadius: "50%",
                background: "#ff6464",
                boxShadow: "0 0 8px #ff6464",
                animation: "pulse 2s ease-in-out infinite",
              }}
            />
            <span
              style={{
                fontSize: 10,
                letterSpacing: 2,
                color: "rgba(255,150,150,.6)",
                fontFamily: F,
                fontWeight: 600,
                textTransform: "uppercase",
              }}
            >
              404 · Not Found
            </span>
          </div>

          {/* Big 404 */}
          <div
            style={{
              marginBottom: 4,
              animation: "fadeUp .7s cubic-bezier(.16,1,.3,1) .15s both",
            }}
          >
            <Glitch404 />
          </div>

          {/* Headline */}
          <h1
            style={{
              fontSize: "clamp(20px,3.5vw,32px)",
              fontFamily: S,
              fontWeight: 400,
              color: "#fff",
              letterSpacing: "-.02em",
              lineHeight: 1.3,
              marginBottom: 12,
              animation: "fadeUp .7s cubic-bezier(.16,1,.3,1) .2s both",
            }}
          >
            This page got lost in the void
          </h1>
          <p
            style={{
              fontSize: 13,
              color: "rgba(255,255,255,.28)",
              fontFamily: F,
              lineHeight: 1.8,
              maxWidth: 380,
              margin: "0 auto 40px",
              animation: "fadeUp .7s cubic-bezier(.16,1,.3,1) .25s both",
            }}
          >
            The route you're looking for doesn't exist, was moved, or you
            followed a broken link.
          </p>

          {/* Terminal */}
          <div
            style={{
              width: "100%",
              marginBottom: 40,
              animation: "fadeUp .7s cubic-bezier(.16,1,.3,1) .35s both",
            }}
          >
            <TerminalError />
          </div>

          {/* Quick links */}
          <div
            style={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: 8,
              animation: "fadeUp .7s cubic-bezier(.16,1,.3,1) .45s both",
            }}
          >
            <p
              style={{
                fontSize: 9,
                color: "rgba(255,255,255,.15)",
                fontFamily: F,
                textTransform: "uppercase",
                letterSpacing: 3,
                marginBottom: 4,
              }}
            >
              Where to go
            </p>
            {LINKS.map((l) => (
              <QuickLink key={l.href} {...l} />
            ))}
          </div>

          {/* Bottom ambient line */}
          <div
            style={{
              marginTop: 48,
              width: "100%",
              height: 1,
              background:
                "linear-gradient(90deg,transparent,rgba(0,255,170,.1),transparent)",
              animation: "fadeUp .7s cubic-bezier(.16,1,.3,1) .55s both",
            }}
          />
          <p
            style={{
              marginTop: 16,
              fontSize: 10,
              color: "rgba(255,255,255,.1)",
              fontFamily: F,
              letterSpacing: 1,
              animation: "fadeUp .7s cubic-bezier(.16,1,.3,1) .6s both",
            }}
          >
            If you think this is a mistake,{" "}
            <Link
              href="/contact"
              style={{ color: "rgba(0,255,170,.4)", textDecoration: "none" }}
            >
              let us know
            </Link>
            .
          </p>
        </main>
      </div>
    </>
  );
}

/* ══════════════════════════════════════
   STYLES
══════════════════════════════════════ */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { background: #000; }

  .nf-root {
    min-height: 100vh;
    background: #000;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
  }

  /* ── CSS blob bg ── */
  .bg-blobs {
    position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden;
  }
  .bg-blobs::before {
    content: '';
    position: absolute;
    width: 700px; height: 700px;
    top: -200px; right: -100px;
    background: radial-gradient(ellipse, rgba(255,80,80,.05) 0%, transparent 65%);
    animation: blobDrift1 20s ease-in-out infinite;
    will-change: transform; border-radius: 50%;
  }
  .bg-blobs::after {
    content: '';
    position: absolute;
    width: 600px; height: 600px;
    bottom: -150px; left: -80px;
    background: radial-gradient(ellipse, rgba(0,204,255,.05) 0%, transparent 65%);
    animation: blobDrift2 25s ease-in-out infinite;
    will-change: transform; border-radius: 50%;
  }

  .grid-overlay {
    position: fixed; inset: 0; z-index: 0; pointer-events: none;
    background-image:
      linear-gradient(rgba(255,255,255,.014) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,.014) 1px, transparent 1px);
    background-size: 70px 70px;
    mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 20%, transparent 100%);
    -webkit-mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 20%, transparent 100%);
    opacity: .5;
  }

  /* ── Animations ── */
  @keyframes fadeUp  { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
  @keyframes termIn  { from { opacity:0; transform:translateY(5px);  } to { opacity:1; transform:translateY(0); } }
  @keyframes blink   { 0%,50%{opacity:1} 51%,100%{opacity:0} }
  @keyframes spin    { to { transform:rotate(360deg); } }
  @keyframes pulse   { 0%,100%{opacity:1;box-shadow:0 0 8px #ff6464} 50%{opacity:.5;box-shadow:0 0 16px #ff6464} }

  @keyframes blobDrift1 {
    0%,100% { transform: translate(0,0) scale(1); }
    40%      { transform: translate(-60px,50px) scale(1.1); }
    70%      { transform: translate(40px,20px) scale(.92); }
  }
  @keyframes blobDrift2 {
    0%,100% { transform: translate(0,0) scale(1); }
    35%      { transform: translate(50px,-40px) scale(1.08); }
    65%      { transform: translate(-30px,50px) scale(.95); }
  }

  /* ── Glitch ── */
  @keyframes glitchR {
    0%,90%,100% { transform: translate(-3px,2px); opacity:.06; }
    92%          { transform: translate(-6px,2px) skewX(-2deg); opacity:.12; }
    94%          { transform: translate(3px,-1px); opacity:.04; }
    96%          { transform: translate(-3px,2px); opacity:.08; }
  }
  @keyframes glitchB {
    0%,90%,100% { transform: translate(3px,-2px); opacity:.06; }
    93%          { transform: translate(7px,-2px) skewX(2deg); opacity:.1; }
    95%          { transform: translate(-2px,2px); opacity:.04; }
    97%          { transform: translate(3px,-2px); opacity:.07; }
  }
  @keyframes glitchMain {
    0%,90%,100% { filter: none; }
    91%          { filter: blur(.5px); }
    93%          { filter: none; }
  }

  ::selection { background: #00ffaa30; color: #fff; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-thumb { background: rgba(255,255,255,.08); border-radius: 4px; }

  @media (max-width: 480px) {
    .nf-root main { padding-top: 80px !important; }
  }
`;
