"use client";
import config from "@config/config.json";
import Banner from "./components/Banner";
import ImageFallback from "./components/ImageFallback";
import { useState } from "react";

const F = "'IBM Plex Mono',monospace";
const S = "'Instrument Serif',Georgia,serif";

/* ═══════════════ FIELD ═══════════════ */
function Field({ label, id, children }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <label
        htmlFor={id}
        style={{
          display: "block",
          fontSize: 9,
          fontWeight: 600,
          color: "rgba(255,255,255,.3)",
          fontFamily: F,
          textTransform: "uppercase",
          letterSpacing: 2.5,
          marginBottom: 8,
        }}
      >
        {label}
      </label>
      {children}
    </div>
  );
}

/* ═══════════════ INPUT ═══════════════ */
function Input({ id, name, type = "text", placeholder, required }) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      id={id}
      name={name}
      type={type}
      placeholder={placeholder}
      required={required}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        width: "100%",
        padding: "11px 16px",
        borderRadius: 10,
        outline: "none",
        background: focused
          ? "rgba(255,255,255,.05)"
          : "rgba(255,255,255,.025)",
        border: `1px solid ${focused ? "rgba(0,255,170,.35)" : "rgba(255,255,255,.08)"}`,
        color: "#fff",
        fontFamily: F,
        fontSize: 12.5,
        boxShadow: focused ? "0 0 0 3px rgba(0,255,170,.06)" : "none",
        transition: "all .2s",
      }}
    />
  );
}

/* ═══════════════ TEXTAREA ═══════════════ */
function Textarea({ id, name, rows = 5 }) {
  const [focused, setFocused] = useState(false);
  return (
    <textarea
      id={id}
      name={name}
      rows={rows}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        width: "100%",
        padding: "11px 16px",
        borderRadius: 10,
        outline: "none",
        resize: "vertical",
        background: focused
          ? "rgba(255,255,255,.05)"
          : "rgba(255,255,255,.025)",
        border: `1px solid ${focused ? "rgba(0,255,170,.35)" : "rgba(255,255,255,.08)"}`,
        color: "#fff",
        fontFamily: F,
        fontSize: 12.5,
        boxShadow: focused ? "0 0 0 3px rgba(0,255,170,.06)" : "none",
        transition: "all .2s",
      }}
    />
  );
}

/* ═══════════════ INFO TILE ═══════════════ */
function InfoTile({ icon, label, value, accent = "#00ffaa" }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "14px 18px",
        borderRadius: 14,
        background: "rgba(255,255,255,.02)",
        border: "1px solid rgba(255,255,255,.06)",
      }}
    >
      <div
        style={{
          width: 38,
          height: 38,
          borderRadius: 10,
          flexShrink: 0,
          background: `${accent}0d`,
          border: `1px solid ${accent}1a`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 16,
        }}
      >
        {icon}
      </div>
      <div>
        <div
          style={{
            fontSize: 9,
            color: "rgba(255,255,255,.22)",
            fontFamily: F,
            textTransform: "uppercase",
            letterSpacing: 2,
            marginBottom: 3,
          }}
        >
          {label}
        </div>
        <div
          style={{ fontSize: 12, color: "rgba(255,255,255,.7)", fontFamily: F }}
        >
          {value}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════ MAIN ═══════════════ */
