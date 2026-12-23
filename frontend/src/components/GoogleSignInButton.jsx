import { useEffect, useRef, useState } from "react";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

export default function GoogleSignInButton({ onCredential, onError }) {
  const btnRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return undefined;

    function initButton() {
      if (!window.google?.accounts?.id || !btnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (response) => {
          if (response?.credential) {
            onCredential(response.credential);
          } else if (onError) {
            onError("Google sign-in did not return a credential.");
          }
        },
      });
      btnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(btnRef.current, {
        theme: "outline",
        size: "large",
        width: 340,
        text: "continue_with",
      });
      setReady(true);
    }

    if (window.google?.accounts?.id) {
      initButton();
      return undefined;
    }

    const existing = document.querySelector(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existing) {
      existing.addEventListener("load", initButton);
      return () => existing.removeEventListener("load", initButton);
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initButton;
    script.onerror = () => {
      if (onError) onError("Unable to load Google Sign-In script.");
    };
    document.head.appendChild(script);
    return undefined;
  }, [onCredential, onError]);

  if (!GOOGLE_CLIENT_ID) {
    return (
      <div className="auth-google-hint">
        Google Sign-In is ready—set <code>VITE_GOOGLE_CLIENT_ID</code> in{" "}
        <code>frontend/.env</code> (and <code>GOOGLE_CLIENT_ID</code> in{" "}
        <code>backend/.env</code>) to enable it.
      </div>
    );
  }

  return (
    <div className="auth-google-wrap">
      <div ref={btnRef} />
      {!ready && <span className="auth-google-loading">Loading Google Sign-In…</span>}
    </div>
  );
}
