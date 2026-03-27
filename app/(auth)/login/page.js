"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { db } from "@/lib/cocobase";
import { useRouter } from "next/navigation"; // 1. Import this at the top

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

/* ═══════════════ INPUT FIELD ═══════════════ */
function Field({
  label,
  id,
  type,
  value,
  onChange,
  placeholder,
  required,
  children,
}) {
  const [focused, setFocused] = useState(false);
  return (
    <div>
      <label
        htmlFor={id}
        style={{
          display: "block",
          fontSize: 10,
          fontWeight: 600,
          color: focused ? "#00ffaa" : "rgba(255,255,255,.35)",
          fontFamily: F,
          textTransform: "uppercase",
          letterSpacing: 2,
          marginBottom: 8,
          transition: "color .2s",
        }}
      >
        {label}
      </label>
      <div style={{ position: "relative" }}>
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            width: "100%",
            padding: children ? "12px 44px 12px 16px" : "12px 16px",
            borderRadius: 10,
            outline: "none",
            background: focused
              ? "rgba(255,255,255,.05)"
              : "rgba(255,255,255,.025)",
            border: `1px solid ${focused ? "rgba(0,255,170,.35)" : "rgba(255,255,255,.08)"}`,
            color: "#fff",
            fontFamily: F,
            fontSize: 13,
            boxShadow: focused
              ? "0 0 0 3px rgba(0,255,170,.06),inset 0 1px 0 rgba(255,255,255,.04)"
              : "inset 0 1px 0 rgba(255,255,255,.03)",
            transition: "all .2s",
          }}
        />
        {children}
      </div>
    </div>
  );
}

/* ═══════════════ STAT PILL ═══════════════ */
function StatPill({ value, label, color = "#00ffaa" }) {
  return (
    <div
      style={{
        background: "rgba(255,255,255,.03)",
        border: "1px solid rgba(255,255,255,.07)",
        borderRadius: 14,
        padding: "14px 18px",
        flex: 1,
      }}
    >
      <div
        style={{
          fontSize: 22,
          fontWeight: 400,
          fontFamily: S,
          color,
          marginBottom: 3,
          letterSpacing: "-.02em",
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontSize: 10,
          color: "rgba(255,255,255,.25)",
          fontFamily: F,
          textTransform: "uppercase",
          letterSpacing: 1.5,
        }}
      >
        {label}
      </div>
    </div>
  );
}

/* ═══════════════ TERMINAL SNIPPET ═══════════════ */
function MiniTerminal() {
  const lines = [
    { t: "❯ cocodb connect my-saas-prod", c: "#fff" },
    { t: "  ✓ Connected  1.2ms", c: "#00ffaa" },
    { t: "  ✓ Replicas   us-east · eu-west", c: "#00ffaa" },
    { t: "  ✓ Scale-to-zero enabled", c: "#00ccff" },
  ];
  const [n, setN] = useState(0);
  useEffect(() => {
    const ts = lines.map((_, i) =>
      setTimeout(() => setN(i + 1), 400 + i * 600),
    );
    return () => ts.forEach(clearTimeout);
  }, []);

  return (
    <div
      style={{
        background: "rgba(0,0,0,.5)",
        border: "1px solid rgba(255,255,255,.07)",
        borderRadius: 14,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: "10px 14px",
          borderBottom: "1px solid rgba(255,255,255,.05)",
          display: "flex",
          gap: 6,
          alignItems: "center",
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
            fontSize: 10,
            color: "rgba(255,255,255,.15)",
            fontFamily: F,
            marginLeft: 6,
          }}
        >
          cocodb-cli
        </span>
      </div>
      <div style={{ padding: "14px 16px" }}>
        {lines.slice(0, n).map((l, i) => (
          <div
            key={i}
            style={{
              fontFamily: F,
              fontSize: 11.5,
              color: l.c,
              lineHeight: 1.9,
              animation: "termIn .25s ease",
            }}
          >
            {l.t}
          </div>
        ))}
        {n < lines.length && (
          <span
            style={{
              display: "inline-block",
              width: 6,
              height: 13,
              background: "#00ffaa",
              opacity: 0.8,
              animation: "blink 1s step-end infinite",
            }}
          />
        )}
      </div>
    </div>
  );
}

