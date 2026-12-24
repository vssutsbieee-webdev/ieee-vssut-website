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
    <div className="editor-subcard qr-pass-card">
      {qrUrl && (
        <img
          src={qrUrl}
          alt="Event QR Pass"
          width={140}
          height={140}
          className="qr-pass-card__img"
        />
      )}
      <div className="qr-pass-card__info">
        <span className="card-kicker">EVENT QR PASS</span>
        <strong className="qr-pass-card__heading">
          Show this QR code at the check-in desk
        </strong>
        <p className="qr-pass-card__meta qr-pass-card__token">
          <span>Pass Token:</span> <code>{token}</code>
        </p>
        <p className="qr-pass-card__meta">
          Status: <strong>{checkedIn ? "Checked In" : "Ready for Check-in"}</strong>
        </p>
      </div>
    </div>
  );
}
