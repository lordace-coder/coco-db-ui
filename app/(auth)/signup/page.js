"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { db } from "@/lib/cocobase";

const F = "'IBM Plex Mono',monospace";
const S = "'Instrument Serif',Georgia,serif";

/* ═══════════════ SVG LOGO ═══════════════ */
function Logo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <defs>
        <linearGradient
          id="lg1s"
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
          id="lg2s"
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
      <rect width="32" height="32" rx="9" fill="url(#lg2s)" />
      <rect
        width="32"
        height="32"
        rx="9"
        stroke="url(#lg1s)"
        strokeWidth="1"
        strokeOpacity="0.3"
      />
      <path
        d="M22 10.5C19.8 8.9 17 8 14 8C9.6 8 6 11.6 6 16C6 20.4 9.6 24 14 24C17 24 19.8 23.1 22 21.5"
        stroke="url(#lg1s)"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
      <line
        x1="10"
        y1="13.5"
        x2="19"
        y2="13.5"
        stroke="url(#lg1s)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.6"
      />
      <line
        x1="10"
        y1="16"
        x2="21"
        y2="16"
        stroke="url(#lg1s)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <line
        x1="10"
        y1="18.5"
        x2="19"
        y2="18.5"
        stroke="url(#lg1s)"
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
  type = "text",
  value,
  onChange,
  placeholder,
  required,
  hint,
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
      {hint && (
        <p
          style={{
            fontSize: 10,
            color: "rgba(255,255,255,.2)",
            fontFamily: F,
            marginTop: 6,
            letterSpacing: 0.5,
          }}
        >
          {hint}
        </p>
      )}
    </div>
  );
}

/* ═══════════════ FEATURE ROW ═══════════════ */
function FeatureRow({ icon, title, desc }) {
  return (
    <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
      <div
        style={{
          width: 34,
          height: 34,
          borderRadius: 9,
          flexShrink: 0,
          background: "rgba(0,255,170,.06)",
          border: "1px solid rgba(0,255,170,.12)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginTop: 1,
        }}
      >
        {icon}
      </div>
      <div>
        <div
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: "#fff",
            fontFamily: F,
            marginBottom: 3,
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: 11,
            color: "rgba(255,255,255,.25)",
            fontFamily: F,
            lineHeight: 1.7,
          }}
        >
          {desc}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════ MAIN PAGE ═══════════════ */
