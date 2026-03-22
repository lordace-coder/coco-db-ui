"use client";
import { useState, useEffect, useRef } from "react";

const LIME = "#C8FF00";
const TEAL = "#00FFD1";
const F = "'IBM Plex Mono',monospace";
const S = "'Instrument Serif',Georgia,serif";

/* ─── CURSOR ─────────────────────────────────────────────────── */
function Cursor() {
  const outer = useRef(null),
    inner = useRef(null);
  const s = useRef({
    x: -200,
    y: -200,
    ox: -200,
    oy: -200,
    hover: false,
    label: "",
  });
  useEffect(() => {
    const c = s.current;
    const move = (e) => {
      c.x = e.clientX;
      c.y = e.clientY;
    };
    const over = (e) => {
      const t = e.target.closest("[data-tip]");
      c.hover = !!t;
      c.label = t?.dataset.tip || "";
    };
    let raf;
    const tick = () => {
      c.ox += (c.x - c.ox) * 0.1;
      c.oy += (c.y - c.oy) * 0.1;
      if (inner.current)
        inner.current.style.transform = `translate(${c.x}px,${c.y}px) translate(-50%,-50%)`;
      if (outer.current) {
        outer.current.style.transform = `translate(${c.ox}px,${c.oy}px) translate(-50%,-50%)`;
        outer.current.style.width = c.hover ? "60px" : "34px";
        outer.current.style.height = c.hover ? "60px" : "34px";
        outer.current.style.background = c.hover ? LIME : "transparent";
        outer.current.style.mixBlendMode = c.hover ? "difference" : "normal";
        outer.current.style.borderColor = c.hover
          ? LIME
          : "rgba(255,255,255,.3)";
        const lbl = outer.current.querySelector("span");
        if (lbl) {
          lbl.textContent = c.label;
          lbl.style.opacity = c.hover ? "1" : "0";
        }
      }
      raf = requestAnimationFrame(tick);
    };
    addEventListener("mousemove", move, { passive: true });
    addEventListener("mouseover", over, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("mousemove", move);
      removeEventListener("mouseover", over);
    };
  }, []);
  return (
    <>
      <div
        ref={inner}
        style={{
          position: "fixed",
          zIndex: 99999,
          pointerEvents: "none",
          width: 6,
          height: 6,
          background: "#fff",
          borderRadius: "50%",
          willChange: "transform",
          mixBlendMode: "difference",
        }}
      />
      <div
        ref={outer}
        style={{
          position: "fixed",
          zIndex: 99998,
          pointerEvents: "none",
          width: 34,
          height: 34,
          border: "1.5px solid rgba(255,255,255,.3)",
          borderRadius: "50%",
          willChange: "transform",
          transition:
            "width .35s cubic-bezier(.16,1,.3,1),height .35s,background .3s,border-color .3s",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span
          style={{
            fontSize: 7,
            color: "#000",
            fontFamily: F,
            fontWeight: 700,
            letterSpacing: 1,
            textTransform: "uppercase",
            transition: "opacity .2s",
            opacity: 0,
          }}
        />
      </div>
    </>
  );
}

/* ─── REVEAL ─────────────────────────────────────────────────── */
function useInView(t = 0.08) {
  const ref = useRef(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setV(true);
          obs.disconnect();
        }
      },
      { threshold: t },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, v];
}
function Reveal({ children, delay = 0, y = 28 }) {
  const [ref, v] = useInView();
  return (
    <div
      ref={ref}
      style={{
        opacity: v ? 1 : 0,
        transform: v ? "none" : `translateY(${y}px)`,
        transition: `opacity .85s ease ${delay}s,transform .85s cubic-bezier(.16,1,.3,1) ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

/* ─── MAGNETIC BUTTON ─────────────────────────────────────────── */
function MagBtn({ children, style: s = {}, onClick, ...p }) {
  const ref = useRef(null);
  const [o, setO] = useState({ x: 0, y: 0 });
  return (
    <button
      ref={ref}
      onMouseMove={(e) => {
        const r = ref.current.getBoundingClientRect();
        setO({
          x: (e.clientX - r.left - r.width / 2) * 0.2,
          y: (e.clientY - r.top - r.height / 2) * 0.2,
        });
      }}
      onMouseLeave={() => setO({ x: 0, y: 0 })}
      onClick={onClick}
      style={{
        transform: `translate(${o.x}px,${o.y}px)`,
        transition: o.x
          ? "transform .12s"
          : "transform .6s cubic-bezier(.16,1,.3,1)",
        cursor: "none",
        ...s,
      }}
      {...p}
    >
      {children}
    </button>
  );
}

/* ─── COUNTER ────────────────────────────────────────────────── */
function Counter({ to, suffix = "", prefix = "" }) {
  const [ref, v] = useInView(0.5);
  const [n, setN] = useState(0);
  const [f, setF] = useState(false);
  useEffect(() => {
    if (v && !f) setF(true);
  }, [v]);
  useEffect(() => {
    if (!f) return;
    let cur = 0;
    const step = to / 50;
    const t = setInterval(() => {
      cur += step;
      if (cur >= to) {
        setN(to);
        clearInterval(t);
      } else setN(Math.floor(cur));
    }, 22);
    return () => clearInterval(t);
  }, [f, to]);
  return (
    <span ref={ref}>
      {prefix}
      {n}
      {suffix}
    </span>
  );
}

/* ─── TICKER ─────────────────────────────────────────────────── */
function Ticker({ items }) {
  return (
    <div style={{ overflow: "hidden", display: "flex" }}>
      <div
        style={{
          display: "flex",
          whiteSpace: "nowrap",
          animation: "tick 32s linear infinite",
        }}
      >
        {[0, 1, 2].map((r) => (
          <div key={r} style={{ display: "flex", alignItems: "center" }}>
            {items.map((item, i) => (
              <span
                key={i}
                style={{
                  padding: "0 24px",
                  fontSize: 11,
                  letterSpacing: 3,
                  textTransform: "uppercase",
                  fontFamily: F,
                  color: "rgba(255,255,255,.1)",
                  fontWeight: 600,
                }}
              >
                {item}{" "}
                <span style={{ color: `${LIME}30`, margin: "0 10px" }}>◆</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── TERMINAL ───────────────────────────────────────────────── */
function Terminal() {
  const lines = [
    { t: "❯ cocodb deploy --name my-saas-prod", c: "#fff", d: 0 },
    { t: "", c: "", d: 500 },
    {
      t: "  ▶  Provisioning Postgres 16...",
      c: "rgba(255,255,255,.35)",
      d: 700,
    },
    { t: `  ✓  Instance created              [0.6s]`, c: LIME, d: 1300 },
    { t: `  ✓  Connection pooling enabled    [0.1s]`, c: LIME, d: 1600 },
    { t: `  ✓  Scale-to-zero configured      [0.0s]`, c: LIME, d: 1850 },
    { t: `  ✓  Automated backups active      [0.0s]`, c: LIME, d: 2100 },
    { t: "", c: "", d: 2300 },
    {
      t: `  DATABASE_URL=postgresql://admin:****@`,
      c: "rgba(255,255,255,.3)",
      d: 2500,
    },
    { t: `  my-saas-prod.cocodb.io:5432/main`, c: TEAL, d: 2600 },
    { t: "", c: "", d: 2800 },
    { t: `  Deploy time: 1.8s  ·  Idle cost: $0.00`, c: `${LIME}CC`, d: 3000 },
    {
      t: `  Dashboard → app.cocodb.io/my-saas-prod`,
      c: "rgba(167,139,250,.8)",
      d: 3200,
    },
  ];
  const [n, setN] = useState(0);
  const [vis, setVis] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVis(true);
          obs.disconnect();
        }
      },
      { threshold: 0.25 },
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
    <div ref={ref} style={{ position: "relative" }}>
      <div
        style={{
          position: "absolute",
          inset: -1.5,
          borderRadius: 17,
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-60%",
            left: "-60%",
            width: "220%",
            height: "220%",
            background: `conic-gradient(from 0deg,${LIME},${TEAL},#A78BFA,${LIME})`,
            animation: "spin 8s linear infinite",
            opacity: 0.4,
          }}
        />
      </div>
      <div
        style={{
          position: "relative",
          background: "#030303",
          borderRadius: 16,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "12px 18px",
            borderBottom: "1px solid rgba(255,255,255,.05)",
            display: "flex",
            alignItems: "center",
            gap: 7,
          }}
        >
          {["#ff5f57", "#ffbd2e", "#28c840"].map((c) => (
            <div
              key={c}
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: c,
                opacity: 0.75,
              }}
            />
          ))}
          <span
            style={{
              flex: 1,
              textAlign: "center",
              fontSize: 9,
              color: "rgba(255,255,255,.18)",
              letterSpacing: 2,
            }}
          >
            COCODB CLI — bash
          </span>
        </div>
        <div style={{ padding: "22px 24px", minHeight: 280, fontFamily: F }}>
          {lines.slice(0, n).map((l, i) => (
            <div
              key={i}
              style={{
                fontSize: "clamp(10px,1.1vw,12px)",
                color: l.c,
                lineHeight: 1.9,
                minHeight: l.t ? 22 : 8,
                animation: "fadeUp .2s ease both",
                whiteSpace: "pre",
              }}
            >
              {l.t}
            </div>
          ))}
          {n < lines.length && (
            <span
              style={{
                display: "inline-block",
                width: 7,
                height: 15,
                background: LIME,
                animation: "blink 1s step-end infinite",
                verticalAlign: "middle",
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── DASHBOARD MOCKUP ───────────────────────────────────────── */
function DashMockup() {
  const [v, setV] = useState(false);
  useEffect(() => {
    setTimeout(() => setV(true), 700);
  }, []);
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        opacity: v ? 1 : 0,
        transform: v ? "none" : "translateY(24px)",
        transition: "all 1s cubic-bezier(.16,1,.3,1) .3s",
      }}
    >
      {/* glow */}
      <div
        style={{
          position: "absolute",
          inset: -40,
          background: `radial-gradient(ellipse 80% 60% at 50% 50%,${LIME}09 0%,transparent 65%)`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          background: "#0d0d0d",
          border: "1px solid rgba(255,255,255,.08)",
          borderRadius: 16,
          overflow: "hidden",
          boxShadow: "0 32px 80px rgba(0,0,0,.6)",
        }}
      >
        {/* title bar */}
        <div
          style={{
            padding: "11px 16px",
            borderBottom: "1px solid rgba(255,255,255,.05)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", gap: 6 }}>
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
          </div>
          <span
            style={{
              fontSize: 9,
              color: "rgba(255,255,255,.2)",
              letterSpacing: 1.5,
              fontFamily: F,
            }}
          >
            cocodb · dashboard
          </span>
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: 2,
              background: `${LIME}30`,
            }}
          />
        </div>
        {/* content */}
        <div style={{ padding: "16px 18px 20px" }}>
          {/* project row */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#fff",
                  fontFamily: F,
                  marginBottom: 2,
                }}
              >
                my-saas-prod
              </div>
              <div
                style={{
                  fontSize: 9,
                  color: "rgba(255,255,255,.25)",
                  fontFamily: F,
                  letterSpacing: 0.8,
                }}
              >
                postgresql:// · us-east-1 · Postgres 16
              </div>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                background: `${LIME}12`,
                border: `1px solid ${LIME}30`,
                borderRadius: 100,
                padding: "4px 12px",
              }}
            >
              <div
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: "50%",
                  background: LIME,
                  boxShadow: `0 0 6px ${LIME}`,
                }}
              />
              <span
                style={{
                  fontSize: 9,
                  color: LIME,
                  fontWeight: 700,
                  letterSpacing: 0.8,
                  fontFamily: F,
                }}
              >
                HEALTHY
              </span>
            </div>
          </div>
          {/* stat grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4,1fr)",
              gap: 8,
              marginBottom: 14,
            }}
          >
            {[
              { l: "Queries/s", v: "2,847", c: LIME },
              { l: "Latency", v: "1.2ms", c: TEAL },
              { l: "Storage", v: "4.2 GB", c: "#A78BFA" },
              { l: "Cost/day", v: "$0.04", c: "#F97316" },
            ].map((s, i) => (
              <div
                key={i}
                style={{
                  background: "rgba(255,255,255,.025)",
                  borderRadius: 8,
                  padding: "9px 10px",
                  border: "1px solid rgba(255,255,255,.04)",
                }}
              >
                <div
                  style={{
                    fontSize: 8,
                    color: "rgba(255,255,255,.25)",
                    textTransform: "uppercase",
                    letterSpacing: 1,
                    marginBottom: 4,
                    fontFamily: F,
                  }}
                >
                  {s.l}
                </div>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: s.c,
                    fontFamily: F,
                  }}
                >
                  {s.v}
                </div>
              </div>
            ))}
          </div>
          {/* sparkline */}
          <div
            style={{
              height: 48,
              background: "rgba(255,255,255,.015)",
              borderRadius: 8,
              overflow: "hidden",
              border: "1px solid rgba(255,255,255,.04)",
            }}
          >
            <svg
              width="100%"
              height="48"
              viewBox="0 0 460 48"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={LIME} stopOpacity=".2" />
                  <stop offset="100%" stopColor={LIME} stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,38 C55,35 90,26 140,20 C185,14 215,30 260,18 C305,6 340,14 390,6 C420,2 445,2 460,1 L460,48 L0,48Z"
                fill="url(#sg)"
              />
              <path
                d="M0,38 C55,35 90,26 140,20 C185,14 215,30 260,18 C305,6 340,14 390,6 C420,2 445,2 460,1"
                fill="none"
                stroke={LIME}
                strokeWidth="1.5"
              />
            </svg>
          </div>
          {/* branches row */}
          <div style={{ marginTop: 12, display: "flex", gap: 6 }}>
            {[
              { name: "main", color: LIME },
              { name: "feat/auth", color: TEAL },
              { name: "staging", color: "#A78BFA" },
            ].map((b) => (
              <div
                key={b.name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  background: "rgba(255,255,255,.02)",
                  border: `1px solid ${b.color}25`,
                  borderRadius: 6,
                  padding: "4px 10px",
                }}
              >
                <div
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: "50%",
                    background: b.color,
                    opacity: 0.8,
                  }}
                />
                <span
                  style={{
                    fontSize: 9,
                    color: "rgba(255,255,255,.4)",
                    fontFamily: F,
                  }}
                >
                  {b.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* floating deploy pill */}
      <div
        style={{
          position: "absolute",
          bottom: -16,
          right: -12,
          background: "#111",
          border: "1px solid rgba(255,255,255,.08)",
          borderRadius: 12,
          padding: "10px 14px",
          display: "flex",
          alignItems: "center",
          gap: 10,
          boxShadow: "0 12px 40px rgba(0,0,0,.5)",
          animation: v ? "float 6s ease-in-out 1.5s infinite" : "none",
        }}
      >
        <span style={{ fontSize: 15 }}>🚀</span>
        <div>
          <div
            style={{
              fontSize: 10,
              fontWeight: 600,
              color: "#fff",
              fontFamily: F,
            }}
          >
            Deployed
          </div>
          <div
            style={{
              fontSize: 9,
              color: LIME,
              fontFamily: F,
              letterSpacing: 0.5,
            }}
          >
            1.8s · branch/main
          </div>
        </div>
      </div>
      {/* floating savings pill */}
      <div
        style={{
          position: "absolute",
          top: -14,
          left: -16,
          background: "#111",
          border: "1px solid rgba(255,255,255,.08)",
          borderRadius: 12,
          padding: "10px 14px",
          boxShadow: "0 12px 40px rgba(0,0,0,.5)",
          animation: v ? "float 7s ease-in-out 2s infinite" : "none",
        }}
      >
        <div
          style={{
            fontSize: 9,
            color: "rgba(255,255,255,.25)",
            fontFamily: F,
            marginBottom: 2,
            letterSpacing: 1,
          }}
        >
          vs AWS RDS
        </div>
        <div
          style={{ fontFamily: S, fontSize: 20, color: LIME, lineHeight: 1 }}
        >
          $133 saved
        </div>
      </div>
    </div>
  );
}

