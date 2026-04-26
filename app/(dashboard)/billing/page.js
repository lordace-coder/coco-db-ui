"use client";

import { useEffect, useState } from "react";
import { useBillingStore } from "@/store";
import { useAuth } from "@/contexts/AuthContext";
import { subscriptionApi, voucherApi } from "@/lib/api";

const LIME = "#c8ff00";
const DARK_BG = "#050505";
const BORDER = "rgba(255,255,255,0.06)";
const PAYMENTS_ENABLED = false;

export default function BillingPage() {
  const { plans, currentPlan, fetchPlans, fetchCurrentPlan, checkout, loading, checkoutLoading } = useBillingStore();
  const { user, loading: authLoading } = useAuth();

  // Use backend subscription as source of truth; fall back to user metadata
  const currentTier = currentPlan?.tier || user?.user_metadata?.tier || "free";
  const isActive = currentPlan?.is_active ?? true;
  const expiresAt = currentPlan?.expires_at;
  const isCancelled = currentPlan?.status === "cancelled";

  useEffect(() => {
    if (!authLoading) {
      fetchPlans().catch(console.error);
      fetchCurrentPlan().catch(console.error);
    }
  }, [authLoading, fetchPlans, fetchCurrentPlan]);

  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelMsg, setCancelMsg] = useState(null);
  const [voucherCode, setVoucherCode] = useState("");
  const [voucherLoading, setVoucherLoading] = useState(false);
  const [voucherMsg, setVoucherMsg] = useState(null);

  const handleUpgrade = async (tier) => {
    if (!PAYMENTS_ENABLED) return;
    try {
      const response = await checkout(tier);
      window.location.href = response.checkout_url;
    } catch (error) {
      console.error("Failed to start checkout:", error);
    }
  };

  const handleCancelRenewal = async () => {
    setCancelLoading(true);
    setCancelMsg(null);
    try {
      const res = await subscriptionApi.cancelRenewal();
      setCancelMsg({ type: "success", text: res.message });
      fetchCurrentPlan().catch(() => {});
    } catch (e) {
      setCancelMsg({ type: "error", text: e.message || "Failed to cancel renewal" });
    } finally {
      setCancelLoading(false);
    }
  };

  const handleResumeRenewal = async () => {
    setCancelLoading(true);
    setCancelMsg(null);
    try {
      const res = await subscriptionApi.resumeRenewal();
      setCancelMsg({ type: "success", text: res.message });
      fetchCurrentPlan().catch(() => {});
    } catch (e) {
      setCancelMsg({ type: "error", text: e.message || "Failed to resume renewal" });
    } finally {
      setCancelLoading(false);
    }
  };

  const handleRedeemVoucher = async (e) => {
    e.preventDefault();
    if (!voucherCode.trim()) return;
    setVoucherLoading(true);
    setVoucherMsg(null);
    try {
      const res = await voucherApi.redeem(voucherCode.trim());
      setVoucherMsg({ type: "success", text: res.message });
      setVoucherCode("");
      fetchCurrentPlan().catch(() => {});
    } catch (e) {
      setVoucherMsg({ type: "error", text: e.message || "Invalid voucher code" });
    } finally {
      setVoucherLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    return new Date(dateStr).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  };

  const getPlanFeatures = (plan) => {
    const features = {
      free: {
        color: "rgba(255,255,255,0.5)",
        gradient:
          "linear-gradient(135deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01))",
      },
      hobby: {
        color: LIME,
        gradient: `linear-gradient(135deg, ${LIME}08, transparent)`,
      },
      pro: {
        color: "#a855f7",
        gradient: "linear-gradient(135deg, rgba(168,85,247,0.08), transparent)",
      },
    };
    return features[plan.tier] || features.free;
  };

  const busy = checkoutLoading;

  if ((loading || authLoading) && plans.length === 0) {
    return (
      <div
        style={{
          background: DARK_BG,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "'IBM Plex Mono', monospace",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: 48,
              height: 48,
              border: `2px solid ${LIME}`,
              borderTopColor: "transparent",
              borderRadius: "50%",
              margin: "0 auto 16px",
              animation: "spin 1s linear infinite",
            }}
          />
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 13 }}>
            Loading plans...
          </p>
          <style>{`
            @keyframes spin {
              to { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </div>
    );
  }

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
            top: "15%",
            left: "-5%",
            width: "400px",
            height: "400px",
            background: `radial-gradient(circle, ${LIME}05 0%, transparent 70%)`,
            borderRadius: "50%",
            animation: "float 18s ease-in-out infinite",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "20%",
            right: "-10%",
            width: "500px",
            height: "500px",
            background: `radial-gradient(circle, ${LIME}08 0%, transparent 70%)`,
            borderRadius: "50%",
            animation: "float 22s ease-in-out infinite reverse",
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
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes glowPulse {
          0%, 100% { box-shadow: 0 0 5px ${LIME}20; }
          50% { box-shadow: 0 0 20px ${LIME}40; }
        }
        .plan-card {
          animation: slideIn 0.5s ease-out forwards;
          backdrop-filter: blur(10px);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .plan-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
        }
        .feature-item {
          animation: slideIn 0.3s ease-out;
        }
      `}</style>

      <div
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
                <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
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
                Billing & Plans
              </h1>
              <p
                style={{
                  color: "rgba(255,255,255,0.5)",
                  fontSize: 14,
                  marginTop: 8,
                }}
              >
                Manage your subscription and choose the perfect plan for your
                needs
              </p>
            </div>
          </div>
        </div>

        {/* Current Plan Card */}
        <div
          style={{
            marginBottom: 48,
            animation: "slideIn 0.5s ease-out 0.1s backwards",
          }}
        >
          <div
            style={{
              background: "rgba(10,10,10,0.6)",
              backdropFilter: "blur(20px)",
              borderRadius: 24,
              border: `1px solid ${BORDER}`,
              padding: "28px 32px",
              transition: "all 0.3s ease",
            }}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 20,
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    marginBottom: 12,
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      background: `${LIME}15`,
                      borderRadius: 12,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={LIME}
                      strokeWidth="1.5"
                    >
                      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h2 style={{ fontSize: 18, fontWeight: 600, color: "#fff" }}>
                    Current Plan
                  </h2>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    flexWrap: "wrap",
                  }}
                >
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      padding: "6px 16px",
                      background:
                        currentTier === "pro"
                          ? "rgba(168,85,247,0.15)"
                          : `${LIME}15`,
                      borderRadius: 20,
                      fontSize: 13,
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                      color: currentTier === "pro" ? "#a855f7" : LIME,
                    }}
                  >
                    {currentTier}
                  </span>
                  {currentTier === "free" && (
                    <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 13 }}>
                      Free forever • No credit card required
                    </span>
                  )}
                  {currentTier === "hobby" && (
                    <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 13 }}>
                      {isCancelled && expiresAt
                        ? `Cancelled — access until ${formatDate(expiresAt)}`
                        : expiresAt
                        ? `Renews ${formatDate(expiresAt)}`
                        : "Perfect for side projects"}
                    </span>
                  )}
                  {currentTier === "pro" && (
                    <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 13 }}>
                      {isCancelled && expiresAt
                        ? `Cancelled — access until ${formatDate(expiresAt)}`
                        : expiresAt
                        ? `Renews ${formatDate(expiresAt)}`
                        : "Maximum power for production"}
                    </span>
                  )}
                </div>
              </div>
              {currentTier !== "pro" && !isCancelled && (
                <button
                  onClick={() => handleUpgrade(currentTier === "free" ? "hobby" : "pro")}
                  disabled={busy || !PAYMENTS_ENABLED}
                  title={!PAYMENTS_ENABLED ? "Payments coming soon" : undefined}
                  style={{
                    padding: "12px 28px",
                    background: PAYMENTS_ENABLED ? LIME : "rgba(255,255,255,0.06)",
                    border: "none",
                    borderRadius: 12,
                    color: PAYMENTS_ENABLED ? "#080808" : "rgba(255,255,255,0.4)",
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: "0.5px",
                    cursor: busy || !PAYMENTS_ENABLED ? "not-allowed" : "pointer",
                    transition: "all 0.2s ease",
                    opacity: busy || !PAYMENTS_ENABLED ? 0.6 : 1,
                    fontFamily: "'IBM Plex Mono', monospace",
                  }}
                  onMouseEnter={(e) => { if (!busy && PAYMENTS_ENABLED) e.target.style.transform = "translateY(-2px)"; }}
                  onMouseLeave={(e) => { if (!busy && PAYMENTS_ENABLED) e.target.style.transform = "translateY(0)"; }}
                >
                  {!PAYMENTS_ENABLED ? "COMING SOON" : busy ? "OPENING CHECKOUT..." : "UPGRADE PLAN"}
                </button>
              )}
              {isCancelled && expiresAt && (
                <div style={{ fontSize: 12, color: "rgba(255,100,100,0.7)", textAlign: "right" }}>
                  Cancelled · expires {formatDate(expiresAt)}
                </div>
              )}
            </div>
          </div>

          {/* Cancel / Resume Renewal */}
          {currentTier !== "free" && (
            <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
              {!isCancelled ? (
                <button
                  onClick={handleCancelRenewal}
                  disabled={cancelLoading}
                  style={{
                    padding: "10px 20px",
                    background: "transparent",
                    border: "1px solid rgba(255,80,80,0.4)",
                    borderRadius: 10,
                    color: "rgba(255,100,100,0.8)",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: cancelLoading ? "not-allowed" : "pointer",
                    fontFamily: "'IBM Plex Mono', monospace",
                    opacity: cancelLoading ? 0.6 : 1,
                    alignSelf: "flex-start",
                  }}
                >
                  {cancelLoading ? "CANCELLING..." : "CANCEL RENEWAL"}
                </button>
              ) : (
                <button
                  onClick={handleResumeRenewal}
                  disabled={cancelLoading}
                  style={{
                    padding: "10px 20px",
                    background: "transparent",
                    border: `1px solid ${LIME}44`,
                    borderRadius: 10,
                    color: LIME,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: cancelLoading ? "not-allowed" : "pointer",
                    fontFamily: "'IBM Plex Mono', monospace",
                    opacity: cancelLoading ? 0.6 : 1,
                    alignSelf: "flex-start",
                  }}
                >
                  {cancelLoading ? "RESUMING..." : "RESUME RENEWAL"}
                </button>
              )}
              {cancelMsg && (
                <div style={{
                  fontSize: 12,
                  color: cancelMsg.type === "success" ? LIME : "rgba(255,100,100,0.8)",
                  padding: "6px 12px",
                  borderRadius: 8,
                  background: cancelMsg.type === "success" ? `${LIME}10` : "rgba(255,80,80,0.08)",
                }}>
                  {cancelMsg.text}
                </div>
              )}
            </div>
          )}

          {/* Voucher Code */}
          <div style={{ marginTop: 24 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1px", color: "rgba(255,255,255,0.35)", marginBottom: 10 }}>
              REDEEM VOUCHER CODE
            </div>
            <form onSubmit={handleRedeemVoucher} style={{ display: "flex", gap: 8, alignItems: "stretch" }}>
              <input
                type="text"
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                placeholder="XXXX-XXXX-XXXX"
                style={{
                  flex: 1,
                  padding: "10px 14px",
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 10,
                  color: "#fff",
                  fontSize: 13,
                  fontFamily: "'IBM Plex Mono', monospace",
                  letterSpacing: "1px",
                  outline: "none",
                }}
              />
              <button
                type="submit"
                disabled={voucherLoading || !voucherCode.trim()}
                style={{
                  padding: "10px 20px",
                  background: LIME,
                  border: "none",
                  borderRadius: 10,
                  color: "#080808",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: (voucherLoading || !voucherCode.trim()) ? "not-allowed" : "pointer",
                  fontFamily: "'IBM Plex Mono', monospace",
                  opacity: (voucherLoading || !voucherCode.trim()) ? 0.5 : 1,
                  whiteSpace: "nowrap",
                }}
              >
                {voucherLoading ? "APPLYING..." : "APPLY"}
              </button>
            </form>
            {voucherMsg && (
              <div style={{
                marginTop: 8,
                fontSize: 12,
                color: voucherMsg.type === "success" ? LIME : "rgba(255,100,100,0.8)",
                padding: "6px 12px",
                borderRadius: 8,
                background: voucherMsg.type === "success" ? `${LIME}10` : "rgba(255,80,80,0.08)",
              }}>
                {voucherMsg.text}
              </div>
            )}
          </div>
        </div>

        {/* Plans Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 24,
            marginBottom: 48,
          }}
        >
          {plans.map((plan, index) => {
            const planStyle = getPlanFeatures(plan);
            const isCurrent = currentTier === plan.tier;
            const isPro = plan.tier === "pro";

            return (
              <div
                key={plan.tier}
                className="plan-card"
                style={{
                  background: "rgba(10,10,10,0.6)",
                  backdropFilter: "blur(20px)",
                  borderRadius: 24,
                  border: `2px solid ${isCurrent ? LIME : BORDER}`,
                  padding: "28px",
                  position: "relative",
                  animation: `slideIn 0.5s ease-out ${0.2 + index * 0.1}s backwards`,
                }}
              >
                {isCurrent && (
                  <div
                    style={{
                      position: "absolute",
                      top: -1,
                      left: 24,
                      background: LIME,
                      padding: "6px 16px",
                      borderRadius: "0 0 12px 12px",
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: "1px",
                      color: "#080808",
                    }}
                  >
                    CURRENT PLAN
                  </div>
                )}

                {/* Plan Header */}
                <div style={{ marginBottom: 24 }}>
                  <h3
                    style={{
                      fontSize: 24,
                      fontWeight: 600,
                      color: "#fff",
                      textTransform: "capitalize",
                      marginBottom: 12,
                    }}
                  >
                    {plan.tier}
                  </h3>
                  <div style={{ marginBottom: 8 }}>
                    <span
                      style={{
                        fontSize: 36,
                        fontWeight: 700,
                        color: planStyle.color,
                      }}
                    >
                      {plan.price_formatted}
                    </span>
                    {plan.price > 0 && (
                      <span
                        style={{ color: "rgba(255,255,255,0.4)", fontSize: 14 }}
                      >
                        /month
                      </span>
                    )}
                  </div>
                  {plan.price === 0 && (
                    <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 12 }}>
                      No credit card required
                    </p>
                  )}
                </div>

                {/* Features List */}
                <div style={{ marginBottom: 28 }}>
                  <p
                    style={{
                      fontSize: 11,
                      letterSpacing: "1px",
                      color: "rgba(255,255,255,0.4)",
                      marginBottom: 16,
                      textTransform: "uppercase",
                    }}
                  >
                    WHAT'S INCLUDED
                  </p>
                  <ul
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 14,
                    }}
                  >
                    <li
                      className="feature-item"
                      style={{ display: "flex", alignItems: "center", gap: 12 }}
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke={planStyle.color}
                        strokeWidth="2"
                      >
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                      <span
                        style={{ color: "rgba(255,255,255,0.8)", fontSize: 13 }}
                      >
                        {plan.limits?.max_databases ?? "Unlimited"} databases
                      </span>
                    </li>
                    <li
                      className="feature-item"
                      style={{ display: "flex", alignItems: "center", gap: 12 }}
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke={planStyle.color}
                        strokeWidth="2"
                      >
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                      <span
                        style={{ color: "rgba(255,255,255,0.8)", fontSize: 13 }}
                      >
                        {plan.limits?.max_storage_mb == null
                          ? "Unlimited"
                          : plan.limits.max_storage_mb >= 1000
                            ? `${plan.limits.max_storage_mb / 1000} GB`
                            : `${plan.limits.max_storage_mb} MB`}{" "}
                        storage per database
                      </span>
                    </li>
                    <li
                      className="feature-item"
                      style={{ display: "flex", alignItems: "center", gap: 12 }}
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke={planStyle.color}
                        strokeWidth="2"
                      >
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                      <span
                        style={{ color: "rgba(255,255,255,0.8)", fontSize: 13 }}
                      >
                        {plan.limits?.max_connections ?? "Unlimited"}{" "}
                        connections per database
                      </span>
                    </li>
                    <li
                      className="feature-item"
                      style={{ display: "flex", alignItems: "center", gap: 12 }}
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke={planStyle.color}
                        strokeWidth="2"
                      >
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                      <span
                        style={{ color: "rgba(255,255,255,0.8)", fontSize: 13 }}
                      >
                        {plan.limits?.max_rows_per_table == null ||
                        plan.limits.max_rows_per_table === -1
                          ? "Unlimited"
                          : plan.limits.max_rows_per_table.toLocaleString()}{" "}
                        rows per table
                      </span>
                    </li>
                    <li
                      className="feature-item"
                      style={{ display: "flex", alignItems: "center", gap: 12 }}
                    >
                      {plan.limits?.backup_retention_days > 0 ? (
                        <>
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke={planStyle.color}
                            strokeWidth="2"
                          >
                            <path d="M5 13l4 4L19 7" />
                          </svg>
                          <span
                            style={{
                              color: "rgba(255,255,255,0.8)",
                              fontSize: 13,
                            }}
                          >
                            {plan.limits.backup_retention_days} day backup
                            retention
                          </span>
                        </>
                      ) : (
                        <>
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="rgba(255,255,255,0.3)"
                            strokeWidth="2"
                          >
                            <path d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          <span
                            style={{
                              color: "rgba(255,255,255,0.5)",
                              fontSize: 13,
                            }}
                          >
                            No automated backups
                          </span>
                        </>
                      )}
                    </li>
                    <li
                      className="feature-item"
                      style={{ display: "flex", alignItems: "center", gap: 12 }}
                    >
                      {plan.features?.custom_extensions ? (
                        <>
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke={planStyle.color}
                            strokeWidth="2"
                          >
                            <path d="M5 13l4 4L19 7" />
                          </svg>
                          <span
                            style={{
                              color: "rgba(255,255,255,0.8)",
                              fontSize: 13,
                            }}
                          >
                            Custom PostgreSQL extensions
                          </span>
                        </>
                      ) : (
                        <>
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="rgba(255,255,255,0.3)"
                            strokeWidth="2"
                          >
                            <path d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          <span
                            style={{
                              color: "rgba(255,255,255,0.5)",
                              fontSize: 13,
                            }}
                          >
                            No custom extensions
                          </span>
                        </>
                      )}
                    </li>

                    {/* Redis row */}
                    <li
                      className="feature-item"
                      style={{ display: "flex", alignItems: "center", gap: 12 }}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={planStyle.color} strokeWidth="2">
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                      <span style={{ color: "rgba(255,255,255,0.8)", fontSize: 13 }}>
                        {plan.limits?.redis_instances ?? 1} Redis instance{(plan.limits?.redis_instances ?? 1) > 1 ? "s" : ""}{" "}
                        · {
                          plan.limits?.redis_memory_mb == null ? "∞"
                          : plan.limits.redis_memory_mb >= 1024
                            ? `${plan.limits.redis_memory_mb / 1024} GB`
                            : `${plan.limits.redis_memory_mb} MB`
                        } memory
                        {plan.limits?.redis_persistence
                          ? ` · ${plan.tier === "pro" ? "RDB+AOF" : "RDB"} persistence`
                          : " · in-memory only"}
                      </span>
                    </li>
                  </ul>
                </div>

                {/* Action Button */}
                {!isCurrent && plan.tier !== "free" && (
                  <button
                    onClick={() => handleUpgrade(plan.tier)}
                    disabled={busy || !PAYMENTS_ENABLED}
                    title={!PAYMENTS_ENABLED ? "Payments coming soon" : undefined}
                    style={{
                      width: "100%",
                      padding: "12px",
                      background: !PAYMENTS_ENABLED
                        ? "rgba(255,255,255,0.04)"
                        : isPro
                          ? "linear-gradient(135deg, #a855f7, #7c3aed)"
                          : LIME,
                      border: !PAYMENTS_ENABLED ? `1px solid ${BORDER}` : "none",
                      borderRadius: 12,
                      color: !PAYMENTS_ENABLED
                        ? "rgba(255,255,255,0.4)"
                        : isPro
                          ? "#fff"
                          : "#080808",
                      fontSize: 13,
                      fontWeight: 700,
                      letterSpacing: "0.5px",
                      cursor: busy || !PAYMENTS_ENABLED ? "not-allowed" : "pointer",
                      transition: "all 0.2s ease",
                      opacity: busy || !PAYMENTS_ENABLED ? 0.6 : 1,
                      fontFamily: "'IBM Plex Mono', monospace",
                    }}
                    onMouseEnter={(e) => { if (!busy && PAYMENTS_ENABLED) e.target.style.transform = "translateY(-2px)"; }}
                    onMouseLeave={(e) => { if (!busy && PAYMENTS_ENABLED) e.target.style.transform = "translateY(0)"; }}
                  >
                    {!PAYMENTS_ENABLED
                      ? "COMING SOON"
                      : busy
                        ? "OPENING CHECKOUT..."
                        : `UPGRADE TO ${plan.tier.toUpperCase()}`}
                  </button>
                )}

                {isCurrent && (
                  <div
                    style={{
                      width: "100%",
                      padding: "12px",
                      background: "rgba(255,255,255,0.03)",
                      border: `1px solid ${BORDER}`,
                      borderRadius: 12,
                      textAlign: "center",
                      color: "rgba(255,255,255,0.5)",
                      fontSize: 13,
                      fontWeight: 500,
                    }}
                  >
                    CURRENT PLAN
                  </div>
                )}

                {!isCurrent && plan.tier === "free" && (
                  <div
                    style={{
                      width: "100%",
                      padding: "12px",
                      background: "rgba(255,255,255,0.02)",
                      border: `1px solid ${BORDER}`,
                      borderRadius: 12,
                      textAlign: "center",
                      color: "rgba(255,255,255,0.4)",
                      fontSize: 13,
                    }}
                  >
                    FREE FOREVER
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* FAQ Section */}
        <div
          style={{
            animation: "slideIn 0.5s ease-out 0.4s backwards",
          }}
        >
          <div
            style={{
              background: "rgba(10,10,10,0.6)",
              backdropFilter: "blur(20px)",
              borderRadius: 24,
              border: `1px solid ${BORDER}`,
              padding: "32px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                marginBottom: 28,
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  background: `${LIME}15`,
                  borderRadius: 12,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={LIME}
                  strokeWidth="1.5"
                >
                  <path d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 style={{ fontSize: 20, fontWeight: 600, color: "#fff" }}>
                Frequently Asked Questions
              </h2>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
              <div>
                <h3
                  style={{
                    fontSize: 16,
                    fontWeight: 600,
                    color: "#fff",
                    marginBottom: 8,
                  }}
                >
                  Can I cancel anytime?
                </h3>
                <p
                  style={{
                    fontSize: 13,
                    color: "rgba(255,255,255,0.6)",
                    lineHeight: 1.6,
                  }}
                >
                  Yes, you can cancel your subscription at any time. Your plan
                  will remain active until the end of the billing period, and
                  you won't be charged again.
                </p>
              </div>

              <div>
                <h3
                  style={{
                    fontSize: 16,
                    fontWeight: 600,
                    color: "#fff",
                    marginBottom: 8,
                  }}
                >
                  What happens to my data if I downgrade?
                </h3>
                <p
                  style={{
                    fontSize: 13,
                    color: "rgba(255,255,255,0.6)",
                    lineHeight: 1.6,
                  }}
                >
                  Your data remains safe. If you exceed the new plan's limits,
                  you won't be able to add more data until you're within limits
                  or upgrade again. No data will be deleted.
                </p>
              </div>

              <div>
                <h3
                  style={{
                    fontSize: 16,
                    fontWeight: 600,
                    color: "#fff",
                    marginBottom: 8,
                  }}
                >
                  Do you offer refunds?
                </h3>
                <p
                  style={{
                    fontSize: 13,
                    color: "rgba(255,255,255,0.6)",
                    lineHeight: 1.6,
                  }}
                >
                  We offer a 7-day money-back guarantee for first-time
                  subscribers. If you're not satisfied, contact our support team
                  for a full refund.
                </p>
              </div>

              <div>
                <h3
                  style={{
                    fontSize: 16,
                    fontWeight: 600,
                    color: "#fff",
                    marginBottom: 8,
                  }}
                >
                  Can I switch between plans?
                </h3>
                <p
                  style={{
                    fontSize: 13,
                    color: "rgba(255,255,255,0.6)",
                    lineHeight: 1.6,
                  }}
                >
                  Absolutely! You can upgrade or downgrade your plan at any
                  time. Changes take effect immediately, and we'll prorate the
                  difference.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