export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (!agreedToTerms) {
      setError("Please agree to the Terms of Service and Privacy Policy");
      return;
    }
    setLoading(true);
    try {
      await db.auth.register({ email, password, name });
      setSuccess(true);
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

  /* ── Success screen ── */
  if (success) {
    return (
      <>
        <style>{STYLES}</style>
        <div className="signup-root">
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
            <div
              style={{
                background: "rgba(255,255,255,.018)",
                border: "1px solid rgba(255,255,255,.07)",
                borderRadius: 28,
                padding: "48px 40px",
                backdropFilter: "blur(20px)",
                boxShadow:
                  "0 0 0 1px rgba(255,255,255,.03), 0 40px 120px rgba(0,0,0,.7)",
              }}
            >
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
                    d="M5 13l4 4L19 7"
                    stroke="#00ffaa"
                    strokeWidth="2"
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
                Confirmation link sent to{" "}
                <span style={{ color: "#00ffaa" }}>{email}</span>. Click the
                link to activate your account.
              </p>
              <Link
                href="/login"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "11px 28px",
                  borderRadius: 10,
                  border: "none",
                  background: "linear-gradient(135deg,#00ffaa,#00ccff)",
                  color: "#000",
                  fontFamily: F,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: 1,
                  textTransform: "uppercase",
                  textDecoration: "none",
                  boxShadow: "0 0 32px rgba(0,255,170,.15)",
                }}
              >
                Go to login →
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  /* ── Eye icon toggle ── */
  const EyeIcon = ({ visible }) => (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      {visible ? (
        <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24M1 1l22 22" />
      ) : (
        <>
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
    </svg>
  );

  return (
    <>
      <style>{STYLES}</style>
      <div className="signup-root">
        <div className="bg-blobs" aria-hidden />
        <div className="grid-overlay" aria-hidden />

        <div
          className="split-layout"
          style={{
            opacity: mounted ? 1 : 0,
            transform: mounted ? "none" : "translateY(20px)",
            transition: "all .8s cubic-bezier(.16,1,.3,1)",
          }}
        >
          {/* LEFT PANEL */}
          <div className="left-panel">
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

            <div style={{ marginBottom: 40 }}>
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
                Start building
                <br />
                <span
                  style={{
                    fontStyle: "italic",
                    background: "linear-gradient(135deg,#00ffaa,#00ccff)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  for free.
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
                Everything you need to ship fast — from prototype to production.
              </p>
            </div>

            {/* Feature list */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 22,
                marginBottom: "auto",
              }}
            >
              <FeatureRow
                icon={
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#00ffaa"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  >
                    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                  </svg>
                }
                title="Deploy in seconds"
                desc="No infra setup. Connect your project and go live immediately."
              />
              <FeatureRow
                icon={
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#00ccff"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  >
                    <rect x="2" y="3" width="20" height="14" rx="2" />
                    <path d="M8 21h8M12 17v4" />
                  </svg>
                }
                title="Generous free tier"
                desc="5GB storage, unlimited reads, 10k writes/day — no credit card needed."
              />
              <FeatureRow
                icon={
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#7c5cfc"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                }
                title="Enterprise-grade security"
                desc="End-to-end encryption, SOC 2 compliant, row-level security built in."
              />
            </div>

            <div
              style={{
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

          {/* RIGHT PANEL */}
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

            <div style={{ marginBottom: 24 }}>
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
                Create an account
              </h1>
              <p
                style={{
                  fontSize: 11,
                  color: "rgba(255,255,255,.25)",
                  fontFamily: F,
                }}
              >
                Start building with CocoDB for free
              </p>
            </div>

            {/* Error */}
            {error && (
              <div
                style={{
                  marginBottom: 16,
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
                margin: "16px 0",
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
              style={{ display: "flex", flexDirection: "column", gap: 13 }}
            >
              <Field
                label="Full name"
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                required
              />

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
                hint="Must be at least 8 characters"
              >
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="eye-btn"
                >
                  <EyeIcon visible={showPass} />
                </button>
              </Field>

              <Field
                label="Confirm password"
                id="confirmPassword"
                type={showConfirmPass ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
              >
                <button
                  type="button"
                  onClick={() => setShowConfirmPass((p) => !p)}
                  className="eye-btn"
                >
                  <EyeIcon visible={showConfirmPass} />
                </button>
              </Field>

              {/* Terms */}
              <label
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 9,
                  cursor: "pointer",
                  marginTop: 2,
                }}
              >
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="cb"
                  style={{ marginTop: 1, flexShrink: 0 }}
                />
                <span
                  style={{
                    fontSize: 10.5,
                    color: "rgba(255,255,255,.28)",
                    fontFamily: F,
                    lineHeight: 1.7,
                  }}
                >
                  I agree to the{" "}
                  <Link
                    href="/terms"
                    style={{ color: "#00ffaa", textDecoration: "none" }}
                  >
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/privacy"
                    style={{ color: "#00ffaa", textDecoration: "none" }}
                  >
                    Privacy Policy
                  </Link>
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="primary-btn"
                style={{ marginTop: 4 }}
              >
                {loading ? (
                  <>
                    <span className="spinner" /> Creating account…
                  </>
                ) : (
                  "Create account →"
                )}
              </button>
            </form>

            <p
              style={{
                textAlign: "center",
                marginTop: 22,
                fontSize: 11,
                color: "rgba(255,255,255,.18)",
                fontFamily: F,
              }}
            >
              Already have an account?{" "}
              <Link
                href="/login"
                style={{
                  color: "#00ffaa",
                  textDecoration: "none",
                  fontWeight: 600,
                }}
              >
                Sign in →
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

  .signup-root {
    min-height: 100vh;
    background: #000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    position: relative;
    overflow: hidden;
  }

  .bg-blobs {
    position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden;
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

  .split-divider {
    width: 1px;
    background: linear-gradient(to bottom, transparent, rgba(255,255,255,.07) 20%, rgba(255,255,255,.07) 80%, transparent);
  }

  .right-panel {
    padding: 44px 40px;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .mobile-logo { display: none !important; }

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

  .eye-btn {
    position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
    background: none; border: none; cursor: pointer;
    color: rgba(255,255,255,.22);
    transition: color .2s; padding: 0; line-height: 1;
  }
  .eye-btn:hover { color: #00ffaa; }

  .cb {
    width: 14px; height: 14px;
    accent-color: #00ffaa;
    cursor: pointer;
    border-radius: 4px;
  }

  .spinner {
    width: 12px; height: 12px;
    border: 1.5px solid rgba(0,0,0,.2);
    border-top-color: #000;
    border-radius: 50%;
    animation: spin .6s linear infinite;
    flex-shrink: 0;
  }

  @keyframes fadeUp  { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
  @keyframes spin    { to { transform:rotate(360deg); } }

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