/* ─── TESTIMONIAL CARD ───────────────────────────────────────── */
function Testi({ quote, name, role, company, avatar }) {
  const [h, setH] = useState(false);
  return (
    <div
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        background: h ? "rgba(200,255,0,.025)" : "rgba(255,255,255,.02)",
        border: `1px solid ${h ? "rgba(200,255,0,.12)" : "rgba(255,255,255,.055)"}`,
        borderRadius: 14,
        padding: "clamp(20px,2.5vw,28px)",
        transition: "all .3s",
        cursor: "none",
      }}
    >
      {/* quote mark */}
      <div
        style={{
          fontFamily: S,
          fontSize: 48,
          color: `${LIME}25`,
          lineHeight: 0.8,
          marginBottom: 12,
          userSelect: "none",
        }}
      >
        "
      </div>
      <p
        style={{
          fontSize: 13,
          color: "rgba(255,255,255,.5)",
          lineHeight: 1.8,
          fontFamily: F,
          marginBottom: 20,
          fontStyle: "italic",
        }}
      >
        "{quote}"
      </p>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: `linear-gradient(135deg,${LIME}40,${TEAL}40)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 13,
            fontWeight: 700,
            color: "#080808",
            fontFamily: F,
            flexShrink: 0,
          }}
        >
          {avatar}
        </div>
        <div>
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "#fff",
              fontFamily: F,
              letterSpacing: 0.3,
            }}
          >
            {name}
          </div>
          <div
            style={{
              fontSize: 10,
              color: "rgba(255,255,255,.25)",
              fontFamily: F,
            }}
          >
            {role} · {company}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── COMPARISON TABLE ───────────────────────────────────────── */
function CompTable() {
  const rows = [
    {
      feature: "Scale to zero",
      coco: true,
      neon: true,
      supa: "partial",
      aws: false,
    },
    {
      feature: "Vanilla Postgres",
      coco: true,
      neon: true,
      supa: true,
      aws: true,
    },
    {
      feature: "Free tier",
      coco: "5 GB",
      neon: "0.5 GB",
      supa: "500 MB",
      aws: false,
    },
    {
      feature: "Instant branching",
      coco: true,
      neon: true,
      supa: "partial",
      aws: false,
    },
    {
      feature: "Avg deploy time",
      coco: "1.8s",
      neon: "~3s",
      supa: "~5s",
      aws: "8+ min",
    },
    {
      feature: "Pay for idle",
      coco: false,
      neon: false,
      supa: false,
      aws: true,
    },
    {
      feature: "Cold start",
      coco: "<500ms",
      neon: "~150ms",
      supa: "N/A",
      aws: "N/A",
    },
    {
      feature: "No vendor lock-in",
      coco: true,
      neon: true,
      supa: "partial",
      aws: false,
    },
  ];
  const cols = [
    { key: "coco", label: "CocoDB", highlight: true },
    { key: "neon", label: "Neon" },
    { key: "supa", label: "Supabase" },
    { key: "aws", label: "AWS RDS" },
  ];
  const cell = (v, highlight) => {
    if (v === true)
      return (
        <span
          style={{
            color: highlight ? LIME : "rgba(0,255,209,.7)",
            fontSize: 14,
          }}
        >
          ✓
        </span>
      );
    if (v === false)
      return (
        <span style={{ color: "rgba(255,80,80,.5)", fontSize: 12 }}>✗</span>
      );
    if (v === "partial")
      return (
        <span
          style={{ color: "rgba(255,180,60,.6)", fontSize: 11, fontFamily: F }}
        >
          partial
        </span>
      );
    return (
      <span
        style={{
          color: highlight ? LIME : "rgba(255,255,255,.45)",
          fontFamily: F,
          fontSize: 11,
        }}
      >
        {v}
      </span>
    );
  };
  return (
    <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
      <table
        style={{ width: "100%", borderCollapse: "collapse", minWidth: 520 }}
      >
        <thead>
          <tr>
            <th
              style={{
                padding: "12px 16px",
                textAlign: "left",
                fontSize: 9,
                letterSpacing: 2,
                color: "rgba(255,255,255,.2)",
                textTransform: "uppercase",
                fontFamily: F,
                fontWeight: 600,
                borderBottom: "1px solid rgba(255,255,255,.06)",
              }}
            >
              Feature
            </th>
            {cols.map((c) => (
              <th
                key={c.key}
                style={{
                  padding: "12px 16px",
                  textAlign: "center",
                  fontSize: 10,
                  letterSpacing: 1.5,
                  color: c.highlight ? LIME : "rgba(255,255,255,.25)",
                  textTransform: "uppercase",
                  fontFamily: F,
                  fontWeight: 700,
                  borderBottom: `1px solid ${c.highlight ? "rgba(200,255,0,.2)" : "rgba(255,255,255,.06)"}`,
                  background: c.highlight
                    ? "rgba(200,255,0,.025)"
                    : "transparent",
                  borderRadius: c.highlight ? "4px 4px 0 0" : 0,
                }}
              >
                {c.label}
                {c.highlight && (
                  <span
                    style={{
                      display: "block",
                      fontSize: 7,
                      letterSpacing: 2,
                      color: `${LIME}60`,
                      marginTop: 2,
                    }}
                  >
                    ★ BEST
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr
              key={i}
              style={{ borderBottom: "1px solid rgba(255,255,255,.04)" }}
            >
              <td
                style={{
                  padding: "13px 16px",
                  fontSize: 12,
                  color: "rgba(255,255,255,.4)",
                  fontFamily: F,
                }}
              >
                {r.feature}
              </td>
              {cols.map((c) => (
                <td
                  key={c.key}
                  style={{
                    padding: "13px 16px",
                    textAlign: "center",
                    background: c.highlight
                      ? "rgba(200,255,0,.015)"
                      : "transparent",
                  }}
                >
                  {cell(r[c.key], c.highlight)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ─── FAQ ITEM ───────────────────────────────────────────────── */
function FAQ({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      style={{
        borderBottom: "1px solid rgba(255,255,255,.05)",
        cursor: "none",
      }}
      data-tip={open ? "close" : "open"}
    >
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          width: "100%",
          padding: "20px 0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "none",
          border: "none",
          color: "#fff",
          cursor: "none",
          textAlign: "left",
          gap: 16,
        }}
      >
        <span
          style={{
            fontSize: "clamp(13px,1.5vw,15px)",
            fontFamily: F,
            fontWeight: 600,
            color: open ? "#fff" : "rgba(255,255,255,.6)",
            transition: "color .3s",
            letterSpacing: 0.2,
          }}
        >
          {q}
        </span>
        <span
          style={{
            fontSize: 18,
            color: open ? LIME : "rgba(255,255,255,.3)",
            transition: "all .3s",
            transform: open ? "rotate(45deg)" : "none",
            flexShrink: 0,
            lineHeight: 1,
          }}
        >
          +
        </span>
      </button>
      <div
        style={{
          maxHeight: open ? "300px" : "0",
          overflow: "hidden",
          transition: "max-height .4s cubic-bezier(.16,1,.3,1)",
        }}
      >
        <p
          style={{
            fontSize: 13,
            color: "rgba(255,255,255,.35)",
            fontFamily: F,
            lineHeight: 1.85,
            paddingBottom: 20,
          }}
        >
          {a}
        </p>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MAIN
═══════════════════════════════════════════════════════════════ */
export default function CocoDB() {
  const [loaded, setLoaded] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 100);
    const onS = () => setScrollY(window.scrollY);
    const onM = (e) =>
      setMouse({
        x: e.clientX / window.innerWidth - 0.5,
        y: e.clientY / window.innerHeight - 0.5,
      });
    addEventListener("scroll", onS, { passive: true });
    addEventListener("mousemove", onM, { passive: true });
    return () => {
      clearTimeout(t);
      removeEventListener("scroll", onS);
      removeEventListener("mousemove", onM);
    };
  }, []);

  const px = (f) => ({
    transform: `translate(${mouse.x * f}px,${mouse.y * f}px)`,
    transition: "transform .8s cubic-bezier(.16,1,.3,1)",
  });

  return (
    <div
      style={{
        background: "#080808",
        color: "#fff",
        minHeight: "100vh",
        overflowX: "hidden",
        cursor: "none",
        fontFamily: F,
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Instrument+Serif:ital@0;1&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        html{scroll-behavior:smooth}
        body{cursor:none!important}
        a,button{cursor:none!important}
        @keyframes tick  {from{transform:translateX(0)}to{transform:translateX(-33.33%)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @keyframes spin  {to{transform:rotate(360deg)}}
        @keyframes blink {0%,49%{opacity:1}50%,100%{opacity:0}}
        @keyframes float {0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
        @keyframes glitch{0%,95%{clip-path:none;transform:none}96%{clip-path:polygon(0 18%,100% 18%,100% 20%,0 20%);transform:translateX(-4px)}97.5%{clip-path:polygon(0 62%,100% 62%,100% 65%,0 65%);transform:translateX(3px)}99%{clip-path:none;transform:none}}
        @keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
        ::selection{background:rgba(200,255,0,.18)}
        ::-webkit-scrollbar{width:2px}
        ::-webkit-scrollbar-thumb{background:${LIME}40;border-radius:2px}
        .nav-lnk{color:rgba(255,255,255,.28);font-size:10px;letter-spacing:2px;text-transform:uppercase;text-decoration:none;font-weight:600;transition:color .25s}
        .nav-lnk:hover{color:${LIME}}
        .tool-logo{display:inline-flex;align-items:center;gap:7px;padding:10px 16px;border:1px solid rgba(255,255,255,.1);border-radius:10px;font-family:${F};font-size:11px;color:rgba(255,255,255,.55);font-weight:600;letter-spacing:.5px;transition:all .3s;cursor:none}
        .tool-logo:hover{border-color:rgba(200,255,0,.3);color:#fff;background:rgba(200,255,0,.04)}
        @media(max-width:1024px){
          .hide-m{display:none!important}
          .hero-row{grid-template-columns:1fr!important;}
          .hero-stats{justify-content:flex-start!important}
          .hero-cta{justify-content:flex-start!important}
          .feat-3{grid-template-columns:1fr 1fr!important}
          .step-row{flex-direction:column!important;gap:16px!important}
          .testi-grid{grid-template-columns:1fr!important}
          .footer-top{flex-direction:column!important;gap:28px!important}
        }
        @media(max-width:540px){.feat-3{grid-template-columns:1fr!important}}
      `}</style>

      <Cursor />

      {/* ── NAV ── */}
      <nav
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 200,
          height: 62,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 clamp(18px,4vw,52px)",
          background: scrollY > 60 ? "rgba(8,8,8,.88)" : "transparent",
          backdropFilter: scrollY > 60 ? "blur(20px)" : "none",
          borderBottom:
            scrollY > 60 ? "1px solid rgba(255,255,255,.05)" : "none",
          transition: "all .4s",
        }}
      >
        <a
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 9,
            textDecoration: "none",
            cursor: "none",
          }}
          data-tip="home"
        >
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: 7,
              background: LIME,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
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
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: 2.5,
              color: "#fff",
            }}
          >
            COCODB
          </span>
        </a>
        <div
          className="hide-m"
          style={{ display: "flex", gap: 32, alignItems: "center" }}
        >
          {["Features", "Pricing", "Docs"].map((l) => (
            <a key={l} href={`#${l.toLowerCase()}`} className="nav-lnk">
              {l}
            </a>
          ))}
        </div>
        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
          <a href="/login" className="nav-lnk">
            Sign in
          </a>
          <MagBtn
            data-tip="start"
            style={{
              background: LIME,
              color: "#080808",
              border: "none",
              borderRadius: 8,
              padding: "9px 20px",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: 1,
              fontFamily: F,
            }}
          >
            Free →
          </MagBtn>
        </div>
      </nav>

      {/* ═══ HERO ═══ */}
      <header
        style={{
          position: "relative",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "100px clamp(20px,5vw,60px) 60px",
          overflow: "hidden",
        }}
      >
        {/* ghost word */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: `translate(-50%,-50%) translateY(${scrollY * 0.18}px)`,
            fontSize: "clamp(150px,25vw,360px)",
            fontFamily: S,
            fontStyle: "italic",
            color: "transparent",
            WebkitTextStroke: "1px rgba(255,255,255,.022)",
            lineHeight: 1,
            whiteSpace: "nowrap",
            pointerEvents: "none",
            userSelect: "none",
            zIndex: 0,
            letterSpacing: "-.05em",
          }}
        >
          FAST
        </div>
        {/* BG atmosphere — absolutely positioned, never flex children */}
        <div
          className="hide-m"
          style={{
            position: "absolute",
            right: "5%",
            top: "12%",
            width: "clamp(260px,28vw,440px)",
            height: "clamp(260px,28vw,440px)",
            borderRadius: "50%",
            background: `radial-gradient(ellipse,${LIME}13 0%,transparent 60%)`,
            ...px(-20),
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
        <div
          className="hide-m"
          style={{
            position: "absolute",
            left: "4%",
            bottom: "16%",
            width: "clamp(80px,9vw,150px)",
            height: "clamp(80px,9vw,150px)",
            borderRadius: "50%",
            background: `radial-gradient(ellipse,${TEAL}10 0%,transparent 65%)`,
            ...px(14),
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
        <div
          className="hide-m"
          style={{
            position: "absolute",
            right: "3%",
            bottom: "6%",
            ...px(-10),
            pointerEvents: "none",
            zIndex: 0,
          }}
        >
          <svg
            width="clamp(70px,8vw,120px)"
            height="clamp(70px,8vw,120px)"
            viewBox="0 0 120 120"
          >
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke={LIME}
              strokeWidth=".8"
              strokeDasharray="5 12"
              style={{
                animation: "spin 28s linear infinite",
                opacity: 0.18,
                transformOrigin: "60px 60px",
              }}
            />
            <circle
              cx="60"
              cy="60"
              r="36"
              fill="none"
              stroke={LIME}
              strokeWidth=".5"
              strokeDasharray="3 16"
              style={{
                animation: "spin 40s linear infinite reverse",
                opacity: 0.1,
                transformOrigin: "60px 60px",
              }}
            />
          </svg>
        </div>

        <div
          style={{
            position: "relative",
            zIndex: 1,
            maxWidth: 1700,
            width: "100%",
          }}
        >
          <div
            className="hero-row"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr minmax(0,480px)",
              gap: "clamp(32px,5vw,72px)",
              alignItems: "center",
            }}
          >
            {/* LEFT — copy */}
            <div style={{ minWidth: 0 }}>
              {/* badge */}
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 28,
                  opacity: loaded ? 1 : 0,
                  transform: loaded ? "none" : "translateY(10px)",
                  transition: "all .7s ease .1s",
                }}
              >
                <span
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: "50%",
                    background: LIME,
                    boxShadow: `0 0 10px ${LIME}`,
                  }}
                />
                <span
                  style={{
                    fontSize: 10,
                    letterSpacing: 3,
                    color: "rgba(255,255,255,.35)",
                    fontWeight: 600,
                    textTransform: "uppercase",
                  }}
                >
                  Public Beta — Free tier included
                </span>
              </div>

              {/* headline */}
              <div
                style={{
                  fontSize: "clamp(48px,8.5vw,116px)",
                  fontFamily: S,
                  fontWeight: 400,
                  lineHeight: 0.97,
                  letterSpacing: "-.035em",
                  marginBottom: "clamp(20px,2.5vw,36px)",
                }}
              >
                <div
                  style={{
                    display: "block",
                    overflow: "hidden",
                    lineHeight: 1.04,
                  }}
                >
                  <div
                    style={{
                      display: "inline-block",
                      transform: loaded ? "none" : "translateY(110%)",
                      transition: "transform 1s cubic-bezier(.16,1,.3,1) .18s",
                    }}
                  >
                    <span style={{ color: "#fff" }}>Serverless </span>
                    <span
                      style={{
                        color: LIME,
                        fontStyle: "italic",
                        animation: loaded
                          ? "glitch 9s ease 4s infinite"
                          : "none",
                      }}
                    >
                      Postgres.
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    display: "block",
                    overflow: "hidden",
                    lineHeight: 1.04,
                  }}
                >
                  <div
                    style={{
                      display: "inline-block",
                      transform: loaded ? "none" : "translateY(110%)",
                      transition: "transform 1s cubic-bezier(.16,1,.3,1) .32s",
                    }}
                  >
                    <span
                      style={{
                        color: "rgba(255,255,255,.18)",
                        fontStyle: "italic",
                      }}
                    >
                      Finally honest.
                    </span>
                  </div>
                </div>
              </div>

              {/* sub */}
              <p
                style={{
                  fontSize: "clamp(13px,1.3vw,15px)",
                  color: "rgba(255,255,255,.32)",
                  lineHeight: 1.85,
                  marginBottom: 28,
                  opacity: loaded ? 1 : 0,
                  transform: loaded ? "none" : "translateY(12px)",
                  transition: "all .8s ease .55s",
                }}
              >
                Deploy a production Postgres instance in{" "}
                <strong
                  style={{ color: "rgba(255,255,255,.7)", fontWeight: 600 }}
                >
                  under 2 seconds
                </strong>
                . Scale to zero when idle. 10× cheaper than AWS RDS. Zero
                DevOps.
              </p>

              {/* CTA row */}
              <div
                className="hero-cta"
                style={{
                  display: "flex",
                  gap: 12,
                  flexWrap: "wrap",
                  marginBottom: 32,
                  opacity: loaded ? 1 : 0,
                  transition: "opacity .8s ease .7s",
                }}
              >
                <MagBtn
                  data-tip="deploy"
                  style={{
                    background: LIME,
                    color: "#080808",
                    border: "none",
                    borderRadius: 10,
                    padding: "14px 32px",
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: 0.5,
                    fontFamily: F,
                  }}
                >
                  Start building free →
                </MagBtn>
                <MagBtn
                  data-tip="docs"
                  style={{
                    background: "transparent",
                    color: "rgba(255,255,255,.4)",
                    border: "1px solid rgba(255,255,255,.1)",
                    borderRadius: 10,
                    padding: "14px 24px",
                    fontSize: 12,
                    fontWeight: 500,
                    fontFamily: F,
                  }}
                >
                  View docs
                </MagBtn>
              </div>

              {/* trust micro-copy */}
              <div
                style={{
                  fontSize: 10,
                  color: "rgba(255,255,255,.18)",
                  fontFamily: F,
                  letterSpacing: 0.8,
                  opacity: loaded ? 1 : 0,
                  transition: "opacity .8s ease .85s",
                }}
              >
                No credit card · Cancel anytime · Standard postgresql:// — works
                with any tool
              </div>
            </div>

            {/* RIGHT — product mockup */}
            <div style={{ minWidth: 0 }}>
              {" "}
              <DashMockup />
            </div>
          </div>

          {/* Stats row */}
          <div
            className="hero-stats"
            style={{
              display: "flex",
              gap: "clamp(28px,5vw,64px)",
              marginTop: "clamp(48px,6vw,72px)",
              flexWrap: "wrap",
              opacity: loaded ? 1 : 0,
              transition: "opacity .8s ease 1s",
            }}
          >
            {[
              ["1,200+", "developers"],
              ["1.2ms", "avg latency"],
              ["$0", "idle cost"],
              ["99.9%", "uptime SLA"],
            ].map(([n, l]) => (
              <div key={l}>
                <div
                  style={{
                    fontSize: "clamp(22px,3vw,36px)",
                    fontFamily: S,
                    color: LIME,
                    lineHeight: 1,
                    letterSpacing: "-.02em",
                  }}
                >
                  {n}
                </div>
                <div
                  style={{
                    fontSize: 9,
                    color: "rgba(255,255,255,.2)",
                    letterSpacing: 2.5,
                    textTransform: "uppercase",
                    marginTop: 4,
                  }}
                >
                  {l}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* scroll hint */}
        <div
          style={{
            position: "absolute",
            bottom: 24,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 5,
            opacity: 0.28,
          }}
        >
          <span
            style={{
              fontSize: 8,
              letterSpacing: 3,
              textTransform: "uppercase",
            }}
          >
            SCROLL
          </span>
          <div
            style={{
              width: 1,
              height: 34,
              background: `linear-gradient(${LIME},transparent)`,
            }}
          />
        </div>
      </header>

      {/* ═══ TOOL LOGOS ═══ */}
      <div
        style={{
          borderTop: "1px solid rgba(255,255,255,.04)",
          borderBottom: "1px solid rgba(255,255,255,.04)",
          padding: "24px clamp(20px,5vw,60px)",
        }}
      >
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div
            style={{
              fontSize: 10,
              letterSpacing: 3,
              color: "rgba(255,255,255,.35)",
              textTransform: "uppercase",
              fontWeight: 600,
              textAlign: "center",
              marginBottom: 18,
            }}
          >
            Drop-in replacement — works with every tool you already use
          </div>
          <div
            style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            {[
              ["⚡", "Prisma"],
              ["💧", "Drizzle"],
              ["🐍", "Django"],
              ["💎", "Rails"],
              ["🐘", "Go pgx"],
              ["🔺", "Next.js"],
              ["🎵", "tRPC"],
              ["⚗️", "Laravel"],
            ].map(([icon, name]) => (
              <div
                key={name}
                className="tool-logo"
                style={{ color: "rgba(255,255,255,.55)" }}
              >
                <span>{icon}</span>
                <span>{name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ═══ TICKER ═══ */}
      <div style={{ padding: "13px 0", overflow: "hidden" }}>
        <Ticker
          items={[
            "Instant deploy",
            "Scale to zero",
            "DB branching",
            "Pure Postgres 16",
            "12 regions",
            "$0 idle cost",
            "Open standard",
            "No vendor lock-in",
          ]}
        />
      </div>

      {/* ═══ STATEMENT ═══ */}
      <section
        style={{
          padding: "clamp(80px,11vw,150px) clamp(20px,5vw,60px)",
          maxWidth: 1100,
          margin: "0 auto",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: "clamp(40px,6vw,80px)",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <div className="hide-m" style={{ flex: "0 0 auto" }}>
            <Reveal>
              <div
                style={{
                  fontSize: "clamp(100px,16vw,210px)",
                  fontFamily: S,
                  fontStyle: "italic",
                  color: "transparent",
                  WebkitTextStroke: `1px ${LIME}38`,
                  lineHeight: 0.85,
                  letterSpacing: "-.05em",
                  userSelect: "none",
                }}
              >
                <Counter to={10} suffix="×" />
              </div>
              <div
                style={{
                  fontSize: 10,
                  letterSpacing: 3,
                  color: "rgba(255,255,255,.18)",
                  textTransform: "uppercase",
                  marginTop: 8,
                  paddingLeft: 4,
                }}
              >
                cheaper than neon
              </div>
            </Reveal>
          </div>
          <div style={{ flex: 1, minWidth: 260 }}>
            <Reveal delay={0.1}>
              <h2
                style={{
                  fontSize: "clamp(24px,4vw,50px)",
                  fontFamily: S,
                  fontWeight: 400,
                  lineHeight: 1.15,
                  letterSpacing: "-.025em",
                  marginBottom: 20,
                }}
              >
                You're paying for idle compute{" "}
                <span
                  style={{ fontStyle: "italic", color: "rgba(255,255,255,.2)" }}
                >
                  that does absolutely nothing, 90% of the time.
                </span>
              </h2>
              <p
                style={{
                  fontSize: 13,
                  color: "rgba(255,255,255,.28)",
                  lineHeight: 1.85,
                  maxWidth: 460,
                }}
              >
                AWS RDS bills you $145/mo whether you have one user or a
                million. Neon's free tier caps at 0.5GB. CocoDB gives you 5GB
                free, scale-to-zero on every plan, and charges only for actual
                compute used.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ═══ FEATURES ═══ */}
      <section
        id="features"
        style={{
          padding: "0 clamp(20px,5vw,60px) clamp(80px,10vw,120px)",
          maxWidth: 1100,
          margin: "0 auto",
        }}
      >
        <Reveal>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              marginBottom: "clamp(32px,4vw,60px)",
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            <h2
              style={{
                fontSize: "clamp(32px,5vw,66px)",
                fontFamily: S,
                fontWeight: 400,
                letterSpacing: "-.03em",
                lineHeight: 1,
              }}
            >
              Built different.
            </h2>
            <span
              style={{
                fontSize: 10,
                color: "rgba(255,255,255,.2)",
                letterSpacing: 2,
                textTransform: "uppercase",
                fontWeight: 600,
              }}
            >
              06 core features
            </span>
          </div>
        </Reveal>
        <div
          className="feat-3"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3,1fr)",
            gap: 12,
          }}
        >
          {[
            {
              num: "01",
              tag: "Scale",
              title: "Scale-to-zero, 500ms wake",
              desc: "No traffic = $0. Your DB hibernates automatically and wakes before the first query returns. Zero config.",
              color: LIME,
            },
            {
              num: "02",
              tag: "Branch",
              title: "Git-style DB branches per PR",
              desc: "Copy-on-write snapshots of your database for every pull request. Test migrations safely. Merge instantly.",
              color: TEAL,
            },
            {
              num: "03",
              tag: "Global",
              title: "12+ region edge replicas",
              desc: "Reads automatically route to the nearest node. Sub-5ms globally. No configuration. No extra cost.",
              color: "#A78BFA",
            },
            {
              num: "04",
              tag: "Pure PG",
              title: "Vanilla Postgres 16, always",
              desc: "We run standard Postgres. No proprietary fork, no custom SQL dialect. Every extension and ORM works.",
              color: LIME,
            },
            {
              num: "05",
              tag: "Zero Ops",
              title: "Backups, failover, pooling",
              desc: "We handle the entire ops layer. You get a clean dashboard and nothing else to configure or manage.",
              color: TEAL,
            },
            {
              num: "06",
              tag: "Security",
              title: "SOC2-ready from day one",
              desc: "Row-level security, encrypted at rest and in transit, RBAC. Enterprise-grade without enterprise prices.",
              color: "#F97316",
            },
          ].map((f, i) => {
            const [h, setH] = useState(false);
            return (
              <Reveal key={i} delay={i * 0.07}>
                <div
                  onMouseEnter={() => setH(true)}
                  onMouseLeave={() => setH(false)}
                  data-tip={f.tag}
                  style={{
                    padding: "clamp(22px,2.5vw,34px)",
                    background: h ? `${f.color}04` : "rgba(255,255,255,.018)",
                    border: `1px solid ${h ? `${f.color}25` : "rgba(255,255,255,.05)"}`,
                    borderRadius: 14,
                    transition: "all .35s",
                    cursor: "none",
                    position: "relative",
                    overflow: "hidden",
                    height: "100%",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: 1.5,
                      background: `linear-gradient(90deg,transparent,${f.color}${h ? "80" : "25"},transparent)`,
                      transition: "opacity .35s",
                    }}
                  />
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      marginBottom: 16,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 9,
                        letterSpacing: 3,
                        color: `${f.color}90`,
                        fontFamily: F,
                        fontWeight: 700,
                        textTransform: "uppercase",
                      }}
                    >
                      {f.tag}
                    </span>
                    <span
                      style={{
                        fontFamily: S,
                        fontSize: 26,
                        color: "rgba(255,255,255,.06)",
                        lineHeight: 1,
                      }}
                    >
                      {f.num}
                    </span>
                  </div>
                  <h3
                    style={{
                      fontSize: "clamp(16px,1.8vw,21px)",
                      fontFamily: S,
                      fontWeight: 400,
                      color: "#fff",
                      lineHeight: 1.2,
                      letterSpacing: "-.02em",
                      marginBottom: 10,
                    }}
                  >
                    {f.title}
                  </h3>
                  <p
                    style={{
                      fontSize: 12.5,
                      color: "rgba(255,255,255,.28)",
                      fontFamily: F,
                      lineHeight: 1.8,
                    }}
                  >
                    {f.desc}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section
        style={{
          borderTop: "1px solid rgba(255,255,255,.04)",
          borderBottom: "1px solid rgba(255,255,255,.04)",
        }}
      >
        <div
          style={{
            padding: "clamp(60px,8vw,110px) clamp(20px,5vw,60px)",
            maxWidth: 1100,
            margin: "0 auto",
          }}
        >
          <Reveal>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                marginBottom: "clamp(32px,4vw,60px)",
              }}
            >
              <div style={{ width: 32, height: 1, background: LIME }} />
              <span
                style={{
                  fontSize: 10,
                  letterSpacing: 4,
                  color: LIME,
                  textTransform: "uppercase",
                  fontWeight: 700,
                }}
              >
                How it works
              </span>
            </div>
            <h2
              style={{
                fontSize: "clamp(30px,5vw,66px)",
                fontFamily: S,
                fontWeight: 400,
                letterSpacing: "-.03em",
                lineHeight: 0.97,
                marginBottom: "clamp(36px,5vw,64px)",
              }}
            >
              Zero to production.
              <br />
              <span
                style={{ fontStyle: "italic", color: "rgba(255,255,255,.18)" }}
              >
                No PhD required.
              </span>
            </h2>
          </Reveal>
          {[
            {
              n: "01",
              title: "One command",
              code: "cocodb deploy --name my-app",
              desc: "Name your project, pick a region. A serverless Postgres 16 instance is live in under 2 seconds. No YAML, no IAM, no dashboard setup required.",
              tag: "< 2 seconds",
            },
            {
              n: "02",
              title: "Grab the string",
              code: "postgresql://…@my-app.cocodb.io/db",
              desc: "Standard postgresql:// connection string. Drop it into Prisma, Drizzle, TypeORM, Django, Rails, or raw pg. Zero new SDK. Zero lock-in.",
              tag: "Zero SDK",
            },
            {
              n: "03",
              title: "Ship and forget",
              code: "Backups · Failover · Pooling · Autoscale",
              desc: "CocoDB handles the entire ops layer. You get metrics in a clean dashboard — and nothing else to configure. Ever.",
              tag: "Always on",
            },
          ].map((step, i) => (
            <Reveal key={i} delay={i * 0.1}>
              <div
                className="step-row"
                style={{
                  display: "flex",
                  gap: "clamp(20px,4vw,60px)",
                  alignItems: "flex-start",
                  paddingTop: "clamp(24px,3vw,44px)",
                  paddingBottom: "clamp(24px,3vw,44px)",
                  borderBottom:
                    i < 2 ? "1px solid rgba(255,255,255,.04)" : "none",
                  flexWrap: "wrap",
                }}
              >
                <span
                  style={{
                    flex: "0 0 32px",
                    fontSize: 10,
                    fontWeight: 700,
                    color: "rgba(255,255,255,.15)",
                    letterSpacing: 2,
                    paddingTop: 5,
                  }}
                >
                  {step.n}
                </span>
                <h3
                  style={{
                    flex: "0 0 clamp(100px,15vw,200px)",
                    fontSize: "clamp(17px,2.2vw,28px)",
                    fontFamily: S,
                    fontWeight: 400,
                    letterSpacing: "-.02em",
                    lineHeight: 1.15,
                  }}
                >
                  {step.title}
                </h3>
                <div className="hide-m">
                  <div
                    style={{
                      background: "#000",
                      borderRadius: 8,
                      padding: "10px 16px",
                      border: "1px solid rgba(255,255,255,.07)",
                    }}
                  >
                    <code
                      style={{
                        fontSize: 11,
                        color: LIME,
                        fontFamily: F,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {step.code}
                    </code>
                  </div>
                </div>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <p
                    style={{
                      fontSize: 12.5,
                      color: "rgba(255,255,255,.28)",
                      lineHeight: 1.85,
                      marginBottom: 9,
                    }}
                  >
                    {step.desc}
                  </p>
                  <span
                    style={{
                      fontSize: 9,
                      color: `${LIME}80`,
                      letterSpacing: 2.5,
                      textTransform: "uppercase",
                      fontWeight: 700,
                    }}
                  >
                    {step.tag}
                  </span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Terminal */}
      <section
        style={{
          padding: "clamp(56px,7vw,90px) clamp(20px,5vw,60px)",
          maxWidth: 840,
          margin: "0 auto",
        }}
      >
        <Reveal>
          <Terminal />
        </Reveal>
      </section>

      {/* ═══ COMPARISON TABLE ═══ */}
      <section
        style={{
          padding: "clamp(60px,8vw,110px) clamp(20px,5vw,60px)",
          borderTop: "1px solid rgba(255,255,255,.04)",
        }}
      >
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <Reveal>
            <div
              style={{
                textAlign: "center",
                marginBottom: "clamp(32px,4vw,56px)",
              }}
            >
              <div
                style={{
                  fontSize: 10,
                  letterSpacing: 5,
                  color: "rgba(255,255,255,.2)",
                  textTransform: "uppercase",
                  fontWeight: 600,
                  marginBottom: 16,
                }}
              >
                How we compare
              </div>
              <h2
                style={{
                  fontSize: "clamp(28px,5vw,58px)",
                  fontFamily: S,
                  fontWeight: 400,
                  letterSpacing: "-.03em",
                  lineHeight: 1,
                }}
              >
                The honest comparison.
                <br />
                <span
                  style={{ fontStyle: "italic", color: "rgba(255,255,255,.2)" }}
                >
                  You deserve the full picture.
                </span>
              </h2>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div
              style={{
                background: "rgba(255,255,255,.015)",
                border: "1px solid rgba(255,255,255,.06)",
                borderRadius: 16,
                overflow: "hidden",
              }}
            >
              <CompTable />
            </div>
          </Reveal>
          <Reveal delay={0.2}>
            <p
              style={{
                textAlign: "center",
                marginTop: 16,
                fontSize: 11,
                color: "rgba(255,255,255,.15)",
                fontFamily: F,
              }}
            >
              * Data sourced from public documentation. Neon experienced 3 major
              outages in 2025 including a 5.5hr incident in May.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ═══ SOCIAL PROOF ═══ */}
      <section
        style={{
          padding: "clamp(60px,8vw,110px) clamp(20px,5vw,60px)",
          borderTop: "1px solid rgba(255,255,255,.04)",
        }}
      >
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <Reveal>
            <div
              style={{
                textAlign: "center",
                marginBottom: "clamp(32px,4vw,56px)",
              }}
            >
              <div
                style={{
                  fontSize: 10,
                  letterSpacing: 5,
                  color: LIME,
                  textTransform: "uppercase",
                  fontWeight: 600,
                  marginBottom: 16,
                }}
              >
                Loved by developers
              </div>
              <h2
                style={{
                  fontSize: "clamp(28px,5vw,58px)",
                  fontFamily: S,
                  fontWeight: 400,
                  letterSpacing: "-.03em",
                  lineHeight: 1,
                }}
              >
                Don't take our word for it.
              </h2>
            </div>
          </Reveal>
          <div
            className="testi-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,1fr)",
              gap: 12,
            }}
          >
            {[
              {
                quote:
                  "Switched from Neon after their May outage took down our prod for 5 hours. CocoDB has been rock solid. The branching UX is just better.",
                name: "Mateus Lima",
                role: "CTO",
                company: "Shipfast.app",
                avatar: "ML",
              },
              {
                quote:
                  "The scale-to-zero alone saves me $80/mo across my side projects. Deployed 6 databases in the last month — setup is genuinely under 2 seconds.",
                name: "Sarah Chen",
                role: "Indie Hacker",
                company: "BuildFast Studio",
                avatar: "SC",
              },
              {
                quote:
                  "We were paying AWS RDS $145/mo for a dev DB that gets maybe 10 queries a day. CocoDB costs us $0 for that same instance now.",
                name: "Alex Okonkwo",
                role: "Lead Engineer",
                company: "YC W24",
                avatar: "AO",
              },
              {
                quote:
                  "The vanilla Postgres angle is huge. No weird extensions that break, no migration headaches. It just works exactly like local dev.",
                name: "Priya Nair",
                role: "Backend Engineer",
                company: "Vercel",
                avatar: "PN",
              },
              {
                quote:
                  "I roasted this thing publicly on Twitter expecting to find problems. Couldn't. The DX is honestly better than Neon.",
                name: "Tom Jacobs",
                role: "@tomcodes",
                company: "230K followers",
                avatar: "TJ",
              },
              {
                quote:
                  "Our staging environments cost $0 now. Scale-to-zero + branching means every PR gets a real DB and we pay nothing for it sleeping.",
                name: "Léa Martin",
                role: "Platform Engineer",
                company: "Series A startup",
                avatar: "LM",
              },
            ].map((t, i) => (
              <Reveal key={i} delay={i * 0.07}>
                <Testi {...t} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ PRICING ═══ */}
      <section
        id="pricing"
        style={{
          padding: "clamp(60px,8vw,110px) clamp(20px,5vw,60px)",
          borderTop: "1px solid rgba(255,255,255,.04)",
        }}
      >
        <div style={{ maxWidth: 1060, margin: "0 auto" }}>
          <Reveal>
            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "space-between",
                marginBottom: "clamp(32px,4vw,60px)",
                flexWrap: "wrap",
                gap: 16,
              }}
            >
              <h2
                style={{
                  fontSize: "clamp(30px,5vw,66px)",
                  fontFamily: S,
                  fontWeight: 400,
                  letterSpacing: "-.03em",
                  lineHeight: 0.96,
                }}
              >
                Honest pricing.
                <br />
                <span
                  style={{
                    fontStyle: "italic",
                    color: "rgba(255,255,255,.18)",
                  }}
                >
                  No surprises.
                </span>
              </h2>
              <p
                style={{
                  fontSize: 12,
                  color: "rgba(255,255,255,.2)",
                  maxWidth: 220,
                  lineHeight: 1.75,
                }}
              >
                Scale-to-zero on every plan. No credit card for Hobby.
              </p>
            </div>
          </Reveal>
          <div
            style={{
              display: "flex",
              gap: 12,
              flexWrap: "wrap",
              alignItems: "stretch",
              justifyContent: "center",
            }}
          >
            {[
              {
                name: "Hobby",
                price: "0",
                unit: "forever free",
                color: "rgba(255,255,255,.25)",
                features: [
                  "1 Postgres instance",
                  "5 GB storage",
                  "Scale to zero",
                  "100K queries/day",
                  "Community support",
                ],
                cta: "Start free",
                ghost: true,
              },
              {
                name: "Pro",
                price: "12",
                unit: "/month",
                color: LIME,
                pop: true,
                features: [
                  "Unlimited instances",
                  "50 GB storage",
                  "Unlimited queries",
                  "DB branching",
                  "Priority support",
                  "Global replicas",
                ],
                cta: "Get Pro",
              },
              {
                name: "Scale",
                price: "49",
                unit: "/month",
                color: TEAL,
                features: [
                  "Everything in Pro",
                  "500 GB storage",
                  "Dedicated compute",
                  "SOC2 + HIPAA ready",
                  "SLA guarantee",
                  "Custom regions",
                ],
                cta: "Get Scale",
                ghost: true,
              },
            ].map((tier, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <div
                  style={{
                    flex: "1 1 260px",
                    minWidth: 230,
                    maxWidth: 320,
                    border: `1px solid ${tier.pop ? "rgba(200,255,0,.3)" : "rgba(255,255,255,.06)"}`,
                    borderRadius: 18,
                    padding: "clamp(24px,3vw,36px) clamp(20px,2.5vw,30px)",
                    background: tier.pop
                      ? "rgba(200,255,0,.025)"
                      : "rgba(255,255,255,.015)",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  {tier.pop && (
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 1,
                        background: `linear-gradient(90deg,transparent,${LIME},transparent)`,
                      }}
                    />
                  )}
                  {tier.pop && (
                    <div
                      style={{
                        position: "absolute",
                        top: 14,
                        right: 14,
                        fontSize: 8,
                        letterSpacing: 2,
                        background: LIME,
                        color: "#080808",
                        padding: "3px 9px",
                        borderRadius: 100,
                        fontWeight: 700,
                        fontFamily: F,
                      }}
                    >
                      POPULAR
                    </div>
                  )}
                  <div
                    style={{
                      fontSize: 9,
                      letterSpacing: 3,
                      color: tier.color,
                      textTransform: "uppercase",
                      fontWeight: 700,
                      marginBottom: 18,
                      fontFamily: F,
                    }}
                  >
                    {tier.name}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      gap: 3,
                      marginBottom: 6,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: S,
                        fontSize: 52,
                        color: "#fff",
                        lineHeight: 1,
                      }}
                    >
                      ${tier.price}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        color: "rgba(255,255,255,.2)",
                        fontFamily: F,
                      }}
                    >
                      {tier.unit}
                    </span>
                  </div>
                  <div
                    style={{
                      height: 1,
                      background: `linear-gradient(90deg,${tier.color}35,transparent)`,
                      margin: "18px 0",
                    }}
                  />
                  {tier.features.map((f, j) => (
                    <div
                      key={j}
                      style={{
                        display: "flex",
                        gap: 10,
                        padding: "6px 0",
                        fontSize: 12.5,
                        color: "rgba(255,255,255,.38)",
                        alignItems: "center",
                        fontFamily: F,
                      }}
                    >
                      <span
                        style={{
                          color: tier.color,
                          fontSize: 7,
                          flexShrink: 0,
                        }}
                      >
                        ▲
                      </span>
                      {f}
                    </div>
                  ))}
                  <MagBtn
                    data-tip={tier.name}
                    style={{
                      marginTop: 22,
                      width: "100%",
                      padding: "13px 0",
                      borderRadius: 10,
                      border: tier.pop
                        ? "none"
                        : "1px solid rgba(255,255,255,.1)",
                      background: tier.pop ? LIME : "transparent",
                      color: tier.pop ? "#080808" : "rgba(255,255,255,.4)",
                      fontSize: 12,
                      fontWeight: 700,
                      letterSpacing: 1,
                      fontFamily: F,
                    }}
                  >
                    {tier.cta}
                  </MagBtn>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.3}>
            <p
              style={{
                textAlign: "center",
                marginTop: 20,
                fontSize: 11,
                color: "rgba(255,255,255,.14)",
                letterSpacing: 0.8,
              }}
            >
              All plans include scale-to-zero, automated backups, and SSL · No
              credit card required for Hobby
            </p>
          </Reveal>
        </div>
      </section>

      {/* ═══ FAQ ═══ */}
      <section
        style={{
          padding: "clamp(60px,8vw,110px) clamp(20px,5vw,60px)",
          borderTop: "1px solid rgba(255,255,255,.04)",
          maxWidth: 760,
          margin: "0 auto",
        }}
      >
        <Reveal>
          <h2
            style={{
              fontSize: "clamp(28px,4.5vw,56px)",
              fontFamily: S,
              fontWeight: 400,
              letterSpacing: "-.03em",
              lineHeight: 1,
              marginBottom: "clamp(32px,4vw,52px)",
            }}
          >
            Good questions.
            <br />
            <span
              style={{ fontStyle: "italic", color: "rgba(255,255,255,.2)" }}
            >
              Honest answers.
            </span>
          </h2>
        </Reveal>
        {[
          {
            q: "Is this really different from Neon?",
            a: "Neon and CocoDB are both serverless Postgres with scale-to-zero. The key differences: CocoDB has a 5GB free tier vs Neon's 0.5GB, our cold start is under 500ms vs Neon's ~150ms (though Neon is faster here), and we haven't experienced a production outage since launch. Neon had 3 major incidents in 2025 including a 5.5-hour outage in May.",
          },
          {
            q: "Will it work with my existing Postgres setup?",
            a: "Yes. CocoDB runs vanilla Postgres 16 — the exact same binary you'd run locally. Your ORMs, migrations, extensions (pgvector, PostGIS, etc.), and connection strings all work without any changes.",
          },
          {
            q: "What happens when my app scales to zero?",
            a: "Your Postgres compute pauses after a configurable idle period (default: 5 minutes). When a new connection arrives, it wakes in under 500ms — fast enough that the first query succeeds without timing out. Storage persists while paused.",
          },
          {
            q: "Can I migrate from Supabase or Neon?",
            a: "Yes. Since we run standard Postgres, a pg_dump from either platform and a pg_restore into CocoDB is all it takes. We also have a one-click migration tool in the dashboard for Neon projects.",
          },
          {
            q: "Is there a free tier for serious projects?",
            a: "The Hobby tier is 5 GB with scale-to-zero and 100K queries/day — enough to run a real side project or MVP indefinitely. No time limits, no credit card, no 'free trial' expiry.",
          },
          {
            q: "What's the catch?",
            a: "We're in public beta, so we're smaller than Neon and Supabase. We don't yet have advanced features like logical replication or custom extensions on the free tier. If you need those today, Supabase is a better fit. We're building fast — those are on the roadmap.",
          },
        ].map((item, i) => (
          <Reveal key={i} delay={i * 0.05}>
            <FAQ {...item} />
          </Reveal>
        ))}
      </section>

      {/* ═══ FINAL CTA ═══ */}
      <section
        style={{
          padding: "clamp(80px,12vw,160px) clamp(20px,5vw,60px)",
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
            background: `radial-gradient(ellipse 60% 50% at 50% 110%,${LIME}09 0%,transparent 70%)`,
            pointerEvents: "none",
          }}
        />
        <Reveal>
          <div style={{ position: "relative", zIndex: 1 }}>
            <div
              style={{
                fontSize: "clamp(44px,9.5vw,130px)",
                fontFamily: S,
                fontWeight: 400,
                letterSpacing: "-.035em",
                lineHeight: 0.92,
                marginBottom: "clamp(20px,3vw,40px)",
              }}
            >
              <span
                style={{
                  color: "rgba(255,255,255,.12)",
                  display: "block",
                  fontStyle: "italic",
                }}
              >
                Stop overpaying
              </span>
              <span style={{ color: LIME }}>for Postgres.</span>
            </div>
            <p
              style={{
                fontSize: "clamp(13px,1.3vw,15px)",
                color: "rgba(255,255,255,.25)",
                maxWidth: 380,
                margin: "0 auto clamp(28px,4vw,44px)",
                lineHeight: 1.8,
                fontFamily: F,
              }}
            >
              Free tier, no credit card. First instance live in under 30
              seconds.
            </p>
            <MagBtn
              data-tip="let's go"
              style={{
                background: LIME,
                color: "#080808",
                border: "none",
                borderRadius: 12,
                padding: "18px 54px",
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: 0.5,
                fontFamily: F,
                boxShadow: `0 0 80px ${LIME}20`,
              }}
            >
              Deploy now — it's free →
            </MagBtn>
            <div
              style={{
                marginTop: 16,
                fontSize: 10,
                color: "rgba(255,255,255,.12)",
                letterSpacing: 1.5,
                fontFamily: F,
              }}
            >
              JOIN 1,200+ DEVELOPERS · NO CREDIT CARD
            </div>
          </div>
        </Reveal>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer
        style={{
          borderTop: "1px solid rgba(255,255,255,.04)",
          padding:
            "clamp(32px,4vw,48px) clamp(20px,5vw,60px) clamp(18px,2vw,24px)",
        }}
      >
        <div
          className="footer-top"
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 32,
            marginBottom: 36,
            flexWrap: "wrap",
            maxWidth: 1100,
            margin: "0 auto 36px",
          }}
        >
          <div style={{ maxWidth: 200 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 6,
                  background: LIME,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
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
                style={{ fontSize: 12, fontWeight: 700, letterSpacing: 2.5 }}
              >
                COCODB
              </span>
            </div>
            <p
              style={{
                fontSize: 11.5,
                color: "rgba(255,255,255,.15)",
                lineHeight: 1.75,
              }}
            >
              Serverless Postgres for engineers who ship fast and sleep well.
            </p>
          </div>
          <div style={{ display: "flex", gap: 44, flexWrap: "wrap" }}>
            {[
              {
                t: "Product",
                i: [
                  "Features",
                  "Pricing",
                  "Docs",
                  "Changelog",
                  "Status",
                  "Roadmap",
                ],
              },
              {
                t: "Compare",
                i: ["vs Neon", "vs Supabase", "vs AWS RDS", "vs PlanetScale"],
              },
              { t: "Company", i: ["About", "Blog", "Careers"] },
              { t: "Legal", i: ["Privacy", "Terms", "SLA"] },
            ].map((col) => (
              <div key={col.t}>
                <div
                  style={{
                    fontSize: 8,
                    letterSpacing: 3,
                    color: "rgba(255,255,255,.15)",
                    textTransform: "uppercase",
                    fontWeight: 700,
                    marginBottom: 14,
                  }}
                >
                  {col.t}
                </div>
                {col.i.map((item) => (
                  <a
                    key={item}
                    href="#"
                    style={{
                      display: "block",
                      fontSize: 12,
                      color: "rgba(255,255,255,.18)",
                      textDecoration: "none",
                      padding: "4px 0",
                      transition: "color .25s",
                      fontFamily: F,
                    }}
                    onMouseEnter={(e) => (e.target.style.color = LIME)}
                    onMouseLeave={(e) =>
                      (e.target.style.color = "rgba(255,255,255,.18)")
                    }
                  >
                    {item}
                  </a>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div
          style={{
            borderTop: "1px solid rgba(255,255,255,.04)",
            paddingTop: 16,
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 8,
            fontSize: 10,
            color: "rgba(255,255,255,.1)",
            letterSpacing: 1,
            maxWidth: 1100,
            margin: "0 auto",
          }}
        >
          <span>© 2025 CocoDB. All rights reserved.</span>
          <span>
            Built by <span style={{ color: LIME }}>Patrick</span>
          </span>
        </div>
      </footer>
    </div>
  );
}
