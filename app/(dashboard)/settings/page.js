"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/cocobase";

const LIME = "#c8ff00";
const DARK_BG = "#050505";
const BORDER = "rgba(255,255,255,0.06)";

export default function SettingsPage() {
  const { user, setUser } = useAuth();
  const [displayName, setDisplayName] = useState(user?.data?.full_name || "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState("profile");
  const [twoFAStatus, setTwoFAStatus] = useState(null);
  const [loadingTwoFA, setLoadingTwoFA] = useState(true);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const updated_user = await db.auth.updateUser({
        data: {
          full_name: displayName,
        },
      });

      setUser(updated_user);
      setMessage("Profile updated successfully");
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      setMessage("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const check2FAStatus = async () => {
    setLoadingTwoFA(true);
    try {
      const response = await fetch(
        "https://api.cocobase.buzz/auth-collections/2fa/status",
        {
          method: "GET",
          headers: {
            accept: "application/json",
            "x-api-key": db.apiKey,
            Authorization: "Bearer " + db.auth.getToken(),
          },
        },
      );

      if (!response.ok) {
        throw new Error("Failed to check 2FA status");
      }

      const data = await response.json();
      setTwoFAStatus(data.is_enabled);
    } catch (error) {
      console.error("Failed to check 2FA status:", error);
      setTwoFAStatus(false);
    } finally {
      setLoadingTwoFA(false);
    }
  };

  const enable2FA = async (e) => {
    setLoadingTwoFA(true);
    try {
      await db.auth.enable2FA();
      setTwoFAStatus(true);
      setMessage("2FA enabled successfully");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      console.error("Failed to enable 2FA:", err);
      setMessage("Failed to enable 2FA");
    } finally {
      setLoadingTwoFA(false);
    }
  };

  const disable2FA = async (e) => {
    setLoadingTwoFA(true);
    try {
      await db.auth.disable2FA();
      setTwoFAStatus(false);
      setMessage("2FA disabled successfully");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      console.error("Failed to disable 2FA:", err);
      setMessage("Failed to disable 2FA");
    } finally {
      setLoadingTwoFA(false);
    }
  };

  const tabs = [
    { id: "profile", label: "Profile" },
    { id: "security", label: "Security" },
    { id: "account", label: "Account" },
  ];

  return (
    <div
      style={{
        background: DARK_BG,
        minHeight: "100vh",
        fontFamily: "'IBM Plex Mono', monospace",
        position: "relative",
        overflowX: "hidden",
      }}
    >
      {/* Animated Background Elements */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: "none",
          zIndex: 0,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "20%",
            right: "-10%",
            width: "500px",
            height: "500px",
            background: `radial-gradient(circle, ${LIME}08 0%, transparent 70%)`,
            borderRadius: "50%",
            animation: "float 20s ease-in-out infinite",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "10%",
            left: "-5%",
            width: "400px",
            height: "400px",
            background: `radial-gradient(circle, ${LIME}05 0%, transparent 70%)`,
            borderRadius: "50%",
            animation: "float 15s ease-in-out infinite reverse",
          }}
        />
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(5deg); }
        }
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .settings-card {
          animation: slideIn 0.5s ease-out forwards;
          backdrop-filter: blur(10px);
        }
        .settings-card:hover {
          transform: translateY(-2px);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        }
        .tab-active {
          position: relative;
        }
        .tab-active::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          right: 0;
          height: 2px;
          background: ${LIME};
          animation: slideIn 0.3s ease-out;
        }
        .input-focus:focus {
          border-color: ${LIME};
          box-shadow: 0 0 0 3px ${LIME}20;
          outline: none;
        }
        @media(max-width:540px) {
          .settings-wrap { padding: 20px 16px !important; }
          .settings-twofa { flex-direction: column !important; align-items: flex-start !important; gap: 12px !important; }
        }
      `}</style>

      <div
        className="settings-wrap"
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: 1200,
          margin: "0 auto",
          padding: "40px 24px",
        }}
      >
        {/* Header Section */}
        <div style={{ marginBottom: 48, animation: "slideIn 0.5s ease-out" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              marginBottom: 16,
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                background: `linear-gradient(135deg, ${LIME}20, ${LIME}05)`,
                borderRadius: 16,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: `1px solid ${BORDER}`,
                backdropFilter: "blur(10px)",
              }}
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke={LIME}
                strokeWidth="1.5"
              >
                <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
              </svg>
            </div>
            <div>
              <h1
                style={{
                  fontSize: "clamp(32px, 5vw, 48px)",
                  fontWeight: 600,
                  background: `linear-gradient(135deg, #fff, ${LIME})`,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  letterSpacing: "-0.02em",
                }}
              >
                Settings
              </h1>
              <p
                style={{
                  color: "rgba(255,255,255,0.5)",
                  fontSize: 14,
                  marginTop: 8,
                }}
              >
                Manage your account preferences and security settings
              </p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div
          style={{
            display: "flex",
            gap: 8,
            marginBottom: 32,
            borderBottom: `1px solid ${BORDER}`,
            paddingBottom: 0,
            overflowX: "auto",
            scrollbarWidth: "none",
          }}
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: "12px 24px",
                background: "transparent",
                border: "none",
                color: activeTab === tab.id ? LIME : "rgba(255,255,255,0.5)",
                fontSize: 13,
                fontWeight: 500,
                letterSpacing: "0.5px",
                cursor: "pointer",
                transition: "all 0.2s ease",
                position: "relative",
                fontFamily: "'IBM Plex Mono', monospace",
              }}
              className={activeTab === tab.id ? "tab-active" : ""}
              onMouseEnter={(e) => {
                if (activeTab !== tab.id) e.target.style.color = "#fff";
              }}
              onMouseLeave={(e) => {
                if (activeTab !== tab.id)
                  e.target.style.color = "rgba(255,255,255,0.5)";
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Dynamic Content */}
        <div style={{ animation: "slideIn 0.4s ease-out" }}>
          {activeTab === "profile" && (
            <ProfileSection
              user={user}
              displayName={displayName}
              setDisplayName={setDisplayName}
              saving={saving}
              message={message}
              handleSave={handleSave}
              LIME={LIME}
              BORDER={BORDER}
            />
          )}

          {activeTab === "security" && (
            <SecuritySection
              enable2FA={enable2FA}
              disable2FA={disable2FA}
              check2FAStatus={check2FAStatus}
              twoFAStatus={twoFAStatus}
              loadingTwoFA={loadingTwoFA}
              LIME={LIME}
              BORDER={BORDER}
            />
          )}

          {activeTab === "account" && (
            <AccountSection user={user} LIME={LIME} BORDER={BORDER} />
          )}
        </div>
      </div>
    </div>
  );
}

