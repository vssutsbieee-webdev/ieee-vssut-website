export default function PageTicker({ label = "Events & Initiatives" }) {
  return (
    <div className="events-ticker" aria-hidden="true">
      <div className="events-ticker__track">
        <span>IEEE VSSUT Student Branch ·</span>
        <span>{label} ·</span>
        <span>IEEE VSSUT Student Branch ·</span>
        <span>Burla, Odisha ·</span>
        <span>IEEE VSSUT Student Branch ·</span>
        <span>{label} ·</span>
        <span>IEEE VSSUT Student Branch ·</span>
        <span>Burla, Odisha ·</span>
      </div>
    </div>
  );
}
