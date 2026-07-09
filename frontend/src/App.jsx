import { useState, useEffect } from "react";
import {
  PieChart, Pie, Cell, Tooltip, Legend,
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, ResponsiveContainer,
} from "recharts";
import axios from "axios";
import {
  ShieldCheck,
  Crown,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  BarChart3,
  Lightbulb,
  Zap,
  CreditCard,
  FlaskConical,
  Bot,
  TrendingUp,
  ClipboardList,
  AlertOctagon,
  Smartphone,
  Lock,
  Megaphone,
  Ban,
  Loader2,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  Check
} from "lucide-react";
import { useProfile, ProfileSetup, TransactionHistory } from "./UserProfile.jsx";
import { QRPayment } from "./QRPayment.jsx";
import FaultyTerminal from "./components/react-bits/FaultyTerminal";
import BorderGlow from "./components/react-bits/BorderGlow";

const COLORS = ["#00C49F", "#FFBB28", "#FF4444"];
const API = "http://localhost:8000";

const USERS = {
  admin: { password: "admin123", role: "admin", name: "Admin User" },
  analyst: { password: "analyst123", role: "analyst", name: "Fraud Analyst" },
};

const STATIC_METRICS = {
  metrics_source: "static",
  models: {
    LogisticRegression: {
      accuracy: 0.9634,
      precision: 0.8900,
      recall: 0.8100,
      f1_score: 0.8500,
      roc_auc: 0.9634,
      inference_time_ms: 0.112
    },
    RandomForest: {
      accuracy: 0.9607,
      precision: 0.9300,
      recall: 0.8500,
      f1_score: 0.8900,
      roc_auc: 0.9607,
      inference_time_ms: 7.751
    },
    XGBoost: {
      accuracy: 0.9794,
      precision: 0.9500,
      recall: 0.9000,
      f1_score: 0.9200,
      roc_auc: 0.9794,
      inference_time_ms: 0.459
    }
  }
};

const randomTxn = () => {
  const v = () => +(Math.random() * 4 - 2).toFixed(4);
  const amount = +(Math.random() * 8000 + 100).toFixed(2);
  const hour = Math.floor(Math.random() * 24);
  return {
    V1: v(), V2: v(), V3: v(), V4: v(), V5: v(), V6: v(), V7: v(),
    V8: v(), V9: v(), V10: v(), V11: v(), V12: v(), V13: v(), V14: v(),
    V15: v(), V16: v(), V17: v(), V18: v(), V19: v(), V20: v(), V21: v(),
    V22: v(), V23: v(), V24: v(), V25: v(), V26: v(), V27: v(), V28: v(),
    amount_log: +Math.log1p(amount).toFixed(4),
    amount_zscore: +((amount - 88) / 250).toFixed(4),
    is_high_amount: amount > 4750 ? 1 : 0,
    hour,
    is_night: hour < 6 || hour >= 22 ? 1 : 0,
    _amount: amount
  };
};

const badgeColor = a => a === "ALLOW" ? "#00C49F" : a === "CHALLENGE" ? "#FFBB28" : "#FF4444";

// ── REASON CODE ENGINE ────────────────────────────────────
const getReasonCodes = (amount, hour, is_night, prob) => {
  const reasons = [];
  if (amount > 4750) reasons.push({ code: "HIGH_AMOUNT", label: "Very large transaction amount" });
  if (is_night == 1) reasons.push({ code: "NIGHT_TRANSACTION", label: "Transaction at unusual hours" });
  if (amount > 2000) reasons.push({ code: "NEW_BENEFICIARY", label: "First time paying this amount range" });
  if (prob > 0.5) reasons.push({ code: "ML_FLAGGED", label: "ML model detected fraud pattern" });
  if (hour >= 0 && hour < 5) reasons.push({ code: "LATE_NIGHT", label: "Transaction between midnight and 5am" });
  return reasons;
};

const getActionPlan = (action, reasons, amount) => {
  if (action === "ALLOW") return {
    color: "#00C49F",
    icon: <CheckCircle2 size={32} color="#00C49F" />,
    title: "Payment Looks Safe",
    subtitle: "No suspicious activity detected",
    actions: [{ label: "Proceed to Pay", primary: true }, { label: "Cancel", primary: false }]
  };
  if (action === "CHALLENGE") {
    const hasAmountDeviation = reasons.find(r => r.code === "HIGH_AMOUNT");
    return {
      color: "#FFBB28",
      icon: <AlertTriangle size={32} color="#FFBB28" />,
      title: "Unusual Activity Detected",
      subtitle: "Please verify before proceeding",
      tip: hasAmountDeviation
        ? `Consider sending ₹1 as a test payment first to verify the recipient.`
        : `Double check the UPI ID before sending.`,
      actions: [
        { label: "Send ₹1 Test First", primary: true },
        { label: "Proceed Anyway", primary: false },
        { label: "Cancel Payment", primary: false }
      ]
    };
  }
  return {
    color: "#FF4444",
    icon: <AlertOctagon size={32} color="#FF4444" />,
    title: "HIGH RISK — Do Not Pay",
    subtitle: "Our ML model flagged this as likely fraud",
    tip: "This transaction matches known fraud patterns. We recommend cancelling.",
    actions: [
      { label: "Cancel Payment", primary: true },
      { label: "Secure My Account", primary: false },
      { label: "Report Fraud", primary: false },
      { label: "Proceed at Own Risk", primary: false }
    ]
  };
};

const openRazorpay = (amount, upiId, name) => {
  const options = {
    key: "rzp_test_T50IgpVABWIDzE",
    amount: Math.round(amount * 100),
    currency: "INR",
    name: "UPI Fraud Detection Demo",
    description: `Payment to ${upiId}`,
    handler: function (response) {
      alert("Test Payment Successful!\nPayment ID: " + response.razorpay_payment_id);
    },
    prefill: {
      name: name || "Test User",
      email: "test@example.com",
      contact: "9999999999"
    },
    theme: { color: "#3b82f6" }
  };
  const rzp = new window.Razorpay(options);
  rzp.open();
};

