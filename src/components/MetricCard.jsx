export function MetricCard({ label, value, subtitle, tone = "neutral", onClick, active }) {
  return (
    <button className={`metric metric-${tone} ${active ? "metric-active" : ""}`} onClick={onClick} type="button">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{subtitle}</small>
    </button>
  );
}
