import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { CheckCircle2, AlertTriangle, ShieldCheck, Ban, Smartphone } from "lucide-react";
import BorderGlow from "./components/react-bits/BorderGlow";

export function QRPayment({ amount, upiId, name, riskResult }) {
  const [show, setShow] = useState(false);
  const upiString = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(name || "Recipient")}&am=${amount}&cu=INR`;
  const isBlocked = riskResult?.action === "BLOCK";

  // Decision Colors
  const glowColorHSL = riskResult?.action === "ALLOW" ? "160 84 39" : "45 93 47";

  return (
    <div style={{ marginTop: 16 }}>
      {!isBlocked && (
        <button onClick={() => setShow(!show)}
          className="btn-pill"
          style={{ width: "100%", padding: 12, fontSize: 13, fontWeight: "bold" }}>
          <Smartphone size={16} style={{ marginRight: 6 }} /> Show UPI QR Code
        </button>
      )}
      {show && !isBlocked && (
        <div style={{ marginTop: 16 }}>
          <BorderGlow
            edgeSensitivity={30}
            glowColor={glowColorHSL}
            backgroundColor="#0d1526"
            borderRadius={12}
            glowRadius={25}
            glowIntensity={0.8}
            coneSpread={20}
            colors={riskResult?.action === "ALLOW" ? ['#00C49F', '#00E5B9', '#3B82F6'] : ['#FFBB28', '#FFD369', '#3B82F6']}
          >
            <div style={{ padding: 24, textAlign: "center" }}>
              <div style={{ background: "white", padding: 16,
                borderRadius: 12, display: "inline-block", marginBottom: 16 }}>
                <QRCodeSVG value={upiString} size={180} level="H" />
              </div>
              <div style={{ color: "#60a5fa", fontWeight: "bold", fontSize: 18, marginBottom: 4 }}>
                ₹{amount}
              </div>
              <div style={{ color: "#94a3b8", fontSize: 13, marginBottom: 4 }}>
                Pay to: {upiId}
              </div>
              <div style={{ color: "#475569", fontSize: 11, marginBottom: 16 }}>
                Scan with any UPI app
              </div>
              {riskResult && (
                <div style={{
                  background: riskResult.action === "ALLOW" ? "rgba(0,196,159,0.1)" : "rgba(255,187,40,0.1)",
                  border: `1px solid ${riskResult.action === "ALLOW" ? "#00C49F" : "#FFBB28"}`,
                  borderRadius: 8, padding: "8px 16px", fontSize: 12,
                  color: riskResult.action === "ALLOW" ? "#00C49F" : "#FFBB28",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                  {riskResult.action === "ALLOW" ? (
                    <>
                      <CheckCircle2 size={16} />
                      <span>AI Verified — Safe to scan</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle size={16} />
                      <span>Proceed with caution</span>
                    </>
                  )}
                </div>
              )}
              <div style={{ marginTop: 12, color: "#475569", fontSize: 10, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
                <ShieldCheck size={12} />
                <span>Fraud-scanned by UPI Fraud Detection System</span>
              </div>
            </div>
          </BorderGlow>
        </div>
      )}
      {isBlocked && (
        <div style={{ marginTop: 16, background: "rgba(255,68,68,0.1)",
          border: "1px solid #FF4444", borderRadius: 8,
          padding: 12, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, color: "#FF4444", fontSize: 13 }}>
          <Ban size={16} />
          <span>QR blocked — High risk transaction detected</span>
        </div>
      )}
    </div>
  );
}