const Contact = ({ data }) => {
  const { frontmatter } = data;
  const { title } = frontmatter;
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    // let the real form action handle it — this just shows the state
    setTimeout(() => {
      setSending(false);
      setSubmitted(true);
    }, 1200);
  };

  return (
    <>
      <style>{STYLES}</style>

      <section
        style={{
          background: "#000",
          minHeight: "100vh",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* CSS bg blobs */}
        <div className="ct-bg" aria-hidden />
        <div className="ct-grid" aria-hidden />

        <Banner title={title} />

        <div
          style={{
            maxWidth: 1060,
            margin: "0 auto",
            padding: "80px 24px 120px",
            position: "relative",
            zIndex: 1,
          }}
        >
          <div className="ct-layout">
            {/* ── LEFT — info + illustration ── */}
            <div className="ct-left">
              <div
                style={{
                  animation: "ctUp .7s cubic-bezier(.16,1,.3,1) .05s both",
                }}
              >
                <span
                  style={{
                    fontSize: 9,
                    color: "rgba(0,255,170,.6)",
                    fontFamily: F,
                    textTransform: "uppercase",
                    letterSpacing: 3,
                    fontWeight: 600,
                  }}
                >
                  Get in touch
                </span>
                <h2
                  style={{
                    fontSize: "clamp(26px,3.5vw,40px)",
                    fontFamily: S,
                    fontWeight: 400,
                    color: "#fff",
                    letterSpacing: "-.025em",
                    lineHeight: 1.2,
                    marginTop: 10,
                    marginBottom: 14,
                  }}
                >
                  We'd love to
                  <br />
                  <span
                    style={{
                      fontStyle: "italic",
                      background: "linear-gradient(135deg,#00ffaa,#00ccff)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    hear from you.
                  </span>
                </h2>
                <p
                  style={{
                    fontSize: 12.5,
                    color: "rgba(255,255,255,.28)",
                    fontFamily: F,
                    lineHeight: 1.85,
                    maxWidth: 340,
                    marginBottom: 36,
                  }}
                >
                  Whether you have a question about features, pricing, or want
                  to give feedback — our team reads every message.
                </p>
              </div>

              {/* Contact info tiles */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                  marginBottom: 36,
                  animation: "ctUp .7s cubic-bezier(.16,1,.3,1) .15s both",
                }}
              >
                <InfoTile
                  icon="✉️"
                  label="Email"
                  value="hello@cocodb.io"
                  accent="#00ffaa"
                />
                <InfoTile
                  icon="💬"
                  label="Discord"
                  value="discord.gg/cocodb"
                  accent="#7c5cfc"
                />
                <InfoTile
                  icon="🕐"
                  label="Response"
                  value="Within 24 hours"
                  accent="#00ccff"
                />
              </div>

              {/* Illustration */}
              <div
                style={{
                  animation: "ctUp .7s cubic-bezier(.16,1,.3,1) .25s both",
                  opacity: 0.6,
                }}
              >
                <ImageFallback
                  className="mx-auto"
                  src="/images/vectors/contact.png"
                  width={320}
                  height={260}
                  alt=""
                  style={{
                    maxWidth: "100%",
                    filter: "brightness(.7) hue-rotate(140deg) saturate(1.5)",
                  }}
                />
              </div>

              {/* Ambient rule */}
              <div
                style={{
                  marginTop: 24,
                  height: 1,
                  background:
                    "linear-gradient(90deg,rgba(0,255,170,.15),rgba(0,204,255,.08),transparent)",
                }}
              />
            </div>

            {/* ── DIVIDER ── */}
            <div className="ct-vr" />

            {/* ── RIGHT — form ── */}
            <div
              className="ct-right"
              style={{
                animation: "ctUp .7s cubic-bezier(.16,1,.3,1) .1s both",
              }}
            >
              {submitted ? (
                /* Success state */
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "100%",
                    textAlign: "center",
                    padding: "60px 20px",
                  }}
                >
                  <div
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: "50%",
                      background: "rgba(0,255,170,.07)",
                      border: "1px solid rgba(0,255,170,.2)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: 20,
                      fontSize: 24,
                    }}
                  >
                    ✓
                  </div>
                  <h3
                    style={{
                      fontSize: 24,
                      fontFamily: S,
                      fontWeight: 400,
                      color: "#fff",
                      letterSpacing: "-.02em",
                      marginBottom: 10,
                    }}
                  >
                    Message sent.
                  </h3>
                  <p
                    style={{
                      fontSize: 12,
                      color: "rgba(255,255,255,.28)",
                      fontFamily: F,
                      lineHeight: 1.8,
                      maxWidth: 280,
                    }}
                  >
                    We'll get back to you within 24 hours. Keep an eye on your
                    inbox.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    style={{
                      marginTop: 28,
                      fontSize: 10,
                      color: "rgba(255,255,255,.25)",
                      fontFamily: F,
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      textTransform: "uppercase",
                      letterSpacing: 2,
                      transition: "color .2s",
                    }}
                    onMouseEnter={(e) => (e.target.style.color = "#00ffaa")}
                    onMouseLeave={(e) =>
                      (e.target.style.color = "rgba(255,255,255,.25)")
                    }
                  >
                    Send another →
                  </button>
                </div>
              ) : (
                <>
                  <div style={{ marginBottom: 28 }}>
                    <h3
                      style={{
                        fontSize: 20,
                        fontFamily: S,
                        fontWeight: 400,
                        color: "#fff",
                        letterSpacing: "-.02em",
                        marginBottom: 5,
                      }}
                    >
                      Send a message
                    </h3>
                    <p
                      style={{
                        fontSize: 11,
                        color: "rgba(255,255,255,.2)",
                        fontFamily: F,
                      }}
                    >
                      All fields required unless noted.
                    </p>
                  </div>

                  <form
                    method="POST"
                    action={config.params.contact_form_action}
                    onSubmit={handleSubmit}
                    style={{ display: "flex", flexDirection: "column" }}
                  >
                    <div className="ct-row2">
                      <Field label="Name" id="name">
                        <Input
                          id="name"
                          name="name"
                          type="text"
                          placeholder="Full name"
                          required
                        />
                      </Field>
                      <Field label="Email" id="email">
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          placeholder="you@example.com"
                          required
                        />
                      </Field>
                    </div>

                    <Field label="Subject" id="subject">
                      <Input
                        id="subject"
                        name="subject"
                        type="text"
                        placeholder="What's this about?"
                        required
                      />
                    </Field>

                    <Field label="Message" id="message">
                      <Textarea id="message" name="message" rows={6} />
                    </Field>

                    {/* Submit */}
                    <button
                      type="submit"
                      disabled={sending}
                      style={{
                        width: "100%",
                        padding: "13px 0",
                        borderRadius: 10,
                        border: "none",
                        background: sending
                          ? "rgba(255,255,255,.06)"
                          : "linear-gradient(135deg,#00ffaa,#00ccff)",
                        color: sending ? "rgba(255,255,255,.2)" : "#000",
                        fontFamily: F,
                        fontSize: 12,
                        fontWeight: 700,
                        letterSpacing: 1,
                        textTransform: "uppercase",
                        cursor: sending ? "not-allowed" : "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        transition: "all .3s",
                        boxShadow: sending
                          ? "none"
                          : "0 0 40px rgba(0,255,170,.12)",
                      }}
                    >
                      {sending ? (
                        <>
                          <span className="ct-spinner" /> Sending…
                        </>
                      ) : (
                        "Send message →"
                      )}
                    </button>

                    <p
                      style={{
                        textAlign: "center",
                        marginTop: 14,
                        fontSize: 10,
                        color: "rgba(255,255,255,.1)",
                        fontFamily: F,
                      }}
                    >
                      Or email us directly at{" "}
                      <a
                        href="mailto:hello@cocodb.io"
                        style={{
                          color: "rgba(0,255,170,.35)",
                          textDecoration: "none",
                        }}
                        onMouseEnter={(e) => (e.target.style.color = "#00ffaa")}
                        onMouseLeave={(e) =>
                          (e.target.style.color = "rgba(0,255,170,.35)")
                        }
                      >
                        hello@cocodb.io
                      </a>
                    </p>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Contact;

/* ══════════════════════════════════════════
   STYLES
══════════════════════════════════════════ */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap');

  /* ── bg ── */
  .ct-bg {
    position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden;
  }
  .ct-bg::before {
    content: '';
    position: absolute; width: 800px; height: 800px;
    top: -300px; left: -150px;
    background: radial-gradient(ellipse, rgba(0,255,170,.05) 0%, transparent 60%);
    animation: ctBlobA 22s ease-in-out infinite;
    will-change: transform; border-radius: 50%;
  }
  .ct-bg::after {
    content: '';
    position: absolute; width: 700px; height: 700px;
    bottom: -200px; right: -100px;
    background: radial-gradient(ellipse, rgba(0,150,255,.045) 0%, transparent 60%);
    animation: ctBlobB 28s ease-in-out infinite;
    will-change: transform; border-radius: 50%;
  }
  .ct-grid {
    position: fixed; inset: 0; z-index: 0; pointer-events: none;
    background-image:
      linear-gradient(rgba(255,255,255,.012) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,.012) 1px, transparent 1px);
    background-size: 70px 70px;
    mask-image: radial-gradient(ellipse 95% 90% at 50% 50%, black 5%, transparent 100%);
    -webkit-mask-image: radial-gradient(ellipse 95% 90% at 50% 50%, black 5%, transparent 100%);
    opacity: .5;
  }

  /* ── Layout ── */
  .ct-layout {
    display: grid;
    grid-template-columns: 380px 1px 1fr;
    gap: 0;
    align-items: start;
  }
  .ct-left  { padding-right: 52px; }
  .ct-vr    {
    align-self: stretch; min-height: 560px;
    background: linear-gradient(to bottom, transparent, rgba(255,255,255,.06) 15%, rgba(255,255,255,.06) 85%, transparent);
  }
  .ct-right {
    padding-left: 52px;
    background: rgba(255,255,255,.015);
    border: 1px solid rgba(255,255,255,.06);
    border-radius: 24px;
    padding: 36px 36px;
    backdrop-filter: blur(16px);
  }

  /* ── Two-col row inside form ── */
  .ct-row2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }

  /* ── Spinner ── */
  .ct-spinner {
    width: 12px; height: 12px;
    border: 1.5px solid rgba(0,0,0,.2);
    border-top-color: #000;
    border-radius: 50%;
    animation: ctSpin .6s linear infinite;
    flex-shrink: 0;
  }

  /* ── Inputs placeholder color ── */
  input::placeholder,
  textarea::placeholder {
    color: rgba(255,255,255,.16);
    font-family: 'IBM Plex Mono', monospace;
    font-size: 12.5px;
  }
  input:-webkit-autofill,
  input:-webkit-autofill:focus {
    -webkit-box-shadow: 0 0 0 1000px rgb(8,8,14) inset !important;
    -webkit-text-fill-color: #fff !important;
  }
  textarea { font-family: 'IBM Plex Mono', monospace; }

  /* ── Animations ── */
  @keyframes ctUp {
    from { opacity:0; transform:translateY(18px); }
    to   { opacity:1; transform:translateY(0); }
  }
  @keyframes ctSpin { to { transform: rotate(360deg); } }
  @keyframes ctBlobA {
    0%,100% { transform: translate(0,0) scale(1); }
    40%     { transform: translate(80px,60px) scale(1.1); }
    70%     { transform: translate(-40px,30px) scale(.93); }
  }
  @keyframes ctBlobB {
    0%,100% { transform: translate(0,0) scale(1); }
    35%     { transform: translate(-70px,-50px) scale(1.08); }
    65%     { transform: translate(50px,-20px) scale(.94); }
  }

  ::selection { background: #00ffaa25; color: #fff; }

  /* ── Mobile ── */
  @media (max-width: 820px) {
    .ct-layout {
      grid-template-columns: 1fr !important;
    }
    .ct-vr   { display: none !important; }
    .ct-left { padding-right: 0 !important; margin-bottom: 40px; }
    .ct-right { padding: 28px 24px !important; }
  }
  @media (max-width: 480px) {
    .ct-row2 { grid-template-columns: 1fr !important; }
  }
`;
