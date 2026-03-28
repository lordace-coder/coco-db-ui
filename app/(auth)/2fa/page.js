"use client";
export const dynamic = "force-dynamic";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { db } from "@/lib/cocobase";

const F = "'IBM Plex Mono',monospace";
const S = "'Instrument Serif',Georgia,serif";

/* ═══════════════ REUSED COMPONENTS (Exact same as Login) ═══════════════ */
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

// Minimal Terminal for the LEFT PANEL (Reused for continuity)
function MiniTerminal2FA() {
  const lines = [
    { t: "❯ cocodb 2fa init session_xyz", c: "#fff" },
    { t: "  ✓ 2FA Challenge Issued", c: "#00ffaa" },
    { t: "  ✓ Secure context confirmed", c: "#00ccff" },
    { t: "  * Awaiting user input...", c: "rgba(255,255,255,.3)" },
  ];
  const [n, setN] = useState(0);
  useEffect(() => {
    const ts = lines.map((_, i) =>
      setTimeout(() => setN(i + 1), 500 + i * 700),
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
          cocodb-secure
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

/* ═══════════════ MAIN 2FA PAGE (Matched to Inspiration) ═══════════════ */
function TwoFactorPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mounted, setMounted] = useState(false);
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRefs = useRef([]);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  // Handle digit input (Pins logic adapted)
  const handleChange = (index, value) => {
    if (isNaN(value)) return;
    const newCode = [...code];
    newCode[index] = value.substring(value.length - 1);
    setCode(newCode);

    // Move focus to next box
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  // Handle backspace
  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  // Submit Logic
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    const fullCode = code.join("");
    if (fullCode.length < 6) return;

    setError("");
    setLoading(true);
    const email = searchParams.get("email") || "";
    try {
      // Assuming your cocobase lib has a verify2FA method
      const res = await db.auth.verify2FALogin({ code: fullCode, email });
      if (res) {
        router.push("/dashboard");
      }
    } catch (err) {
      setError(
        "The code you entered is invalid. Please check your authenticator app.",
      );
      setLoading(false);
    }
  };

  // Auto-submit when last digit is entered
  useEffect(() => {
    if (code.every((digit) => digit !== "")) {
      handleSubmit();
    }
  }, [code]);

  return (
    <>
      <style>{STYLES}</style>
      <div className="login-root">
        <div className="bg-blobs" aria-hidden />
        <div className="grid-overlay" aria-hidden />

        {/* ── Match the same Two-col split layout ── */}
        <div
          className="split-layout"
          style={{
            opacity: mounted ? 1 : 0,
            transform: mounted ? "none" : "translateY(20px)",
            transition: "all .8s cubic-bezier(.16,1,.3,1)",
          }}
        >
          {/* LEFT PANEL — Continuous branding */}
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
                Securing your account,
                <br />
                <span
                  style={{
                    fontStyle: "italic",
                    background: "linear-gradient(135deg,#00ffaa,#00ccff)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  Step two.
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
                Two-factor authentication adds an extra layer of protection to
                your COCODB resources.
              </p>
            </div>

            {/* Reuse MiniTerminal but with 2FA context */}
            <MiniTerminal2FA />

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
                Session encrypted · AES-256
              </span>
            </div>
          </div>

          <div className="split-divider" />

          {/* RIGHT PANEL — The 2FA Form */}
          <div className="right-panel">
            {/* Mobile-only logo (Same as inspiration) */}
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
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 14,
                  background: "rgba(0,255,170,.06)",
                  border: "1px solid rgba(0,255,170,.18)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 20,
                  boxShadow: "0 0 30px rgba(0,255,170,.08)",
                }}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#00ffaa"
                  strokeWidth="1.8"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0110 0v4" />
                </svg>
              </div>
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
                Enter verification code
              </h1>
              <p
                style={{
                  fontSize: 11,
                  color: "rgba(255,255,255,.25)",
                  fontFamily: F,
                  lineHeight: 1.6,
                }}
              >
                Open your authenticator app (like Google Authenticator) and
                input the 6-digit code.
              </p>
            </div>

            {/* Error (Same style as inspiration) */}
            {error && (
              <div
                style={{
                  marginBottom: 24,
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

            {/* ── THE 2FA PIN INPUT FIELD ── */}
            <form
              onSubmit={handleSubmit}
              style={{ display: "flex", flexDirection: "column", gap: 14 }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: 10,
                    fontWeight: 600,
                    color: "rgba(255,255,255,.35)",
                    fontFamily: F,
                    textTransform: "uppercase",
                    letterSpacing: 2,
                    marginBottom: 12,
                  }}
                >
                  Authenticator Code
                </label>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(6, 1fr)",
                    gap: 10,
                    marginBottom: 12,
                  }}
                >
                  {code.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => (inputRefs.current[i] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleChange(i, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(i, e)}
                      disabled={loading}
                      style={{
                        width: "100%",
                        height: 52,
                        borderRadius: 10,
                        outline: "none",
                        background: "rgba(255,255,255,.025)",
                        border: `1px solid ${digit ? "rgba(0,255,170,.35)" : "rgba(255,255,255,.08)"}`,
                        color: digit ? "#00ffaa" : "#fff",
                        fontFamily: F,
                        fontSize: 22,
                        fontWeight: 700,
                        textAlign: "center",
                        boxShadow: digit
                          ? "0 0 15px rgba(0,255,170,.12), inset 0 1px 0 rgba(255,255,255,.03)"
                          : "inset 0 1px 0 rgba(255,255,255,.03)",
                        transition: "all .2s",
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Primary Button (Same as inspiration) */}
              <button
                type="submit"
                disabled={loading || code.includes("")}
                className="primary-btn"
                style={{ marginTop: 20 }}
              >
                {loading ? (
                  <>
                    <span className="spinner" /> Verifying…
                  </>
                ) : (
                  "Verify & Sign in →"
                )}
              </button>
            </form>

            {/* Ghost Button (Same as inspiration) */}
            <button
              onClick={() => router.back()}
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
              ← Back to Login
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default function TwoFactorPage() {
  return (
    <Suspense>
      <TwoFactorPageInner />
    </Suspense>
  );
}

/* ═══════════════ STYLES (Exact same as Inspiration) ═══════════════ */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { background: #000; }

  /* ── Root layout ── */
  .login-root {
    min-height: 100vh; background: #000;
    display: flex; align-items: center; justify-content: center;
    padding: 24px; position: relative; overflow: hidden;
  }

  /* ── Blob background (Same as inspiration) ── */
  .bg-blobs { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; }
  .bg-blobs::before {
    content: ''; position: absolute; width: 700px; height: 700px; top: -200px; left: -150px;
    background: radial-gradient(ellipse, rgba(0,255,170,.07) 0%, transparent 65%);
    animation: blobDrift1 18s ease-in-out infinite; will-change: transform; border-radius: 50%;
  }
  .bg-blobs::after {
    content: ''; position: absolute; width: 600px; height: 600px; bottom: -180px; right: -100px;
    background: radial-gradient(ellipse, rgba(0,204,255,.06) 0%, transparent 65%);
    animation: blobDrift2 22s ease-in-out infinite; will-change: transform; border-radius: 50%;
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
    position: relative; z-index: 1; width: 100%; max-width: 900px;
    display: grid; grid-template-columns: 1fr 1px 1fr;
    min-height: 580px; background: rgba(255,255,255,.018);
    border: 1px solid rgba(255,255,255,.07); border-radius: 28px;
    overflow: hidden; backdrop-filter: blur(20px);
    box-shadow: 0 0 0 1px rgba(255,255,255,.03), 0 40px 120px rgba(0,0,0,.7), 0 0 80px rgba(0,255,170,.03);
  }

  /* ── Left panel ── */
  .left-panel {
    padding: 44px 40px; display: flex; flex-direction: column;
    background: rgba(255,255,255,.01); position: relative; overflow: hidden;
  }
  .left-panel::before {
    content: ''; position: absolute; top: -120px; left: -120px; width: 400px; height: 400px;
    background: radial-gradient(ellipse, rgba(0,255,170,.06) 0%, transparent 65%); pointer-events: none;
  }

  /* ── Divider ── */
  .split-divider {
    width: 1px;
    background: linear-gradient(to bottom, transparent, rgba(255,255,255,.07) 20%, rgba(255,255,255,.07) 80%, transparent);
  }

  /* ── Right panel ── */
  .right-panel {
    padding: 44px 40px; display: flex; flex-direction: column; justify-content: center;
  }
  .mobile-logo { display: none !important; }

  /* ── Buttons (Reused) ── */
  .primary-btn {
    width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px;
    padding: 13px 0; border-radius: 10px; border: none;
    background: linear-gradient(135deg, #00ffaa, #00ccff); color: #000;
    font-family: 'IBM Plex Mono', monospace; font-size: 12px; font-weight: 700;
    letter-spacing: 1px; text-transform: uppercase; cursor: pointer;
    transition: opacity .2s, box-shadow .2s;
    box-shadow: 0 0 32px rgba(0,255,170,.15);
  }
  .primary-btn:hover:not(:disabled) {
    opacity: .9; box-shadow: 0 0 48px rgba(0,255,170,.22);
  }
  .primary-btn:disabled {
    background: rgba(255,255,255,.06); color: rgba(255,255,255,.2); box-shadow: none;
    cursor: not-allowed;
  }

  .ghost-btn {
    background: transparent; border: 1px solid rgba(255,255,255,.07); border-radius: 10px;
    color: rgba(255,255,255,.22); font-family: 'IBM Plex Mono', monospace;
    font-size: 11px; text-transform: uppercase; letter-spacing: 1px; cursor: pointer;
    transition: border-color .2s, color .2s; padding: 10px 16px;
  }
  .ghost-btn:hover:not(:disabled) {
    border-color: rgba(0,255,170,.22); color: #00ffaa;
  }

  /* ── Loading spinner ── */
  .spinner {
    width: 12px; height: 12px; border: 1.5px solid rgba(0,0,0,.2);
    border-top-color: #000; border-radius: 50%;
    animation: spin .6s linear infinite; flex-shrink: 0;
  }

  /* ── Animations ── */
  @keyframes fadeUp  { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
  @keyframes termIn  { from { opacity:0; transform:translateY(5px); } to { opacity:1; transform:translateY(0); } }
  @keyframes blink   { 0%,50%{opacity:1}51%,100%{opacity:0} }
  @keyframes spin    { to { transform:rotate(360deg); } }

  /* ── Responsiveness (Reused) ── */
  @media (max-width: 700px) {
    .split-layout { grid-template-columns: 1fr !important; max-width: 440px; }
    .left-panel   { display: none !important; }
    .split-divider { display: none !important; }
    .right-panel  { padding: 36px 28px !important; justify-content: flex-start !important; }
    .mobile-logo  { display: flex !important; }
  }
`;