/* ═══════════════ MAIN PAGE ═══════════════ */
export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await db.auth.login({ email, password });
      if (res.requires_2fa) {
        // handle 2fa flow here
        router.push("/2fa?email="+email);
      }
    } catch {
      setError("Invalid email or password");
      setLoading(false);
    }
  };

  const handleMagicLink = async () => {
    if (!email) {
      setError("Please enter your email address");
      return;
    }
    setError("");
    setLoading(true);
    try {
      /* TODO */
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async () => {
    setError("");
    try {
      /* await db.auth.loginWithGoogle() */
    } catch {
      setError("An unexpected error occurred");
    }
  };

  /* ── Magic link sent ── */
  if (magicLinkSent) {
    return (
      <>
        <style>{STYLES}</style>
        <div className="login-root">
          <div className="bg-blobs" aria-hidden />
          <div className="grid-overlay" aria-hidden />
          <div
            style={{
              position: "relative",
              zIndex: 1,
              width: "100%",
              maxWidth: 400,
              textAlign: "center",
              animation: "fadeUp .6s cubic-bezier(.16,1,.3,1) both",
            }}
          >
            <div className="glass-card" style={{ padding: "48px 40px" }}>
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: "50%",
                  background: "rgba(0,255,170,.07)",
                  border: "1px solid rgba(0,255,170,.18)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 20px",
                }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    stroke="#00ffaa"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h2
                style={{
                  fontSize: 22,
                  fontFamily: S,
                  fontWeight: 400,
                  color: "#fff",
                  marginBottom: 10,
                  letterSpacing: "-.02em",
                }}
              >
                Check your inbox
              </h2>
              <p
                style={{
                  fontSize: 12,
                  color: "rgba(255,255,255,.32)",
                  fontFamily: F,
                  lineHeight: 1.8,
                  marginBottom: 28,
                }}
              >
                Magic link sent to{" "}
                <span style={{ color: "#00ffaa" }}>{email}</span>.
              </p>
              <button
                onClick={() => setMagicLinkSent(false)}
                className="ghost-btn"
                style={{
                  fontSize: 10,
                  textTransform: "uppercase",
                  letterSpacing: 2,
                }}
              >
                ← Use a different email
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  /* ── Main ── */
  return (
    <>
      <style>{STYLES}</style>
      <div className="login-root">
        <div className="bg-blobs" aria-hidden />
        <div className="grid-overlay" aria-hidden />

        {/* ── Two-col layout ── */}
        <div
          className="split-layout"
          style={{
            opacity: mounted ? 1 : 0,
            transform: mounted ? "none" : "translateY(20px)",
            transition: "all .8s cubic-bezier(.16,1,.3,1)",
          }}
        >
          {/* LEFT PANEL — branding + social proof */}
          <div className="left-panel">
            {/* Logo */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                marginBottom: 48,
              }}
            >
              <Logo size={30} />
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  fontFamily: F,
                  letterSpacing: 2.5,
                  color: "#fff",
                }}
              >
                COCODB
              </span>
            </div>

            {/* Headline */}
            <div style={{ marginBottom: 36 }}>
              <h2
                style={{
                  fontSize: "clamp(28px,3vw,38px)",
                  fontFamily: S,
                  fontWeight: 400,
                  color: "#fff",
                  lineHeight: 1.2,
                  letterSpacing: "-.03em",
                  marginBottom: 12,
                }}
              >
                Your database,
                <br />
                <span
                  style={{
                    fontStyle: "italic",
                    background: "linear-gradient(135deg,#00ffaa,#00ccff)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  always ready.
                </span>
              </h2>
              <p
                style={{
                  fontSize: 13,
                  color: "rgba(255,255,255,.28)",
                  fontFamily: F,
                  lineHeight: 1.8,
                  maxWidth: 300,
                }}
              >
                Serverless Postgres that scales to zero, deploys in seconds, and
                never surprises you with the bill.
              </p>
            </div>

            {/* Stats */}
            <div style={{ display: "flex", gap: 10, marginBottom: 28 }}>
              <StatPill value="1.2ms" label="Avg latency" color="#00ffaa" />
              <StatPill value="$0.00" label="Idle cost" color="#00ccff" />
              <StatPill value="99.9%" label="Uptime" color="#7c5cfc" />
            </div>

            {/* Mini terminal */}
            <MiniTerminal />

            {/* Bottom tagline */}
            <div
              style={{
                marginTop: "auto",
                paddingTop: 40,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <div
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: "50%",
                  background: "#00ffaa",
                  boxShadow: "0 0 8px #00ffaa",
                }}
              />
              <span
                style={{
                  fontSize: 10,
                  color: "rgba(255,255,255,.2)",
                  fontFamily: F,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                }}
              >
                Public beta · Free tier included
              </span>
            </div>
          </div>

          {/* DIVIDER */}
          <div className="split-divider" />

          {/* RIGHT PANEL — form */}
          <div className="right-panel">
            {/* Mobile-only logo */}
            <div
              className="mobile-logo"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                marginBottom: 32,
                justifyContent: "center",
              }}
            >
              <Logo size={26} />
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
            </div>

            <div style={{ marginBottom: 28 }}>
              <h1
                style={{
                  fontSize: 24,
                  fontFamily: S,
                  fontWeight: 400,
                  color: "#fff",
                  letterSpacing: "-.02em",
                  marginBottom: 5,
                }}
              >
                Welcome back
              </h1>
              <p
                style={{
                  fontSize: 11,
                  color: "rgba(255,255,255,.25)",
                  fontFamily: F,
                }}
              >
                Sign in to continue to your dashboard
              </p>
            </div>

            {/* Error */}
            {error && (
              <div
                style={{
                  marginBottom: 18,
                  padding: "11px 14px",
                  background: "rgba(255,70,70,.06)",
                  border: "1px solid rgba(255,70,70,.14)",
                  borderRadius: 10,
                  fontSize: 11.5,
                  color: "rgba(255,120,120,.85)",
                  fontFamily: F,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  animation: "fadeUp .3s ease",
                }}
              >
                <span>⚠</span>
                {error}
              </div>
            )}

            {/* Google OAuth */}
            <button onClick={handleOAuth} className="oauth-btn">
              <svg width="15" height="15" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </button>

            {/* Divider */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                margin: "18px 0",
              }}
            >
              <div
                style={{
                  flex: 1,
                  height: 1,
                  background: "rgba(255,255,255,.06)",
                }}
              />
              <span
                style={{
                  fontSize: 9,
                  color: "rgba(255,255,255,.18)",
                  fontFamily: F,
                  textTransform: "uppercase",
                  letterSpacing: 2,
                }}
              >
                or
              </span>
              <div
                style={{
                  flex: 1,
                  height: 1,
                  background: "rgba(255,255,255,.06)",
                }}
              />
            </div>

            {/* Form */}
            <form
              onSubmit={handleSubmit}
              style={{ display: "flex", flexDirection: "column", gap: 14 }}
            >
              <Field
                label="Email"
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />

              <Field
                label="Password"
                id="password"
                type={showPass ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              >
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="eye-btn"
                >
                  {showPass ? (
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24M1 1l22 22" />
                    </svg>
                  ) : (
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </Field>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 7,
                    cursor: "pointer",
                  }}
                >
                  <input type="checkbox" className="cb" />
                  <span
                    style={{
                      fontSize: 10,
                      color: "rgba(255,255,255,.28)",
                      fontFamily: F,
                    }}
                  >
                    Remember me
                  </span>
                </label>
                <Link
                  href="/forgot-password"
                  className="dim-link"
                  style={{ fontSize: 10 }}
                >
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="primary-btn"
                style={{ marginTop: 4 }}
              >
                {loading ? (
                  <>
                    <span className="spinner" /> Signing in…
                  </>
                ) : (
                  "Sign in →"
                )}
              </button>
            </form>

            <button
              onClick={handleMagicLink}
              disabled={loading}
              className="ghost-btn"
              style={{
                width: "100%",
                marginTop: 10,
                padding: "11px 0",
                fontSize: 10,
                letterSpacing: 1.5,
              }}
            >
              ✦ Send magic link instead
            </button>

            <p
              style={{
                textAlign: "center",
                marginTop: 24,
                fontSize: 11,
                color: "rgba(255,255,255,.18)",
                fontFamily: F,
              }}
            >
              No account?{" "}
              <Link
                href="/signup"
                style={{
                  color: "#00ffaa",
                  textDecoration: "none",
                  fontWeight: 600,
                }}
              >
                Create one →
              </Link>
            </p>
          </div>
        </div>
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

  /* ── Root layout ── */
  .login-root {
    min-height: 100vh;
    background: #000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    position: relative;
    overflow: hidden;
  }

  /* ── Animated blob background (CSS only — zero JS, zero GPU cost) ── */
  .bg-blobs {
    position: fixed; inset: 0; z-index: 0; pointer-events: none;
    overflow: hidden;
  }
  .bg-blobs::before {
    content: '';
    position: absolute;
    width: 700px; height: 700px;
    top: -200px; left: -150px;
    background: radial-gradient(ellipse, rgba(0,255,170,.07) 0%, transparent 65%);
    animation: blobDrift1 18s ease-in-out infinite;
    will-change: transform;
    border-radius: 50%;
  }
  .bg-blobs::after {
    content: '';
    position: absolute;
    width: 600px; height: 600px;
    bottom: -180px; right: -100px;
    background: radial-gradient(ellipse, rgba(0,204,255,.06) 0%, transparent 65%);
    animation: blobDrift2 22s ease-in-out infinite;
    will-change: transform;
    border-radius: 50%;
  }
  @keyframes blobDrift1 {
    0%,100% { transform: translate(0,0) scale(1); }
    33%      { transform: translate(60px,40px) scale(1.08); }
    66%      { transform: translate(-30px,60px) scale(.95); }
  }
  @keyframes blobDrift2 {
    0%,100% { transform: translate(0,0) scale(1); }
    40%      { transform: translate(-50px,-40px) scale(1.1); }
    70%      { transform: translate(40px,-20px) scale(.92); }
  }

  /* ── Grid overlay ── */
  .grid-overlay {
    position: fixed; inset: 0; z-index: 0; pointer-events: none;
    background-image:
      linear-gradient(rgba(255,255,255,.015) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,.015) 1px, transparent 1px);
    background-size: 70px 70px;
    mask-image: radial-gradient(ellipse 80% 70% at 50% 50%, black 30%, transparent 100%);
    -webkit-mask-image: radial-gradient(ellipse 80% 70% at 50% 50%, black 30%, transparent 100%);
    opacity: .5;
  }

  /* ── Split layout ── */
  .split-layout {
    position: relative; z-index: 1;
    width: 100%; max-width: 900px;
    display: grid;
    grid-template-columns: 1fr 1px 1fr;
    min-height: 580px;
    background: rgba(255,255,255,.018);
    border: 1px solid rgba(255,255,255,.07);
    border-radius: 28px;
    overflow: hidden;
    backdrop-filter: blur(20px);
    box-shadow: 0 0 0 1px rgba(255,255,255,.03), 0 40px 120px rgba(0,0,0,.7), 0 0 80px rgba(0,255,170,.03);
  }

  /* ── Left panel ── */
  .left-panel {
    padding: 44px 40px;
    display: flex;
    flex-direction: column;
    background: rgba(255,255,255,.01);
    position: relative;
    overflow: hidden;
  }
  .left-panel::before {
    content: '';
    position: absolute;
    top: -120px; left: -120px;
    width: 400px; height: 400px;
    background: radial-gradient(ellipse, rgba(0,255,170,.06) 0%, transparent 65%);
    pointer-events: none;
  }

  /* ── Divider ── */
  .split-divider {
    width: 1px;
    background: linear-gradient(to bottom, transparent, rgba(255,255,255,.07) 20%, rgba(255,255,255,.07) 80%, transparent);
  }

  /* ── Right panel ── */
  .right-panel {
    padding: 44px 40px;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .mobile-logo { display: none !important; }

  /* ── Buttons ── */
  .oauth-btn {
    width: 100%;
    display: flex; align-items: center; justify-content: center; gap: 9px;
    padding: 11px 16px;
    background: rgba(255,255,255,.03);
    border: 1px solid rgba(255,255,255,.08);
    border-radius: 10px;
    color: rgba(255,255,255,.55);
    font-family: 'IBM Plex Mono', monospace;
    font-size: 12px; font-weight: 500;
    cursor: pointer;
    transition: background .2s, border-color .2s, color .2s;
  }
  .oauth-btn:hover {
    background: rgba(255,255,255,.06);
    border-color: rgba(255,255,255,.13);
    color: #fff;
  }

  .primary-btn {
    width: 100%;
    display: flex; align-items: center; justify-content: center; gap: 8px;
    padding: 13px 0;
    border-radius: 10px; border: none;
    background: linear-gradient(135deg, #00ffaa, #00ccff);
    color: #000;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 12px; font-weight: 700;
    letter-spacing: 1px; text-transform: uppercase;
    cursor: pointer;
    transition: opacity .2s, box-shadow .2s;
    box-shadow: 0 0 32px rgba(0,255,170,.15);
  }
  .primary-btn:hover:not(:disabled) {
    opacity: .9;
    box-shadow: 0 0 48px rgba(0,255,170,.22);
  }
  .primary-btn:disabled {
    background: rgba(255,255,255,.06);
    color: rgba(255,255,255,.2);
    box-shadow: none;
    cursor: not-allowed;
  }

  .ghost-btn {
    background: transparent;
    border: 1px solid rgba(255,255,255,.07);
    border-radius: 10px;
    color: rgba(255,255,255,.22);
    font-family: 'IBM Plex Mono', monospace;
    font-size: 11px; text-transform: uppercase; letter-spacing: 1px;
    cursor: pointer;
    transition: border-color .2s, color .2s;
    padding: 10px 16px;
  }
  .ghost-btn:hover:not(:disabled) {
    border-color: rgba(0,255,170,.22);
    color: #00ffaa;
  }

  .dim-link {
    color: rgba(255,255,255,.28);
    font-family: 'IBM Plex Mono', monospace;
    text-decoration: none;
    transition: color .2s;
  }
  .dim-link:hover { color: #00ffaa; }

  .eye-btn {
    position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
    background: none; border: none; cursor: pointer;
    color: rgba(255,255,255,.22);
    transition: color .2s; padding: 0; line-height: 1;
  }
  .eye-btn:hover { color: #00ffaa; }

  /* ── Checkbox ── */
  .cb {
    width: 14px; height: 14px;
    accent-color: #00ffaa;
    cursor: pointer;
    border-radius: 4px;
  }

  /* ── Loading spinner ── */
  .spinner {
    width: 12px; height: 12px;
    border: 1.5px solid rgba(0,0,0,.2);
    border-top-color: #000;
    border-radius: 50%;
    animation: spin .6s linear infinite;
    flex-shrink: 0;
  }

  /* ── Animations ── */
  @keyframes fadeUp  { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
  @keyframes termIn  { from { opacity:0; transform:translateY(5px); } to { opacity:1; transform:translateY(0); } }
  @keyframes blink   { 0%,50%{opacity:1}51%,100%{opacity:0} }
  @keyframes spin    { to { transform:rotate(360deg); } }

  /* ── Autofill override ── */
  input::placeholder { color: rgba(255,255,255,.16); font-family: 'IBM Plex Mono',monospace; font-size: 13px; }
  input:-webkit-autofill,
  input:-webkit-autofill:hover,
  input:-webkit-autofill:focus {
    -webkit-box-shadow: 0 0 0 1000px rgb(8,8,14) inset !important;
    -webkit-text-fill-color: #fff !important;
    caret-color: #fff;
  }
  ::selection { background: #00ffaa30; color: #fff; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-thumb { background: rgba(255,255,255,.08); border-radius: 4px; }

  /* ── RESPONSIVE ── */
  @media (max-width: 700px) {
    .split-layout {
      grid-template-columns: 1fr !important;
      max-width: 440px;
    }
    .left-panel   { display: none !important; }
    .split-divider { display: none !important; }
    .right-panel  { padding: 36px 28px !important; justify-content: flex-start !important; }
    .mobile-logo  { display: flex !important; }
  }
`;
