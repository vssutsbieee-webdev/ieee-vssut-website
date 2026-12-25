import { Component, Suspense } from "react";

class ChunkErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  componentDidCatch() {
    try {
      const key = "ieee_chunk_reload_once";
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, "1");
        window.location.reload();
      }
    } catch {
      // Ignore storage errors
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="section section--transparent">
          <div className="container">
            <div className="panel-card" style={{ textAlign: "center", gap: "12px" }}>
              <h2 className="panel-card__title">Could not load this view</h2>
              <p className="section-subtitle">
                A network interruption prevented loading this page.
              </p>
              <div>
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => window.location.reload()}
                >
                  Retry
                </button>
              </div>
            </div>
          </div>
        </section>
      );
    }
    return this.props.children;
  }
}

export function RouteLoadingFallback() {
  return (
    <section className="section section--transparent" aria-busy="true">
      <div className="container">
        <div className="panel-card">
          <p className="loading-text">Loading page…</p>
        </div>
      </div>
    </section>
  );
}

export default function RouteBoundary({ children, resetKey }) {
  return (
    <ChunkErrorBoundary resetKey={resetKey}>
      <Suspense fallback={<RouteLoadingFallback />}>{children}</Suspense>
    </ChunkErrorBoundary>
  );
}
