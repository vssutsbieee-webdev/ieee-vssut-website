import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import PageBanner from "../components/PageBanner.jsx";
import PageTicker from "../components/PageTicker.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { API_BASE, apiRequest } from "../services/api.js";

export default function CertificateVerifyPage() {
  const { certificateId: paramId } = useParams();
  const [searchParams] = useSearchParams();
  const initialId = paramId || searchParams.get("id") || "";
  const { user } = useAuth();
  const [certInput, setCertInput] = useState(initialId);
  const [verifiedCert, setVerifiedCert] = useState(null);
  const [verifyError, setVerifyError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [myCerts, setMyCerts] = useState([]);

  const runVerify = async (idToVerify) => {
    const clean = String(idToVerify || "").trim();
    if (!clean) return;
    setVerifying(true);
    setVerifyError("");
    setVerifiedCert(null);
    try {
      const data = await apiRequest(
        `/api/certificates/verify/${encodeURIComponent(clean)}`
      );
      setVerifiedCert(data.certificate || null);
    } catch (err) {
      setVerifyError(err.message || "Certificate not found or not unlocked.");
    } finally {
      setVerifying(false);
    }
  };

  useEffect(() => {
    if (initialId) {
      setCertInput(initialId);
      runVerify(initialId);
    }
  }, [initialId]);

  useEffect(() => {
    if (!user) {
      setMyCerts([]);
      return;
    }
    let active = true;
    apiRequest("/api/certificates/my")
      .then((data) => {
        if (active && Array.isArray(data?.items)) {
          setMyCerts(data.items);
        }
      })
      .catch(() => {
        if (active) setMyCerts([]);
      });
    return () => {
      active = false;
    };
  }, [user]);

  return (
    <div className="events-page">
      <PageBanner
        eyebrow="CREDENTIALS"
        title="Certificate Verification"
        subtitle="Verify official IEEE VSSUT Student Branch participation and merit certificates."
      />

      <section className="section section--transparent">
        <div className="container" style={{ display: "grid", gap: "1.5rem" }}>
          <form
            className="panel-card auth-form"
            onSubmit={(e) => {
              e.preventDefault();
              runVerify(certInput);
            }}
          >
            <h2 className="panel-card__title">Verify a Certificate ID</h2>
            <div className="form-field">
              <label htmlFor="cert-id-input">Certificate ID</label>
              <input
                id="cert-id-input"
                type="text"
                placeholder="e.g. IEEE-VSSUT-VIBE2VIS-A1B2C3D4"
                value={certInput}
                onChange={(e) => setCertInput(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={verifying}
            >
              {verifying ? "Verifying…" : "Verify Certificate"}
            </button>

            {verifyError && (
              <p className="auth-feedback auth-feedback--error">{verifyError}</p>
            )}

            {verifiedCert && (
              <div className="editor-subcard" style={{ marginTop: "0.75rem" }}>
                <span className="card-kicker">VERIFIED CERTIFICATE</span>
                <h3 style={{ margin: "0.25rem 0" }}>
                  {verifiedCert.recipientName}
                </h3>
                <p style={{ margin: "0.25rem 0" }}>
                  <strong>Event:</strong> {verifiedCert.eventTitle}
                </p>
                <p style={{ margin: "0.25rem 0" }}>
                  <strong>Role:</strong> {verifiedCert.role}
                </p>
                <p style={{ margin: "0.25rem 0" }}>
                  <strong>Certificate ID:</strong>{" "}
                  <code>{verifiedCert.certificateId}</code>
                </p>
                {verifiedCert.issuedAt && (
                  <p style={{ margin: "0.25rem 0", fontSize: "0.88rem" }}>
                    <strong>Issued:</strong>{" "}
                    {new Date(verifiedCert.issuedAt).toLocaleDateString()}
                  </p>
                )}
                <div style={{ marginTop: "0.6rem" }}>
                  <a
                    href={`${API_BASE}/api/certificates/download/${encodeURIComponent(
                      verifiedCert.certificateId
                    )}`}
                    className="btn btn--primary btn--sm"
                    download
                  >
                    Download PDF Certificate
                  </a>
                </div>
              </div>
            )}
          </form>

          {user && (
            <div className="panel-card">
              <h2 className="panel-card__title">My Certificates</h2>
              {myCerts.length === 0 ? (
                <p className="section-subtitle">
                  You have no unlocked certificates yet.
                </p>
              ) : (
                <div style={{ display: "grid", gap: "0.75rem" }}>
                  {myCerts.map((c) => (
                    <div key={c._id} className="editor-item-row">
                      <div>
                        <strong>{c.eventTitle}</strong>
                        <p style={{ margin: 0, fontSize: "0.85rem" }}>
                          {c.role} · <code>{c.certificateId}</code>
                        </p>
                      </div>
                      <div className="editor-item-row__actions">
                        <a
                          href={`${API_BASE}/api/certificates/download/${encodeURIComponent(
                            c.certificateId
                          )}`}
                          className="btn btn--primary btn--sm"
                          download
                        >
                          Download PDF
                        </a>
                        <button
                          type="button"
                          className="btn btn--secondary btn--sm"
                          onClick={() => {
                            setCertInput(c.certificateId);
                            runVerify(c.certificateId);
                          }}
                        >
                          Verify
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <PageTicker label="Credentials & Verification" />
    </div>
  );
}
