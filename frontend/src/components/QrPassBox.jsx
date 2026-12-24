import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { apiRequest } from "../services/api.js";

export default function QrPassBox({
  eventId,
  initialToken = "",
  initialCheckedIn = false,
}) {
  const [token, setToken] = useState(initialToken);
  const [checkedIn, setCheckedIn] = useState(Boolean(initialCheckedIn));
  const [qrUrl, setQrUrl] = useState("");

  useEffect(() => {
    setToken(initialToken || "");
  }, [initialToken]);

  useEffect(() => {
    if (token || !eventId) return undefined;
    let active = true;
    apiRequest(`/api/events/${encodeURIComponent(eventId)}/registrations/pass`)
      .then((d) => {
        if (active && d?.pass) {
          setToken(d.pass.qrToken || "");
          setCheckedIn(Boolean(d.pass.checkedIn));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [eventId, token]);

  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    QRCode.toDataURL(token, { width: 180, margin: 2 })
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [token]);

  if (!token) return null;

  return (
    <div
      className="editor-subcard"
      style={{
        display: "flex",
        alignItems: "center",
        gap: "1.25rem",
        flexWrap: "wrap",
        marginTop: "1rem",
      }}
    >
      {qrUrl && (
        <img
          src={qrUrl}
          alt="Event QR Pass"
          width={140}
          height={140}
          style={{
            borderRadius: "8px",
            background: "#ffffff",
            padding: "6px",
            border: "1px solid var(--color-border)",
          }}
        />
      )}
      <div style={{ display: "grid", gap: "0.35rem" }}>
        <span className="card-kicker">EVENT QR PASS</span>
        <strong>Show this QR code at the check-in desk</strong>
        <p style={{ margin: 0, fontSize: "0.85rem" }}>
          Pass Token: <code>{token}</code>
        </p>
        <p style={{ margin: 0, fontSize: "0.85rem" }}>
          Status: <strong>{checkedIn ? "Checked In" : "Ready for Check-in"}</strong>
        </p>
      </div>
    </div>
  );
}
