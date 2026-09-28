/* eslint-disable react-refresh/only-export-components */
import { useState } from "react";
import { User, ClipboardList } from "lucide-react";
import BorderGlow from "./components/react-bits/BorderGlow";

const DEFAULT_PROFILE = {
  name: "", upiId: "", phone: "", avgAmount: 500, setupDone: false
};

export function useProfile() {
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem("upi_profile");
      return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
    } catch { return DEFAULT_PROFILE; }
  });

  const saveProfile = (data) => {
    const updated = { ...data, setupDone: true };
    localStorage.setItem("upi_profile", JSON.stringify(updated));
    setProfile(updated);
  };

  const addTransaction = (txn) => {
    const history = getHistory();
    history.unshift({ ...txn, timestamp: new Date().toISOString() });
    localStorage.setItem("upi_history", JSON.stringify(history.slice(0, 100)));
  };

  const getHistory = () => {
    try {
      const saved = localStorage.getItem("upi_history");
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  };

  const getUserRisk = (amount) => {
    const history = getHistory();
    if (history.length < 3) return { deviation: 0, avg: 500, isNew: true };
    const amounts = history.map(t => t.amount);
    const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length;
    const deviation = Math.abs(amount - avg) / avg;
    return { deviation, avg: avg.toFixed(0), isNew: false };
  };

  return { profile, saveProfile, addTransaction, getHistory, getUserRisk };
}

export function ProfileSetup({ onComplete }) {
  const { saveProfile } = useProfile();
  const [form, setForm] = useState({
    name: "", upiId: "", phone: "", avgAmount: 500
  });

  const handleSave = () => {
    if (!form.name || !form.upiId) return;
    saveProfile(form);
    onComplete();
  };

  return (
    <div style={{ background: "#060b14", minHeight: "100vh",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Inter', sans-serif" }}>
      <div style={{ width: 440, padding: 16 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ display: "inline-flex", justifyContent: "center", alignItems: "center", width: 80, height: 80, borderRadius: "50%", background: "rgba(96,165,250,0.1)", color: "#60a5fa", marginBottom: 12 }}>
            <User size={40} />
          </div>
          <h2 style={{ color: "#60a5fa", margin: 0, fontSize: 24, fontWeight: 600 }}>Setup Your UPI Profile</h2>
          <p style={{ color: "#64748b", fontSize: 13, margin: "8px 0 0" }}>
            Helps AI learn your normal transaction behavior
          </p>
        </div>
        <BorderGlow
          edgeSensitivity={30}
          glowColor="210 100 65"
          backgroundColor="#0d1526"
          borderRadius={16}
          glowRadius={35}
          glowIntensity={1.0}
          colors={['#60a5fa', '#3b82f6', '#1d4ed8']}
        >
          <div style={{ padding: 28 }}>
            {[["Your Name", "name", "text", "Harshit Choudhary"],
              ["Your UPI ID", "upiId", "text", "harshit@upi"],
              ["Phone Number", "phone", "tel", "9876543210"]].map(([label, key, type, ph]) => (
              <div key={key} style={{ marginBottom: 16 }}>
                <label className="field-label">{label}</label>
                <input type={type} value={form[key]} placeholder={ph}
                  onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                  className="field-input" />
              </div>
            ))}
            <div style={{ marginBottom: 24 }}>
              <label className="field-label">
                Your Usual Transaction Amount (₹)
              </label>
              <input type="number" value={form.avgAmount}
                onChange={e => setForm(p => ({ ...p, avgAmount: +e.target.value }))}
                className="field-input" />
              <p style={{ color: "#475569", fontSize: 11, margin: "6px 0 0" }}>
                Used to detect unusual amounts for your profile
              </p>
            </div>
            <button onClick={handleSave} disabled={!form.name || !form.upiId}
              className="btn-pill"
              style={{ width: "100%", padding: 13, fontSize: 14 }}>
              Save Profile & Continue →
            </button>
          </div>
        </BorderGlow>
      </div>
    </div>
  );
}

export function TransactionHistory() {
  const { getHistory } = useProfile();
  const history = getHistory();
  const badgeColor = a => a === "ALLOW" ? "#00C49F"
    : a === "CHALLENGE" ? "#FFBB28" : "#FF4444";

  return (
    <BorderGlow
      edgeSensitivity={20}
      glowColor="210 50 40"
      backgroundColor="#0d1526"
      borderRadius={14}
      glowRadius={25}
      glowIntensity={0.6}
      colors={['#3B82F6', '#60A5FA', '#93C5FD']}
    >
      <div style={{ padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between",
          alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ color: "#60a5fa", margin: 0, fontSize: 16, display: "flex", alignItems: "center", gap: 6 }}>
            <ClipboardList size={18} />
            <span>Transaction History</span>
          </h3>
          <span style={{ color: "#64748b", fontSize: 12 }}>
            {history.length} transactions
          </span>
        </div>
        <div className="divider" />
        {history.length === 0 ? (
          <div style={{ textAlign: "center", padding: 40, color: "#64748b" }}>
            No transactions yet. Use Pay tab to start.
          </div>
        ) : (
          <div style={{ maxHeight: 400, overflowY: "auto" }}>
            {history.map((t, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between",
                alignItems: "center", padding: "12px 8px",
                borderBottom: "1px solid rgba(255,255,255,0.05)", fontSize: 13 }}>
                <div>
                  <div style={{ color: "white", fontWeight: "bold" }}>{t.upiId}</div>
                  <div style={{ color: "#64748b", fontSize: 11, marginTop: 2 }}>
                    {new Date(t.timestamp).toLocaleString()}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: "bold", fontSize: 15, color: "white" }}>₹{t.amount}</div>
                  <span style={{ background: badgeColor(t.action), color: "white",
                    borderRadius: 4, padding: "2px 8px",
                    fontSize: 10, fontWeight: "bold", display: "inline-block", marginTop: 4 }}>
                    {t.action}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </BorderGlow>
  );
}