// Profile Section Component
function ProfileSection({
  user,
  displayName,
  setDisplayName,
  saving,
  message,
  handleSave,
  LIME,
  BORDER,
}) {
  return (
    <div
      className="settings-card"
      style={{
        background: "rgba(10,10,10,0.6)",
        backdropFilter: "blur(20px)",
        borderRadius: 24,
        border: `1px solid ${BORDER}`,
        padding: 32,
        transition: "all 0.3s ease",
      }}
    >
      <div style={{ marginBottom: 32 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 8,
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              background: `linear-gradient(135deg, ${LIME}20, ${LIME}05)`,
              borderRadius: 12,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke={LIME}
              strokeWidth="1.5"
            >
              <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 600, color: "#fff" }}>
              Profile Information
            </h2>
            <p
              style={{
                fontSize: 13,
                color: "rgba(255,255,255,0.5)",
                marginTop: 4,
              }}
            >
              Update your personal details
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        style={{ display: "flex", flexDirection: "column", gap: 24 }}
      >
        <div>
          <label
            style={{
              display: "block",
              fontSize: 12,
              fontWeight: 500,
              color: "rgba(255,255,255,0.7)",
              marginBottom: 8,
              letterSpacing: "0.5px",
            }}
          >
            EMAIL ADDRESS
          </label>
          <input
            type="email"
            value={user?.email || ""}
            disabled
            style={{
              width: "100%",
              padding: "14px 16px",
              background: "rgba(0,0,0,0.4)",
              border: `1px solid ${BORDER}`,
              borderRadius: 12,
              color: "rgba(255,255,255,0.5)",
              fontSize: 14,
              fontFamily: "'IBM Plex Mono', monospace",
              cursor: "not-allowed",
            }}
          />
        </div>

        <div>
          <label
            style={{
              display: "block",
              fontSize: 12,
              fontWeight: 500,
              color: "rgba(255,255,255,0.7)",
              marginBottom: 8,
              letterSpacing: "0.5px",
            }}
          >
            DISPLAY NAME
          </label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="input-focus"
            style={{
              width: "100%",
              padding: "14px 16px",
              background: "rgba(0,0,0,0.4)",
              border: `1px solid ${BORDER}`,
              borderRadius: 12,
              color: "#fff",
              fontSize: 14,
              fontFamily: "'IBM Plex Mono', monospace",
              transition: "all 0.2s ease",
            }}
            placeholder="Your name"
          />
        </div>

        {message && (
          <div
            style={{
              padding: "12px 16px",
              background: message.includes("success")
                ? `${LIME}10`
                : "rgba(255,80,80,0.1)",
              border: `1px solid ${message.includes("success") ? LIME : "#ff5050"}20`,
              borderRadius: 12,
              color: message.includes("success") ? LIME : "#ff8080",
              fontSize: 13,
              textAlign: "center",
            }}
          >
            {message}
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          style={{
            width: "100%",
            padding: "14px",
            background: LIME,
            border: "none",
            borderRadius: 12,
            color: "#080808",
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: "0.5px",
            fontFamily: "'IBM Plex Mono', monospace",
            cursor: saving ? "not-allowed" : "pointer",
            transition: "all 0.2s ease",
            opacity: saving ? 0.6 : 1,
          }}
          onMouseEnter={(e) => {
            if (!saving) e.target.style.transform = "translateY(-1px)";
          }}
          onMouseLeave={(e) => {
            if (!saving) e.target.style.transform = "translateY(0)";
          }}
        >
          {saving ? "SAVING..." : "SAVE CHANGES"}
        </button>
      </form>
    </div>
  );
}

// Security Section Component
function SecuritySection({
  enable2FA,
  disable2FA,
  check2FAStatus,
  twoFAStatus,
  loadingTwoFA,
  LIME,
  BORDER,
}) {
  useEffect(() => {
    check2FAStatus();
  }, []);

  const handleToggle2FA = async () => {
    if (twoFAStatus) {
      await disable2FA();
    } else {
      await enable2FA();
    }
  };

  return (
    <div
      className="settings-card"
      style={{
        background: "rgba(10,10,10,0.6)",
        backdropFilter: "blur(20px)",
        borderRadius: 24,
        border: `1px solid ${BORDER}`,
        padding: 32,
        transition: "all 0.3s ease",
      }}
    >
      <div style={{ marginBottom: 32 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 8,
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              background: `linear-gradient(135deg, ${LIME}20, ${LIME}05)`,
              borderRadius: 12,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke={LIME}
              strokeWidth="1.5"
            >
              <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 600, color: "#fff" }}>
              Security Settings
            </h2>
            <p
              style={{
                fontSize: 13,
                color: "rgba(255,255,255,0.5)",
                marginTop: 4,
              }}
            >
              Protect your account with security options
            </p>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {/* 2FA Card */}
        <div
          className="settings-twofa"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: 20,
            background: "rgba(0,0,0,0.3)",
            borderRadius: 16,
            border: `1px solid ${BORDER}`,
            transition: "all 0.2s ease",
          }}
        >
          <div>
            <h3
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: "#fff",
                marginBottom: 4,
              }}
            >
              Two-Factor Authentication
            </h3>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,0.5)" }}>
              Add an extra layer of security to your account
            </p>
          </div>
          {twoFAStatus ? (
            <button
              onClick={handleToggle2FA}
              disabled={loadingTwoFA}
              style={{
                padding: "8px 20px",
                background: loadingTwoFA
                  ? `rgba(255,80,80,0.3)`
                  : "transparent",
                border: `1px solid #ff5050`,
                borderRadius: 20,
                color: "#ff8080",
                fontSize: 12,
                fontWeight: 600,
                cursor: loadingTwoFA ? "not-allowed" : "pointer",
                transition: "all 0.2s ease",
                fontFamily: "'IBM Plex Mono', monospace",
                opacity: loadingTwoFA ? 0.6 : 1,
              }}
              onMouseEnter={(e) => {
                if (!loadingTwoFA) {
                  e.target.style.background = `rgba(255,80,80,0.1)`;
                }
              }}
              onMouseLeave={(e) => {
                if (!loadingTwoFA) {
                  e.target.style.background = "transparent";
                }
              }}
            >
              {loadingTwoFA ? "DISABLING..." : "DISABLE"}
            </button>
          ) : (
            <button
              onClick={handleToggle2FA}
              disabled={loadingTwoFA}
              style={{
                padding: "8px 20px",
                background: loadingTwoFA ? `${LIME}30` : "transparent",
                border: `1px solid ${LIME}`,
                borderRadius: 20,
                color: LIME,
                fontSize: 12,
                fontWeight: 600,
                cursor: loadingTwoFA ? "not-allowed" : "pointer",
                transition: "all 0.2s ease",
                fontFamily: "'IBM Plex Mono', monospace",
                opacity: loadingTwoFA ? 0.6 : 1,
              }}
              onMouseEnter={(e) => {
                if (!loadingTwoFA) {
                  e.target.style.background = `${LIME}20`;
                }
              }}
              onMouseLeave={(e) => {
                if (!loadingTwoFA) {
                  e.target.style.background = "transparent";
                }
              }}
            >
              {loadingTwoFA ? "ENABLING..." : "ENABLE"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// Account Section Component
function AccountSection({ user, LIME, BORDER }) {
  return (
    <div
      className="settings-card"
      style={{
        background: "rgba(10,10,10,0.6)",
        backdropFilter: "blur(20px)",
        borderRadius: 24,
        border: `1px solid ${BORDER}`,
        padding: 32,
        transition: "all 0.3s ease",
      }}
    >
      <div style={{ marginBottom: 32 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 8,
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              background: `linear-gradient(135deg, ${LIME}20, ${LIME}05)`,
              borderRadius: 12,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke={LIME}
              strokeWidth="1.5"
            >
              <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 600, color: "#fff" }}>
              Account Details
            </h2>
            <p
              style={{
                fontSize: 13,
                color: "rgba(255,255,255,0.5)",
                marginTop: 4,
              }}
            >
              View your account information
            </p>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {/* User ID */}
        <div
          style={{
            padding: 20,
            background: "rgba(0,0,0,0.3)",
            borderRadius: 16,
            border: `1px solid ${BORDER}`,
          }}
        >
          <p
            style={{
              fontSize: 11,
              color: "rgba(255,255,255,0.5)",
              marginBottom: 8,
              letterSpacing: "0.5px",
            }}
          >
            USER ID
          </p>
          <p style={{ fontFamily: "monospace", fontSize: 13, color: "#fff" }}>
            {user?.id}
          </p>
        </div>

        {/* Member Since */}
        <div
          style={{
            padding: 20,
            background: "rgba(0,0,0,0.3)",
            borderRadius: 16,
            border: `1px solid ${BORDER}`,
          }}
        >
          <p
            style={{
              fontSize: 11,
              color: "rgba(255,255,255,0.5)",
              marginBottom: 8,
              letterSpacing: "0.5px",
            }}
          >
            MEMBER SINCE
          </p>
          <p style={{ fontSize: 13, color: "#fff" }}>
            {user?.created_at
              ? new Date(user.created_at).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })
              : "Unknown"}
          </p>
        </div>

        {/* Danger Zone */}
        <div style={{ marginTop: 24 }}>
          <div
            style={{
              padding: 20,
              background: "rgba(255,80,80,0.05)",
              borderRadius: 16,
              border: `1px solid rgba(255,80,80,0.2)`,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 16,
              }}
            >
              <div>
                <h3
                  style={{
                    fontSize: 16,
                    fontWeight: 600,
                    color: "#ff8080",
                    marginBottom: 4,
                  }}
                >
                  Delete Account
                </h3>
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.5)" }}>
                  Permanently delete your account and all associated data. This
                  action cannot be undone.
                </p>
              </div>
              <button
                style={{
                  padding: "10px 24px",
                  background: "transparent",
                  border: "1px solid #ff5050",
                  borderRadius: 12,
                  color: "#ff8080",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  fontFamily: "'IBM Plex Mono', monospace",
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = "rgba(255,80,80,0.1)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = "transparent";
                }}
              >
                DELETE ACCOUNT
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
