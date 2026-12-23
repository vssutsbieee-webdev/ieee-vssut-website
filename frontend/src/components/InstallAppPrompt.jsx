import { useEffect, useState } from "react";

const DISMISS_KEY = "ieee_vssut_pwa_dismissed";

export default function InstallAppPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.matchMedia?.("(display-mode: standalone)").matches) {
      return undefined;
    }
    if (sessionStorage.getItem(DISMISS_KEY) === "1") {
      return undefined;
    }

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setVisible(true);
    };

    const handleInstalled = () => {
      setDeferredPrompt(null);
      setVisible(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  if (!visible || !deferredPrompt) return null;

  const handleInstall = async () => {
    try {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setVisible(false);
      }
    } finally {
      setDeferredPrompt(null);
    }
  };

  const handleDismiss = () => {
    sessionStorage.setItem(DISMISS_KEY, "1");
    setVisible(false);
  };

  return (
    <aside className="pwa-install-banner" role="dialog" aria-label="Install app">
      <img
        src="/icons/icon-192.png"
        alt=""
        className="pwa-install-banner__icon"
      />
      <div className="pwa-install-banner__text">
        <strong>Install IEEE VSSUT</strong>
        <span>Quick access from your home screen</span>
      </div>
      <div className="pwa-install-banner__actions">
        <button
          type="button"
          className="pwa-install-banner__btn"
          onClick={handleInstall}
        >
          Install
        </button>
        <button
          type="button"
          className="pwa-install-banner__dismiss"
          onClick={handleDismiss}
          aria-label="Dismiss install prompt"
        >
          &times;
        </button>
      </div>
    </aside>
  );
}
