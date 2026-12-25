import { useCallback, useEffect, useRef, useState } from "react";
import { apiRequest } from "../../services/api.js";

export default function QrCheckInPanel() {
  const [scanToken, setScanToken] = useState("");
  const [checkingIn, setCheckingIn] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerNote, setScannerNote] = useState("");
  const [error, setError] = useState("");
  const [verifiedPass, setVerifiedPass] = useState(null);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const scanTimerRef = useRef(null);

  const stopScanner = useCallback(() => {
    if (scanTimerRef.current) {
      clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setScannerOpen(false);
  }, []);

  useEffect(() => () => stopScanner(), [stopScanner]);

  const performCheckIn = useCallback(async (rawToken) => {
    const clean = String(rawToken || "").trim();
    if (!clean) return;
    setCheckingIn(true);
    setError("");
    setVerifiedPass(null);
    try {
      const res = await apiRequest("/api/registrations/check-in", {
        method: "POST",
        body: { token: clean },
      });
      setVerifiedPass({
        alreadyCheckedIn: Boolean(res.alreadyCheckedIn),
        registration: res.registration || {},
      });
      setScanToken("");
    } catch (err) {
      setError(err.message || "QR pass verification failed.");
    } finally {
      setCheckingIn(false);
    }
  }, []);

  const handleToggleScanner = async () => {
    if (scannerOpen) {
      stopScanner();
      return;
    }
    setError("");
    setScannerNote("");
    setVerifiedPass(null);

    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setError(
        "Camera access requires HTTPS (or localhost). Open the site over https:// on mobile to scan QR passes."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      setScannerOpen(true);

      requestAnimationFrame(async () => {
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        try {
          await video.play();
        } catch {
          // Ignore autoplay restriction; playsInline handles it on mobile
        }

        if ("BarcodeDetector" in window) {
          let detector;
          try {
            detector = new window.BarcodeDetector({ formats: ["qr_code"] });
          } catch {
            detector = new window.BarcodeDetector();
          }
          scanTimerRef.current = setInterval(async () => {
            if (!videoRef.current || videoRef.current.readyState < 2) return;
            try {
              const codes = await detector.detect(videoRef.current);
              const raw = codes?.[0]?.rawValue;
              if (raw) {
                stopScanner();
                setScanToken(raw);
                await performCheckIn(raw);
              }
            } catch {
              // Ignore transient frame decode errors
            }
          }, 350);
        } else {
          setScannerNote(
            "Live camera QR auto-scan is not supported in this browser. Paste the QR token below to verify."
          );
        }
      });
    } catch (err) {
      setError(err.message || "Could not open camera.");
    }
  };

  return (
    <div className="panel-card editor-qr-panel">
      <div>
        <span className="eyebrow">EDITOR CHECK-IN &amp; VERIFICATION</span>
        <h2 className="panel-card__title">Scan Participant QR Pass</h2>
        <p className="section-subtitle">
          Verify event entry passes using your mobile or laptop camera, or paste
          a pass token below.
        </p>
      </div>

      {error && (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          performCheckIn(scanToken);
        }}
        className="editor-qr-form"
      >
        <input
          type="text"
          className="editor-qr-form__input"
          placeholder="Paste QR pass token…"
          value={scanToken}
          onChange={(e) => setScanToken(e.target.value)}
        />
        <div className="editor-qr-form__actions">
          <button
            type="submit"
            className="btn btn--primary btn--sm"
            disabled={checkingIn || !scanToken.trim()}
          >
            {checkingIn ? "Verifying…" : "Verify & Check In"}
          </button>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={handleToggleScanner}
          >
            {scannerOpen ? "Close Camera" : "Open Camera Scan"}
          </button>
        </div>
      </form>

      {scannerOpen && (
        <div className="qr-scanner-box editor-qr-box">
          <video
            ref={videoRef}
            className="qr-scanner-box__video"
            playsInline
            muted
            autoPlay
          />
          <p className="qr-scanner-box__hint">
            {scannerNote || "Point your camera at the participant's QR pass…"}
          </p>
        </div>
      )}

      {verifiedPass && (
        <div className="editor-subcard editor-qr-result" role="status">
          <span className="card-kicker">
            {verifiedPass.alreadyCheckedIn
              ? "ALREADY CHECKED IN"
              : "VERIFIED & CHECKED IN"}
          </span>
          <h3 style={{ margin: "0.25rem 0" }}>
            {verifiedPass.registration.fullName || "Participant"}
          </h3>
          {verifiedPass.registration.email && (
            <p style={{ margin: "0.15rem 0", fontSize: "0.88rem" }}>
              {verifiedPass.registration.email}
            </p>
          )}
          {verifiedPass.registration.eventTitle && (
            <p style={{ margin: "0.15rem 0", fontSize: "0.88rem" }}>
              <strong>Event:</strong> {verifiedPass.registration.eventTitle}
            </p>
          )}
          {verifiedPass.registration.teamName && (
            <p style={{ margin: "0.15rem 0", fontSize: "0.88rem" }}>
              <strong>Team:</strong> {verifiedPass.registration.teamName}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