// ── LOGIN ─────────────────────────────────────────────────
function LoginPage({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = () => {
    setLoading(true); setError("");
    setTimeout(() => {
      const user = USERS[username.toLowerCase()];
      if (user && user.password === password) {
        onLogin({ username: username.toLowerCase(), ...user });
      } else { setError("Invalid username or password"); }
      setLoading(false);
    }, 800);
  };

  return (
    <div style={{
      position: "relative", minHeight: "100vh", display: "flex",
      alignItems: "center", justifyContent: "center", overflow: "hidden"
    }}>
      <div style={{ width: 420, padding: 16, zIndex: 1 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ color: "#60a5fa", display: "inline-flex", marginBottom: 12 }}>
            <ShieldCheck size={48} />
          </div>
          <h1 style={{ color: "#60a5fa", margin: 0, fontSize: 24, fontWeight: 700, letterSpacing: "-0.5px" }}>UPI Fraud Detection</h1>
          <p style={{ color: "#64748b", margin: "6px 0 0", fontSize: 13, fontFamily: "'JetBrains Mono', monospace" }}>Secure Access Portal</p>
        </div>

        <BorderGlow
          edgeSensitivity={30}
          glowColor="210 100 65"
          backgroundColor="#0d1526"
          borderRadius={16}
          glowRadius={35}
          glowIntensity={1.0}
          colors={['#3B82F6', '#60A5FA', '#93C5FD']}
        >
          <div style={{ padding: 32 }}>
            <h3 style={{ color: "white", marginBottom: 24, textAlign: "center", fontSize: 18, fontWeight: 600 }}>Sign In</h3>
            {[["Username", username, setUsername, "text", "admin or analyst"],
            ["Password", password, setPassword, "password", "Enter password"]].map(([label, val, setter, type, ph]) => (
              <div key={label} style={{ marginBottom: 18 }}>
                <label className="field-label">{label}</label>
                <input type={type} value={val} placeholder={ph}
                  onChange={e => setter(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleLogin()}
                  className="field-input" />
              </div>
            ))}
            {error && (
              <div style={{
                background: "rgba(255,68,68,0.1)", border: "1px solid #FF4444",
                borderRadius: 8, padding: "10px 14px", color: "#FF4444", fontSize: 13, marginBottom: 18, display: "flex", alignItems: "center", gap: 6
              }}>
                <AlertOctagon size={16} />
                <span>{error}</span>
              </div>
            )}
            <button onClick={handleLogin} disabled={loading} className="btn-pill"
              style={{ width: "100%", padding: 12, fontSize: 14 }}>
              {loading ? (
                <>
                  <Loader2 size={16} className="spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>

            <div style={{
              marginTop: 24, padding: 16, background: "rgba(6,11,20,0.5)",
              borderRadius: 8, border: "1px solid rgba(255,255,255,0.05)"
            }}>
              <div className="label-caps" style={{ marginBottom: 8 }}>Demo Credentials:</div>
              <div style={{ display: "flex", gap: 8 }}>
                {[["Admin", "admin", "admin123", "rgba(59,130,246,0.2)", <Crown size={12} />],
                ["Analyst", "analyst", "analyst123", "rgba(52,211,153,0.2)", <Search size={12} />]].map(([label, u, p, border, icon]) => (
                  <div key={u} onClick={() => { setUsername(u); setPassword(p); }}
                    style={{
                      flex: 1, background: "#0d1526", borderRadius: 6, padding: "8px 10px",
                      cursor: "pointer", border: `1px solid ${border}`, transition: "all 0.2s"
                    }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)"}
                    onMouseLeave={e => e.currentTarget.style.borderColor = border}>
                    <div style={{ color: "#60a5fa", fontSize: 11, fontWeight: "bold", display: "flex", alignItems: "center", gap: 4 }}>
                      {icon}
                      <span>{label}</span>
                    </div>
                    <div style={{ color: "#64748b", fontSize: 10, fontFamily: "monospace", marginTop: 2 }}>{u} / {p}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </BorderGlow>
      </div>
    </div>
  );
}

// ── PAY TAB ───────────────────────────────────────────────
function PayTab() {
  const { addTransaction, getUserRisk } = useProfile();
  const [step, setStep] = useState("form");
  const [form, setForm] = useState({ upiId: "", name: "", amount: "", note: "", hour: new Date().getHours(), is_night: 0 });
  const [result, setResult] = useState(null);
  const [scanProgress, setScanProgress] = useState(0);

  const handlePay = async () => {
    if (!form.upiId || !form.amount) return;
    setStep("scanning");
    setScanProgress(0);

    const prog = setInterval(() => {
      setScanProgress(p => {
        if (p >= 90) { clearInterval(prog); return 90; }
        return p + 15;
      });
    }, 200);

    try {
      const v = () => +(Math.random() * 4 - 2).toFixed(4);
      const amount = +form.amount;
      const { data } = await axios.post(`${API}/predict`, {
        V1: v(), V2: v(), V3: v(), V4: v(), V5: v(), V6: v(), V7: v(),
        V8: v(), V9: v(), V10: v(), V11: v(), V12: v(), V13: v(), V14: v(),
        V15: v(), V16: v(), V17: v(), V18: v(), V19: v(), V20: v(), V21: v(),
        V22: v(), V23: v(), V24: v(), V25: v(), V26: v(), V27: v(), V28: v(),
        amount_log: +Math.log1p(amount).toFixed(4),
        amount_zscore: +((amount - 88) / 250).toFixed(4),
        is_high_amount: amount > 4750 ? 1 : 0,
        hour: +form.hour, is_night: +form.is_night,
      });

      clearInterval(prog);
      setScanProgress(100);
      const userRisk = getUserRisk(amount);
      const reasons = getReasonCodes(amount, form.hour, form.is_night, data.fraud_probability);
      if (!userRisk.isNew && userRisk.deviation > 2) {
        reasons.push({ code: "AMOUNT_DEVIATION", label: `Way above your usual amount (avg: ₹${userRisk.avg})` });
      }
      const actionPlan = getActionPlan(data.action, reasons, amount);

      setTimeout(() => {
        const txnData = { ...data, reasons, actionPlan, amount, upiId: form.upiId, name: form.name };
        addTransaction(txnData);
        setResult(txnData);
        setStep("result");
      }, 500);
    } catch (e) {
      clearInterval(prog);
      setStep("form");
      alert("API not reachable. Make sure FastAPI is running.");
    }
  };

  const reset = () => { setStep("form"); setResult(null); setForm({ upiId: "", name: "", amount: "", note: "", hour: new Date().getHours(), is_night: 0 }); };

  return (
    <div style={{ maxWidth: 480, margin: "0 auto" }}>
      {step === "form" && (
        <BorderGlow
          edgeSensitivity={20}
          glowColor="210 50 40"
          backgroundColor="#0d1526"
          borderRadius={16}
          glowRadius={25}
          glowIntensity={0.5}
          colors={['#3B82F6', '#60A5FA', '#93C5FD']}
        >
          <div style={{ padding: 28 }}>
            <h3 style={{ color: "#60a5fa", marginBottom: 4, textAlign: "center", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <CreditCard size={18} />
              <span>Send Money</span>
            </h3>
            <p style={{ color: "#64748b", fontSize: 12, textAlign: "center", marginBottom: 24 }}>
              Our AI scans the transaction before you pay
            </p>

            <div style={{ marginBottom: 16 }}>
              <label className="field-label">Recipient UPI ID</label>
              <input value={form.upiId} placeholder="example@upi"
                onChange={e => setForm(p => ({ ...p, upiId: e.target.value }))}
                className="field-input" />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label className="field-label">Recipient Name (optional)</label>
              <input value={form.name} placeholder="John Doe"
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                className="field-input" />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label className="field-label">Amount (₹)</label>
              <input type="number" value={form.amount} placeholder="Enter amount"
                onChange={e => setForm(p => ({ ...p, amount: e.target.value }))}
                className="field-input" style={{ fontSize: 18, fontWeight: "bold" }} />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label className="field-label">Note (optional)</label>
              <input value={form.note} placeholder="Rent, groceries..."
                onChange={e => setForm(p => ({ ...p, note: e.target.value }))}
                className="field-input" />
            </div>

            <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
              <div style={{ flex: 1 }}>
                <label className="field-label">Hour</label>
                <input type="number" value={form.hour} min={0} max={23}
                  onChange={e => setForm(p => ({ ...p, hour: e.target.value }))}
                  className="field-input" />
              </div>
              <div style={{ flex: 1 }}>
                <label className="field-label">Night?</label>
                <select value={form.is_night} onChange={e => setForm(p => ({ ...p, is_night: e.target.value }))}
                  className="field-input" style={{ padding: "10px" }}>
                  <option value={0}>No</option>
                  <option value={1}>Yes</option>
                </select>
              </div>
            </div>

            <button onClick={handlePay} disabled={!form.upiId || !form.amount}
              className="btn-pill"
              style={{ width: "100%", padding: 14, fontSize: 14 }}>
              <Search size={16} />
              <span>Scan & Check Before Paying</span>
            </button>

            <p style={{ color: "#64748b", fontSize: 11, textAlign: "center", marginTop: 14, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
              <ShieldCheck size={12} />
              <span>AI fraud scan runs before your payment is processed</span>
            </p>
          </div>
        </BorderGlow>
      )}

      {step === "scanning" && (
        <BorderGlow
          edgeSensitivity={30}
          glowColor="210 100 50"
          backgroundColor="#0d1526"
          borderRadius={16}
          glowRadius={30}
          glowIntensity={0.5}
          colors={['#3B82F6', '#60A5FA', '#93C5FD']}
        >
          <div style={{ padding: 40, textAlign: "center" }}>
            <div style={{ color: "#60a5fa", display: "inline-flex", marginBottom: 16 }}>
              <Search size={48} />
            </div>
            <h3 style={{ color: "#60a5fa", marginBottom: 8, fontSize: 16 }}>Scanning Transaction</h3>
            <p style={{ color: "#64748b", fontSize: 13, marginBottom: 24 }}>AI is analyzing this payment for fraud signals...</p>

            <div className="progress-track" style={{ marginBottom: 20 }}>
              <div className="progress-fill" style={{ width: `${scanProgress}%` }} />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, textAlign: "left" }}>
              {[["Checking transaction velocity", scanProgress > 15],
              ["Analyzing amount patterns", scanProgress > 35],
              ["Running XGBoost model", scanProgress > 55],
              ["Computing risk score", scanProgress > 75],
              ["Generating reason codes", scanProgress > 90]].map(([text, done]) => (
                <div key={text} className="scan-step" style={{ color: done ? "#00C49F" : "#334155", display: "flex", alignItems: "center", gap: 8 }}>
                  {done ? <CheckCircle2 size={14} color="#00C49F" /> : <Loader2 size={14} className="spin" color="#334155" />}
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>
        </BorderGlow>
      )}

      {step === "result" && result && (
        <BorderGlow
          edgeSensitivity={30}
          glowColor={result.actionPlan.color === "#00C49F" ? "160 84 39" : result.actionPlan.color === "#FFBB28" ? "45 93 47" : "0 84 60"}
          backgroundColor="#0d1526"
          borderRadius={16}
          glowRadius={35}
          glowIntensity={0.8}
          colors={result.actionPlan.color === "#00C49F" ? ['#00C49F', '#00E5B9', '#3B82F6'] : result.actionPlan.color === "#FFBB28" ? ['#FFBB28', '#FFD369', '#3B82F6'] : ['#FF4444', '#FF6B6B', '#3B82F6']}
        >
          <div style={{ padding: 28 }}>
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{ display: "inline-flex", marginBottom: 8 }}>{result.actionPlan.icon}</div>
              <h2 style={{ color: result.actionPlan.color, margin: "8px 0 4px", fontSize: 20, fontWeight: 600 }}>{result.actionPlan.title}</h2>
              <p style={{ color: "#64748b", fontSize: 13, margin: 0 }}>{result.actionPlan.subtitle}</p>
            </div>

            <div style={{ background: "rgba(6,11,20,0.5)", borderRadius: 10, padding: 16, marginBottom: 16, border: "1px solid rgba(255,255,255,0.03)" }}>
              <div className="label-caps" style={{ marginBottom: 10 }}>Transaction Summary</div>
              {[["To", result.upiId + (result.name ? ` (${result.name})` : "")],
              ["Amount", `₹${result.amount}`],
              ["Risk Score", `${result.risk_score}/100`],
              ["Risk Level", result.risk_level],
              ["Fraud Probability", `${(result.fraud_probability * 100).toFixed(1)}%`]].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid rgba(255,255,255,0.03)", fontSize: 13 }}>
                  <span style={{ color: "#64748b" }}>{k}</span>
                  <span style={{ color: k === "Risk Level" ? badgeColor(result.action) : "white", fontWeight: "bold" }}>{v}</span>
                </div>
              ))}
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#64748b", marginBottom: 6 }}>
                <span>Risk Score</span>
                <span style={{ color: result.actionPlan.color }}>{result.risk_score}/100</span>
              </div>
              <div className="progress-track">
                <div style={{ width: `${result.risk_score}%`, height: "100%", borderRadius: 6, background: result.actionPlan.color, transition: "width 0.8s ease" }} />
              </div>
            </div>

            {result.reasons.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <div className="label-caps" style={{ marginBottom: 8 }}>Why Flagged</div>
                {result.reasons.map(r => (
                  <div key={r.code} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", background: "rgba(6,11,20,0.3)", border: "1px solid rgba(255,255,255,0.03)", borderRadius: 6, marginBottom: 6, fontSize: 12 }}>
                    <AlertTriangle size={14} color="#FF4444" />
                    <span style={{ color: "#e2e8f0" }}>{r.label}</span>
                    <span style={{ marginLeft: "auto", color: "#64748b", fontSize: 10, background: "#111d33", padding: "2px 6px", borderRadius: 4, fontFamily: "monospace" }}>{r.code}</span>
                  </div>
                ))}
              </div>
            )}

            {result.actionPlan.tip && (
              <div style={{ background: `${result.actionPlan.color}15`, border: `1px solid ${result.actionPlan.color}35`, borderRadius: 8, padding: 12, marginBottom: 20, fontSize: 13, color: result.actionPlan.color }}>
                <Lightbulb size={14} style={{ marginRight: 4, display: "inline" }} />
                <span>{result.actionPlan.tip}</span>
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {result.actionPlan.actions.map((action, i) => {
                const isProceed = action.label.includes("Proceed") || action.label.includes("Send");
                const icon = action.label.includes("Proceed") ? <CreditCard size={14} /> : action.label.includes("Send") ? <FlaskConical size={14} /> : action.label.includes("Cancel") ? <Ban size={14} /> : <Lock size={14} />;
                return (
                  <button
                    key={i}
                    onClick={() => {
                      if (action.label.includes("Proceed")) {
                        openRazorpay(result.amount, result.upiId, result.name);
                      } else if (action.label.includes("Send")) {
                        openRazorpay(1, result.upiId, result.name);
                      } else {
                        reset();
                      }
                    }}
                    className={action.primary ? "btn-pill" : "btn btn-ghost"}
                    style={{
                      width: "100%",
                      padding: 12,
                      background: action.primary ? result.actionPlan.color : "#111d33",
                      color: "white",
                      border: action.primary ? "none" : "1px solid rgba(255,255,255,0.07)",
                      borderRadius: action.primary ? "999px" : "999px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6
                    }}
                  >
                    {icon}
                    <span>{action.label}</span>
                  </button>
                );
              })}
            </div>

            <QRPayment amount={result.amount} upiId={result.upiId} name={result.name} riskResult={result} />

            <button onClick={reset} className="btn btn-ghost" style={{ width: "100%", marginTop: 12, padding: 10, fontSize: 12, borderRadius: "999px" }}>
              ← Start New Payment
            </button>
          </div>
        </BorderGlow>
      )}
    </div>
  );
}

// ── STATUS BADGES ─────────────────────────────────────────
function StatusBadge({ label, ok }) {
  const state = ok === null ? "checking" : ok ? "up" : "down";
  const borderColor = state === "up" ? "rgba(0, 196, 159, 0.4)" : state === "down" ? "rgba(255, 68, 68, 0.4)" : "rgba(255, 187, 40, 0.4)";
  const textColor = state === "up" ? "#00C49F" : state === "down" ? "#FF4444" : "#FFBB28";
  const glowDotColor = state === "up" ? "#00C49F" : state === "down" ? "#FF4444" : "#FFBB28";
  const textValue = state === "up" ? "Online" : state === "down" ? "Offline" : "Checking";

  return (
    <div style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      padding: "6px 14px",
      borderRadius: "20px",
      border: `1px solid ${borderColor}`,
      color: textColor,
      fontSize: "11px",
      fontWeight: "600",
      fontFamily: "'Inter', sans-serif",
      textTransform: "uppercase",
      letterSpacing: "0.08em",
      background: "rgba(13, 21, 38, 0.6)"
    }}>
      <span>{label}:</span>
      <span className="pulse-glow-dot" style={{ backgroundColor: glowDotColor, boxShadow: `0 0 8px ${glowDotColor}` }} />
      <span style={{ fontWeight: "700" }}>{textValue}</span>
    </div>
  );
}

// ── DASHBOARD ─────────────────────────────────────────────
function Dashboard({ user, onLogout }) {
  const isAdmin = user.role === "admin";
  const [txns, setTxns] = useState([]);
  const [stats, setStats] = useState({ ALLOW: 0, CHALLENGE: 0, BLOCK: 0 });
  const [statsAtHourStart, setStatsAtHourStart] = useState({ ALLOW: 0, CHALLENGE: 0, BLOCK: 0 });
  const [tab, setTab] = useState("live");
  const [filter, setFilter] = useState(isAdmin ? "ALL" : "BLOCK");
  const [selected, setSelected] = useState(null);
  const [alert, setAlert] = useState(null);
  const [trendData, setTrendData] = useState([]);
  const [form, setForm] = useState({ amount: 1000, hour: 12, is_night: 0 });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [testProgress, setTestProgress] = useState(0);
  const [counter, setCounter] = useState(0);
  const [health, setHealth] = useState({ backend: null, model: null, modelName: "" });
  const [apiOk, setApiOk] = useState(null);
  const [modelStats, setModelStats] = useState(STATIC_METRICS);

  // System health: poll the real /health endpoint.
  useEffect(() => {
    const checkHealth = async () => {
      try {
        const { data } = await axios.get(`${API}/health`, { timeout: 4000 });
        setHealth({ backend: true, model: !!data.model_loaded, modelName: data.active_model || "" });
      } catch (e) {
        setHealth({ backend: false, model: false, modelName: "" });
      }
    };
    checkHealth();
    const iv = setInterval(checkHealth, 8000);
    return () => clearInterval(iv);
  }, []);

  // Model performance stats for the Models tab (strictly static as requested).
  useEffect(() => {
    setModelStats(STATIC_METRICS);
  }, []);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const txn = randomTxn();
        const { data } = await axios.post(`${API}/predict`, txn);
        setApiOk(true);
        const entry = {
          id: "TXN" + Math.floor(Math.random() * 99999).toString().padStart(5, "0"),
          amount: txn._amount, time: new Date().toLocaleTimeString(),
          hour: txn.hour,
          prob: data.fraud_probability, action: data.action,
          risk: data.risk_level, score: data.risk_score,
        };
        setTxns(prev => [entry, ...prev].slice(0, 200));
        setStats(prev => ({ ...prev, [data.action]: (prev[data.action] || 0) + 1 }));
        setCounter(c => c + 1);
        if (data.action === "BLOCK") { setAlert(entry); setTimeout(() => setAlert(null), 4000); }
        setTrendData(prev => [...prev.slice(-29), {
          time: new Date().toLocaleTimeString(),
          probability: +(data.fraud_probability * 100).toFixed(2),
        }]);
      } catch (e) { setApiOk(false); }
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  // Snapshot stats every hour so KPI cards can show a real "since last hour" delta.
  useEffect(() => {
    const iv = setInterval(() => setStatsAtHourStart(stats), 60 * 60 * 1000);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTest = async () => {
    setLoading(true); setResult(null); setTestProgress(0);
    const prog = setInterval(() => {
      setTestProgress(p => (p >= 90 ? (clearInterval(prog), 90) : p + 12));
    }, 180);
    try {
      const v = () => +(Math.random() * 4 - 2).toFixed(4);
      const amount = +form.amount;
      const { data } = await axios.post(`${API}/predict`, {
        V1: v(), V2: v(), V3: v(), V4: v(), V5: v(), V6: v(), V7: v(),
        V8: v(), V9: v(), V10: v(), V11: v(), V12: v(), V13: v(), V14: v(),
        V15: v(), V16: v(), V17: v(), V18: v(), V19: v(), V20: v(), V21: v(),
        V22: v(), V23: v(), V24: v(), V25: v(), V26: v(), V27: v(), V28: v(),
        amount_log: +Math.log1p(amount).toFixed(4),
        amount_zscore: +((amount - 88) / 250).toFixed(4),
        is_high_amount: amount > 4750 ? 1 : 0,
        hour: +form.hour, is_night: +form.is_night,
      });
      clearInterval(prog);
      setTestProgress(100);
      setTimeout(() => setResult(data), 350);
    } catch (e) {
      clearInterval(prog);
      setResult({ error: "API not reachable" });
    }
    setLoading(false);
  };

  const filtered = txns.filter(t => filter === "ALL" ? true : t.action === filter);
  const total = stats.ALLOW + stats.CHALLENGE + stats.BLOCK || 1;
  const fraudRate = ((stats.BLOCK / total) * 100).toFixed(1);

  const pieData = [
    { name: "Allow", value: stats.ALLOW },
    { name: "Challenge", value: stats.CHALLENGE },
    { name: "Block", value: stats.BLOCK },
  ];
  const deltaOf = key => stats[key] - (statsAtHourStart[key] || 0);

  // ── Analytics derived data ──────────────────────────────
  const hourBuckets = Array.from({ length: 24 }, (_, h) => ({ hour: h, total: 0, blocked: 0 }));
  txns.forEach(t => {
    if (typeof t.hour === "number") {
      hourBuckets[t.hour].total += 1;
      if (t.action === "BLOCK") hourBuckets[t.hour].blocked += 1;
    }
  });
  const hourData = hourBuckets.map(b => ({
    hour: `${String(b.hour).padStart(2, "0")}:00`,
    fraud: b.blocked,
  }));
  const riskCounts = { LOW: 0, MEDIUM: 0, HIGH: 0 };
  txns.forEach(t => { if (riskCounts[t.risk] !== undefined) riskCounts[t.risk] += 1; });
  const riskData = [
    { name: "Low", value: riskCounts.LOW },
    { name: "Medium", value: riskCounts.MEDIUM },
    { name: "High", value: riskCounts.HIGH },
  ];
  const RISK_COLORS = { Low: "#00C49F", Medium: "#FFBB28", High: "#FF4444" };
  const decisionData = [
    { name: "ALLOW", count: stats.ALLOW, fill: "#00C49F" },
    { name: "CHALLENGE", count: stats.CHALLENGE, fill: "#FFBB28" },
    { name: "BLOCK", count: stats.BLOCK, fill: "#FF4444" },
  ];

  const tabs = [
    { id: "live", label: "Live Feed", icon: <Zap size={14} /> },
    { id: "pay", label: "Pay", icon: <CreditCard size={14} /> },
    { id: "tester", label: "Test", icon: <FlaskConical size={14} /> },
    ...(isAdmin ? [{ id: "models", label: "Models", icon: <Bot size={14} /> }] : []),
    { id: "analytics", label: "Analytics", icon: <TrendingUp size={14} /> },
    { id: "history", label: "History", icon: <ClipboardList size={14} /> },
  ];

  // Top KPI items array for visual hierarchy and border glow
  const kpis = [
    {
      key: "allow",
      label: "Allowed",
      val: stats.ALLOW,
      color: "#00C49F",
      glowClass: "kpi-number-glow-allow",
      glowColor: "160 84 39",
      icon: <CheckCircle2 size={16} color="#00C49F" />,
      delta: deltaOf("ALLOW"),
      sub: "this hour"
    },
    {
      key: "challenge",
      label: "Challenged",
      val: stats.CHALLENGE,
      color: "#FFBB28",
      glowClass: "kpi-number-glow-challenge",
      glowColor: "45 93 47",
      icon: <AlertTriangle size={16} color="#FFBB28" />,
      delta: deltaOf("CHALLENGE"),
      sub: "this hour"
    },
    {
      key: "block",
      label: "Blocked",
      val: stats.BLOCK,
      color: "#FF4444",
      glowClass: "kpi-number-glow-block",
      glowColor: "0 84 60",
      icon: <XCircle size={16} color="#FF4444" />,
      delta: deltaOf("BLOCK"),
      sub: "this hour"
    },
    ...(isAdmin ? [{
      key: "rate",
      label: "Fraud Rate",
      val: fraudRate + "%",
      color: "#c084fc",
      glowClass: "kpi-number-glow-rate",
      glowColor: "270 70 60",
      icon: <BarChart3 size={16} color="#c084fc" />,
      delta: undefined,
      sub: `Last ${total} txns`
    }] : [])
  ];

  return (
    <div style={{
      minHeight: "100vh", color: "#e2e8f0",
      fontFamily: "'Inter', sans-serif", padding: "24px 32px", boxSizing: "border-box"
    }}>

      {/* ALERT */}
      {alert && (
        <div style={{
          position: "fixed", top: 24, right: 24, zIndex: 999,
          background: "#0d1526", border: "2px solid #FF4444", borderRadius: 12,
          padding: "16px 24px", boxShadow: "0 8px 32px rgba(255,68,68,0.3)", display: "flex", flexDirection: "column", gap: 4
        }}>
          <div style={{ color: "#FF4444", fontWeight: "bold", fontSize: 13, letterSpacing: "1px", textTransform: "uppercase", display: "flex", alignItems: "center", gap: 6 }}>
            <AlertOctagon size={16} />
            <span>FRAUD BLOCKED</span>
          </div>
          <div style={{ color: "white", fontWeight: "600", marginTop: 4 }}>{alert.id} — ₹{alert.amount}</div>
          <div style={{ color: "#64748b", fontSize: 12, marginTop: 2, fontFamily: "monospace" }}>Score: {alert.score}/100</div>
        </div>
      )}

      {/* MODAL */}
      {selected && (
        <div onClick={() => setSelected(null)} style={{
          position: "fixed", inset: 0,
          background: "rgba(3,6,12,0.85)", zIndex: 998, display: "flex",
          alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)"
        }}>
          <div onClick={e => e.stopPropagation()} style={{ width: 400 }}>
            <BorderGlow
              edgeSensitivity={30}
              glowColor={selected.action === "ALLOW" ? "160 84 39" : selected.action === "CHALLENGE" ? "45 93 47" : "0 84 60"}
              backgroundColor="#0d1526"
              borderRadius={16}
              glowRadius={30}
              glowIntensity={0.8}
              colors={selected.action === "ALLOW" ? ['#00C49F', '#00E5B9', '#3B82F6'] : selected.action === "CHALLENGE" ? ['#FFBB28', '#FFD369', '#3B82F6'] : ['#FF4444', '#FF6B6B', '#3B82F6']}
            >
              <div style={{ padding: 28 }}>
                <h3 style={{ color: "#60a5fa", marginBottom: 20, fontSize: 18, fontWeight: 600 }}>Transaction Details</h3>
                {[["ID", selected.id], ["Amount", "₹" + selected.amount], ["Time", selected.time],
                ...(isAdmin ? [["Fraud Prob", (selected.prob * 100).toFixed(2) + "%"]] : []),
                ["Risk Score", selected.score + "/100"], ["Decision", selected.action]].map(([k, v]) => (
                  <div key={k} style={{
                    display: "flex", justifyContent: "space-between",
                    padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.04)", fontSize: 13
                  }}>
                    <span style={{ color: "#64748b" }}>{k}</span>
                    <span style={{
                      color: k === "Decision" ? badgeColor(selected.action) : "white",
                      fontWeight: "bold", fontFamily: k === "ID" ? "monospace" : "inherit"
                    }}>{v}</span>
                  </div>
                ))}
                <button onClick={() => setSelected(null)} className="btn btn-ghost"
                  style={{ marginTop: 24, width: "100%", padding: 10, fontSize: 13, borderRadius: "999px" }}>Close</button>
              </div>
            </BorderGlow>
          </div>
        </div>
      )}

      {/* HEADER */}
      <div style={{
        display: "flex", justifyContent: "space-between",
        alignItems: "flex-start", marginBottom: 28, flexWrap: "wrap", gap: 16
      }}>
        <div>
          <h1 style={{ color: "#60a5fa", margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: "-0.5px", display: "flex", alignItems: "center", gap: 8 }}>
            <ShieldCheck size={26} color="#60a5fa" />
            <span>UPI Fraud Detection</span>
          </h1>
          <p style={{ color: "#64748b", margin: "4px 0 0", fontSize: 13, fontFamily: "'JetBrains Mono', monospace" }}>
            {counter} transactions analyzed • Real-time ML monitoring
          </p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10 }}>
          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>

            {/* User Pill Badge */}
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 14px",
              borderRadius: "20px",
              border: `1px solid ${isAdmin ? "rgba(59, 130, 246, 0.4)" : "rgba(52, 211, 153, 0.4)"}`,
              color: isAdmin ? "#60a5fa" : "#34d399",
              fontSize: "11px",
              fontWeight: "600",
              fontFamily: "'Inter', sans-serif",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              background: "rgba(13, 21, 38, 0.6)"
            }}>
              {isAdmin ? <Crown size={12} /> : <Search size={12} />}
              <span>{user.name}</span>
            </div>

            {/* Pulsing Dot LIVE pill */}
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 14px",
              borderRadius: "20px",
              border: "1px solid rgba(0, 196, 159, 0.4)",
              color: "#00C49F",
              fontSize: "11px",
              fontWeight: "700",
              fontFamily: "'Inter', sans-serif",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              background: "rgba(0,196,159,0.08)"
            }}>
              <span className="live-dot" style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "#00C49F", boxShadow: "0 0 8px #00C49F" }} />
              <span>LIVE</span>
            </div>

            {/* Logout pill Badge button */}
            <button onClick={onLogout} style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "6px 14px",
              borderRadius: "20px",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              color: "#e2e8f0",
              fontSize: "11px",
              fontWeight: "600",
              fontFamily: "'Inter', sans-serif",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              background: "rgba(13, 21, 38, 0.6)",
              cursor: "pointer",
              transition: "all 0.2s"
            }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.5)";
                e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.2)";
                e.currentTarget.style.background = "rgba(13, 21, 38, 0.6)";
              }}>
              <span>Logout</span>
            </button>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <StatusBadge label="Backend" ok={health.backend} />
            <StatusBadge label="API" ok={apiOk} />
            <StatusBadge label="Model" ok={health.model === null ? null : (health.backend && health.model)} />
          </div>
        </div>
      </div>

      {/* STATS Top KPI Cards with BorderGlow individual wrap */}
      <div style={{ display: "flex", gap: 16, marginBottom: 28, flexWrap: "wrap" }}>
        {kpis.map(({ key, label, val, color, glowClass, glowColor, icon, delta, sub }) => {
          // Allowed increase (delta > 0): green, Blocked increase (delta > 0): red, Challenged: amber
          const isAllowed = label === "Allowed";
          const isBlocked = label === "Blocked";
          const isChallenged = label === "Challenged";

          let deltaColor = "#64748b";
          let deltaArrow = <ArrowRight size={12} style={{ marginRight: 2 }} />;

          if (delta !== undefined) {
            if (delta > 0) {
              deltaColor = isAllowed ? "#00C49F" : isBlocked ? "#FF4444" : isChallenged ? "#FFBB28" : "#00C49F";
              deltaArrow = <ArrowUp size={12} style={{ marginRight: 2 }} />;
            } else if (delta < 0) {
              deltaColor = "#64748b";
              deltaArrow = <ArrowDown size={12} style={{ marginRight: 2 }} />;
            }
          }

          return (
            <div key={label} className="kpi-card-wrapper" style={{ flex: 1, minWidth: 180 }}>
              <BorderGlow
                edgeSensitivity={30}
                glowColor={glowColor}
                backgroundColor="#0d1526"
                borderRadius={16}
                glowRadius={25}
                glowIntensity={0.7}
                animated={false}
                colors={isAllowed ? ['#00C49F', '#00E5B9', '#3B82F6'] : isBlocked ? ['#FF4444', '#FF6B6B', '#3B82F6'] : isChallenged ? ['#FFBB28', '#FFD369', '#3B82F6'] : ['#c084fc', '#e9d5ff', '#3B82F6']}
              >
                <div style={{ padding: "16px 20px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <div style={{ color: "#64748b", fontSize: 12, fontWeight: "600", display: "flex", alignItems: "center", gap: 6 }}>
                      {icon}
                      <span>{label}</span>
                    </div>
                  </div>
                  <div className={`mono ${glowClass}`} style={{ fontSize: 34, fontWeight: "700", color: "white" }}>
                    {val}
                  </div>
                  <div style={{ fontSize: 11, marginTop: 6, fontFamily: "monospace", color: deltaColor, display: "flex", alignItems: "center" }}>
                    {delta === undefined ? (
                      <span>{sub}</span>
                    ) : (
                      <>
                        {deltaArrow}
                        <span>{delta > 0 ? "+" : ""}{delta} {sub}</span>
                      </>
                    )}
                  </div>
                </div>
              </BorderGlow>
            </div>
          );
        })}
      </div>

      {/* TABS wrapped in subtle BorderGlow */}
      <div style={{ marginBottom: 28 }}>
        <BorderGlow
          edgeSensitivity={15}
          glowColor="210 50 40"
          backgroundColor="#0d1526"
          borderRadius={10}
          glowRadius={20}
          glowIntensity={0.3}
          colors={['#3B82F6', '#60A5FA', '#93C5FD']}
        >
          <div style={{ display: "flex", gap: 8, padding: 8, flexWrap: "wrap" }}>
            {tabs.map(({ id, label, icon }) => (
              <button key={id} onClick={() => setTab(id)}
                className="btn"
                style={{
                  padding: "8px 18px",
                  fontSize: 13,
                  borderRadius: 8,
                  background: tab === id ? "rgba(74, 127, 167, 0.15)" : "transparent",
                  color: tab === id ? "#60a5fa" : "#64748b",
                  border: tab === id ? "1px solid rgba(96, 165, 250, 0.3)" : "1px solid transparent",
                  display: "flex",
                  alignItems: "center",
                  gap: 6
                }}
              >
                {icon}
                <span>{label}</span>
              </button>
            ))}
          </div>
        </BorderGlow>
      </div>

      {/* PAY TAB */}
      {tab === "pay" && <PayTab />}

      {/* LIVE FEED */}
      {tab === "live" && (
        <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>

          {/* Main Feed panel wrapped in BorderGlow */}
          <div style={{ flex: "2 1 600px" }}>
            <BorderGlow
              edgeSensitivity={20}
              glowColor="210 50 40"
              backgroundColor="#0d1526"
              borderRadius={16}
              glowRadius={25}
              glowIntensity={0.5}
              colors={['#3B82F6', '#60A5FA', '#93C5FD']}
            >
              <div style={{ padding: 24 }}>
                <div style={{
                  display: "flex", justifyContent: "space-between",
                  alignItems: "center", marginBottom: 16
                }}>
                  <h3 style={{ color: "#60a5fa", margin: 0, fontSize: 16, display: "flex", alignItems: "center", gap: 6 }}>
                    <Zap size={16} />
                    <span>Live Transactions</span>
                  </h3>
                  <div style={{ display: "flex", gap: 6 }}>
                    {(isAdmin ? ["ALL", "ALLOW", "CHALLENGE", "BLOCK"] : ["BLOCK", "CHALLENGE"]).map(f => (
                      <button key={f} onClick={() => setFilter(f)}
                        style={{
                          padding: "6px 14px",
                          fontSize: 11,
                          borderRadius: "20px",
                          background: filter === f ? badgeColor(f === "ALL" ? "ALLOW" : f) : "rgba(255,255,255,0.04)",
                          color: "white",
                          border: "1px solid rgba(255,255,255,0.1)",
                          fontWeight: "bold",
                          cursor: "pointer"
                        }}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="divider" />
                <div style={{ maxHeight: 420, overflowY: "auto" }}>
                  {filtered.length === 0 ? (
                    <div style={{ textAlign: "center", padding: 40, color: "#64748b" }}>Waiting for transactions...</div>
                  ) : (
                    filtered.map(t => (
                      <div key={t.id + t.time} onClick={() => setSelected(t)}
                        style={{
                          display: "flex", justifyContent: "space-between",
                          alignItems: "center", padding: "12px 10px",
                          borderBottom: "1px solid rgba(255,255,255,0.04)", fontSize: 13, cursor: "pointer", borderRadius: 8, transition: "background 0.2s"
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.02)"}
                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                        <span style={{ color: "#60a5fa", fontFamily: "monospace", fontWeight: "600" }}>{t.id}</span>
                        <span style={{ fontWeight: "500", color: "white" }}>₹{t.amount}</span>
                        <span style={{ color: "#64748b", fontSize: 11, fontFamily: "monospace" }}>{t.time}</span>
                        {isAdmin && <span style={{ color: "#64748b", fontSize: 11, fontFamily: "monospace" }}>Score: {t.score}</span>}
                        <span className={`badge badge-${t.action.toLowerCase()}`}>
                          {t.action}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </BorderGlow>
          </div>

          {/* Sidebar Panels (Distribution, Stats Summary) */}
          <div style={{ flex: "1 1 300px", display: "flex", flexDirection: "column", gap: 16 }}>

            {/* Distribution Panel wrapped in BorderGlow */}
            <BorderGlow
              edgeSensitivity={20}
              glowColor="210 50 40"
              backgroundColor="#0d1526"
              borderRadius={16}
              glowRadius={25}
              glowIntensity={0.5}
              colors={['#3B82F6', '#60A5FA', '#93C5FD']}
            >
              <div style={{ padding: 20 }}>
                <h4 style={{ color: "#60a5fa", margin: "0 0 16px", fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
                  <BarChart3 size={16} />
                  <span>Distribution</span>
                </h4>
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <PieChart width={200} height={180}>
                    <Pie data={pieData} cx={100} cy={90} innerRadius={50} outerRadius={80} dataKey="value">
                      {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: "#0d1526", border: "1px solid rgba(255,255,255,0.07)" }} />
                  </PieChart>
                </div>
              </div>
            </BorderGlow>

            {/* Stats Summary Panel wrapped in BorderGlow */}
            <BorderGlow
              edgeSensitivity={20}
              glowColor="210 50 40"
              backgroundColor="#0d1526"
              borderRadius={16}
              glowRadius={25}
              glowIntensity={0.5}
              colors={['#3B82F6', '#60A5FA', '#93C5FD']}
            >
              <div style={{ padding: 20 }}>
                <h4 style={{ color: "#60a5fa", margin: "0 0 12px", fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
                  <Lightbulb size={16} />
                  <span>Stats Summary</span>
                </h4>
                {[["Total Evaluated", counter], ["Blocked Fraud", stats.BLOCK],
                ...(isAdmin ? [["Fraud Rate", fraudRate + "%"]] : [])].map(([k, v]) => (
                  <div key={k} style={{
                    display: "flex", justifyContent: "space-between",
                    padding: "8px 0", borderBottom: "1px solid rgba(255,255,255,0.04)", fontSize: 13
                  }}>
                    <span style={{ color: "#64748b" }}>{k}</span>
                    <span style={{ color: "white", fontWeight: "bold" }}>{v}</span>
                  </div>
                ))}
              </div>
            </BorderGlow>
          </div>
        </div>
      )}

      {/* TESTER */}
      {tab === "tester" && (
        <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>

          {/* Parameter tester form panel */}
          <div style={{ flex: "1 1 380px" }}>
            <BorderGlow
              edgeSensitivity={20}
              glowColor="210 50 40"
              backgroundColor="#0d1526"
              borderRadius={16}
              glowRadius={25}
              glowIntensity={0.5}
              colors={['#3B82F6', '#60A5FA', '#93C5FD']}
            >
              <div style={{ padding: 24 }}>
                <h3 style={{ color: "#60a5fa", marginBottom: 20, fontSize: 16, display: "flex", alignItems: "center", gap: 6 }}>
                  <FlaskConical size={18} />
                  <span>Test a Transaction</span>
                </h3>
                {[["Amount (₹)", "amount"], ["Hour (0-23)", "hour"]].map(([label, key]) => (
                  <div key={key} style={{ marginBottom: 16 }}>
                    <label className="field-label">{label}</label>
                    <input type="number" value={form[key]}
                      onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                      className="field-input" />
                  </div>
                ))}
                <div style={{ marginBottom: 24 }}>
                  <label className="field-label">Night?</label>
                  <select value={form.is_night} onChange={e => setForm(p => ({ ...p, is_night: e.target.value }))}
                    className="field-input">
                    <option value={0}>No</option><option value={1}>Yes</option>
                  </select>
                </div>
                <button onClick={handleTest} disabled={loading}
                  className="btn-pill"
                  style={{ width: "100%", padding: 13, fontSize: 14 }}>
                  {loading ? (
                    <>
                      <Loader2 size={16} className="spin" />
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <Search size={16} />
                      <span>Analyze</span>
                    </>
                  )}
                </button>
              </div>
            </BorderGlow>
          </div>

          {/* Test results view panel */}
          <div style={{ flex: "1 1 380px" }}>
            {loading && (
              <BorderGlow
                edgeSensitivity={30}
                glowColor="210 100 50"
                backgroundColor="#0d1526"
                borderRadius={16}
                glowRadius={30}
                glowIntensity={0.5}
                colors={['#3B82F6', '#60A5FA', '#93C5FD']}
              >
                <div style={{ padding: 28, textAlign: "center" }}>
                  <div style={{ color: "#60a5fa", display: "inline-flex", marginBottom: 12 }}>
                    <Search size={40} />
                  </div>
                  <h3 style={{ color: "#60a5fa", marginBottom: 4, fontSize: 16 }}>Analyzing...</h3>
                  <p style={{ color: "#64748b", fontSize: 12, marginBottom: 20 }}>
                    Scoring this transaction against the fraud model
                  </p>

                  <div className="progress-track" style={{ marginBottom: 20 }}>
                    <div className="progress-fill" style={{ width: `${testProgress}%` }} />
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 10, textAlign: "left" }}>
                    {[["Running XGBoost...", testProgress > 20],
                    ["Calculating SHAP...", testProgress > 50],
                    ["Decision Engine...", testProgress > 80]].map(([text, done]) => (
                      <div key={text} style={{
                        fontSize: 13, display: "flex", alignItems: "center", gap: 8,
                        color: done ? "#00C49F" : "#64748b", fontFamily: "monospace"
                      }}>
                        {done ? <Check size={14} color="#00C49F" /> : <span style={{ width: 14, height: 14, display: "inline-block", border: "1px dashed #64748b", borderRadius: "50%" }} />} {text}
                      </div>
                    ))}
                  </div>
                </div>
              </BorderGlow>
            )}

            {!loading && result && result.error && (
              <div style={{
                background: "rgba(255,68,68,0.1)", borderRadius: 14, padding: 24,
                border: "2px solid #FF4444", color: "#FF4444", display: "flex", alignItems: "center", gap: 6
              }}>
                <AlertTriangle size={16} />
                <span>{result.error}</span>
              </div>
            )}

            {!loading && result && !result.error && (
              <BorderGlow
                edgeSensitivity={30}
                glowColor={result.action === "ALLOW" ? "160 84 39" : result.action === "CHALLENGE" ? "45 93 47" : "0 84 60"}
                backgroundColor="#0d1526"
                borderRadius={16}
                glowRadius={30}
                glowIntensity={0.5}
                colors={result.action === "ALLOW" ? ['#00C49F', '#00E5B9', '#3B82F6'] : result.action === "CHALLENGE" ? ['#FFBB28', '#FFD369', '#3B82F6'] : ['#FF4444', '#FF6B6B', '#3B82F6']}
              >
                <div style={{ padding: 28 }}>
                  <div style={{
                    color: "#64748b", fontSize: 11, textTransform: "uppercase",
                    letterSpacing: 1, marginBottom: 8, textAlign: "center", fontWeight: "600"
                  }}>Prediction</div>
                  <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: 40, marginBottom: 24 }}>
                    {result.action === "ALLOW" ? (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "#00C49F", fontSize: 24, fontWeight: "700" }}>
                        <CheckCircle2 size={24} /> ALLOW
                      </span>
                    ) : result.action === "CHALLENGE" ? (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "#FFBB28", fontSize: 24, fontWeight: "700" }}>
                        <AlertTriangle size={24} /> CHALLENGE
                      </span>
                    ) : (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "#FF4444", fontSize: 24, fontWeight: "700" }}>
                        <XCircle size={24} /> BLOCK
                      </span>
                    )}
                  </div>

                  <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
                    <div style={{ flex: 1, background: "rgba(6,11,20,0.5)", borderRadius: 10, padding: "14px 16px", textAlign: "center", border: "1px solid rgba(255,255,255,0.03)" }}>
                      <div style={{ color: "#64748b", fontSize: 11, marginBottom: 6 }}>Risk Score</div>
                      <div style={{ fontSize: 20, fontWeight: "bold", color: "white" }}>{result.risk_score} / 100</div>
                    </div>
                    <div style={{ flex: 1, background: "rgba(6,11,20,0.5)", borderRadius: 10, padding: "14px 16px", textAlign: "center", border: "1px solid rgba(255,255,255,0.03)" }}>
                      <div style={{ color: "#64748b", fontSize: 11, marginBottom: 6 }}>Fraud Prob</div>
                      <div style={{ fontSize: 20, fontWeight: "bold", color: "white" }}>
                        {(result.fraud_probability * 100).toFixed(1)}%
                      </div>
                    </div>
                  </div>

                  <div style={{ marginBottom: 20 }}>
                    <div className="progress-track">
                      <div style={{
                        width: `${result.risk_score}%`, height: "100%", borderRadius: 6,
                        background: badgeColor(result.action), transition: "width 0.8s ease"
                      }} />
                    </div>
                  </div>

                  <div style={{
                    display: "flex", justifyContent: "space-between",
                    padding: "10px 0", borderTop: "1px solid rgba(255,255,255,0.04)", marginTop: 12, fontSize: 13
                  }}>
                    <span style={{ color: "#64748b" }}>Risk Level</span>
                    <span style={{ color: badgeColor(result.action), fontWeight: "bold" }}>{result.risk_level}</span>
                  </div>
                </div>
              </BorderGlow>
            )}
          </div>
        </div>
      )}

      {/* MODELS */}
      {tab === "models" && isAdmin && (
        <BorderGlow
          edgeSensitivity={20}
          glowColor="210 50 40"
          backgroundColor="#0d1526"
          borderRadius={16}
          glowRadius={25}
          glowIntensity={0.5}
          colors={['#3B82F6', '#60A5FA', '#93C5FD']}
        >
          <div style={{ padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 8 }}>
              <h3 style={{ color: "#60a5fa", margin: 0, fontSize: 16, display: "flex", alignItems: "center", gap: 6 }}>
                <Bot size={18} />
                <span>Model Performance Metrics</span>
              </h3>
              {modelStats && (
                <span style={{
                  fontSize: 11,
                  color: modelStats.metrics_source === "measured" ? "#00C49F" : modelStats.metrics_source === "static" ? "#3B82F6" : "#FFBB28",
                  fontFamily: "monospace",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6
                }}>
                  <span className="pulse-glow-dot" style={{
                    backgroundColor: modelStats.metrics_source === "measured" ? "#00C49F" : modelStats.metrics_source === "static" ? "#3B82F6" : "#FFBB28",
                    boxShadow: `0 0 8px ${modelStats.metrics_source === "measured" ? "#00C49F" : modelStats.metrics_source === "static" ? "#3B82F6" : "#FFBB28"}`
                  }} />
                  <span>
                    {modelStats.metrics_source === "measured"
                      ? "Metrics from last training run"
                      : modelStats.metrics_source === "static"
                        ? "Static reference metrics (Project Overview)"
                        : "Estimated — rerun training for exact metrics"}
                  </span>
                </span>
              )}
            </div>

            <div className="divider" style={{ marginBottom: 24 }} />

            {[["LogisticRegression", "Logistic Regression", "#60a5fa"],
            ["RandomForest", "Random Forest", "#34d399"],
            ["XGBoost", "XGBoost Active", "#FFBB28"]].map(([key, name, color]) => {
              const m = modelStats?.models?.[key];
              const acc = m?.accuracy ?? 0;
              return (
                <div key={key} style={{
                  marginBottom: 24, padding: 18,
                  background: "rgba(6,11,20,0.4)", borderRadius: 10, border: `1px solid rgba(255,255,255,0.03)`
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, alignItems: "center" }}>
                    <span style={{ fontWeight: "600", fontSize: 14 }}>{name}</span>
                    <span style={{ color, fontWeight: "bold", fontSize: 18 }}>
                      {m ? (m.accuracy * 100).toFixed(2) + "%" : "…"}
                    </span>
                  </div>

                  <div className="progress-track" style={{ marginBottom: 16, height: 8 }}>
                    <div style={{ width: `${acc * 100}%`, height: "100%", borderRadius: 6, background: color }} />
                  </div>

                  {m && (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(90px, 1fr))", gap: 10 }}>
                      {[["Precision", (m.precision * 100).toFixed(1) + "%"],
                      ["Recall", (m.recall * 100).toFixed(1) + "%"],
                      ["F1 Score", (m.f1_score * 100).toFixed(1) + "%"],
                      ["ROC-AUC", (m.roc_auc * 100).toFixed(1) + "%"],
                      ["Inference", m.inference_time_ms != null ? m.inference_time_ms.toFixed(2) + " ms" : "—"]]
                        .map(([label, val]) => (
                          <div key={label} style={{ background: "#0d1526", borderRadius: 8, padding: "10px 8px", textAlign: "center", border: "1px solid rgba(255,255,255,0.03)" }}>
                            <div style={{ color: "#64748b", fontSize: 10, marginBottom: 4, textTransform: "uppercase" }}>{label}</div>
                            <div style={{ color: "white", fontSize: 13, fontWeight: "bold", fontFamily: "monospace" }}>{val}</div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </BorderGlow>
      )}

      {/* ANALYTICS (each wrapped in BorderGlow) */}
      {tab === "analytics" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))", gap: 20 }}>

          <BorderGlow
            edgeSensitivity={20}
            glowColor="210 50 40"
            backgroundColor="#0d1526"
            borderRadius={16}
            glowRadius={25}
            glowIntensity={0.5}
            colors={['#3B82F6', '#60A5FA', '#93C5FD']}
          >
            <div style={{ padding: 20 }}>
              <h3 style={{ color: "#60a5fa", marginBottom: 20, fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
                <TrendingUp size={16} />
                <span>Fraud Probability Over Time</span>
              </h3>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="time" tick={{ fill: "#64748b", fontSize: 9 }} interval={4} />
                  <YAxis tick={{ fill: "#64748b", fontSize: 11 }} unit="%" domain={[0, 100]} />
                  <Tooltip contentStyle={{ background: "#0d1526", border: "1px solid rgba(255,255,255,0.07)" }}
                    formatter={v => [`${v}%`, "Fraud Probability"]} />
                  <Line type="monotone" dataKey="probability" stroke="#FF4444" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </BorderGlow>

          <BorderGlow
            edgeSensitivity={20}
            glowColor="210 50 40"
            backgroundColor="#0d1526"
            borderRadius={16}
            glowRadius={25}
            glowIntensity={0.5}
            colors={['#3B82F6', '#60A5FA', '#93C5FD']}
          >
            <div style={{ padding: 20 }}>
              <h3 style={{ color: "#60a5fa", marginBottom: 20, fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
                <BarChart3 size={16} />
                <span>Hour-Wise Fraud Distribution</span>
              </h3>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={hourData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="hour" tick={{ fill: "#64748b", fontSize: 9 }} interval={2} />
                  <YAxis tick={{ fill: "#64748b", fontSize: 11 }} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: "#0d1526", border: "1px solid rgba(255,255,255,0.07)" }} cursor={false} />
                  <Bar dataKey="fraud" fill="#FF4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </BorderGlow>

          <BorderGlow
            edgeSensitivity={20}
            glowColor="210 50 40"
            backgroundColor="#0d1526"
            borderRadius={16}
            glowRadius={25}
            glowIntensity={0.5}
            colors={['#3B82F6', '#60A5FA', '#93C5FD']}
          >
            <div style={{ padding: 20 }}>
              <h3 style={{ color: "#60a5fa", marginBottom: 20, fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
                <TrendingUp size={16} />
                <span>Risk Level Distribution</span>
              </h3>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={riskData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                    {riskData.map((d, i) => <Cell key={i} fill={RISK_COLORS[d.name]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#0d1526", border: "1px solid rgba(255,255,255,0.07)" }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </BorderGlow>

          <BorderGlow
            edgeSensitivity={20}
            glowColor="210 50 40"
            backgroundColor="#0d1526"
            borderRadius={16}
            glowRadius={25}
            glowIntensity={0.5}
            colors={['#3B82F6', '#60A5FA', '#93C5FD']}
          >
            <div style={{ padding: 20 }}>
              <h3 style={{ color: "#60a5fa", marginBottom: 20, fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
                <BarChart3 size={16} />
                <span>Decision Breakdown</span>
              </h3>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={decisionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 11 }} />
                  <YAxis tick={{ fill: "#64748b", fontSize: 11 }} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: "#0d1526", border: "1px solid rgba(255,255,255,0.07)" }} cursor={false} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {decisionData.map((d, i) => <Cell key={i} fill={d.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </BorderGlow>
        </div>
      )}

      {tab === "history" && <TransactionHistory />}

    </div>
  );
}

// ── ROOT ──────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [profileDone, setProfileDone] = useState(
    () => !!localStorage.getItem("upi_profile")
  );

  return (
    <>
      {/* Background terminal matrix animation fixed behind entire app */}
      <div style={{ position: "fixed", inset: 0, opacity: 0.15, zIndex: 0, pointerEvents: "none" }}>
        <FaultyTerminal
          scale={2.5}
          gridMul={[3, 2]}
          digitSize={1.4}
          timeScale={0.8}
          pause={false}
          scanlineIntensity={0.15}
          glitchAmount={0.2}
          flickerAmount={0.2}
          noiseAmp={0.5}
          chromaticAberration={0}
          tint="#b3cfe5"
          // brightness={user ? 0.22 : 0.4} // Lower brightness slightly behind active dashboard shell
          mouseReact={true}
          mouseStrength={0.2}
        />
      </div>

      <div style={{ position: "relative", zIndex: 1 }}>
        {!profileDone ? (
          <ProfileSetup onComplete={() => setProfileDone(true)} />
        ) : user ? (
          <Dashboard user={user} onLogout={() => setUser(null)} />
        ) : (
          <LoginPage onLogin={setUser} />
        )}
      </div>
    </>
  );
}