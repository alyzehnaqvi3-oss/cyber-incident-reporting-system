export default function StatCard({ icon: Icon, label, value, hint, tone = "#3b82f6" }) {
  return (
    <div className="cy-card cy-stat h-100" style={{ "--tone": tone }}>
      <div className="d-flex justify-content-between align-items-start">
        <span className="cy-stat-label">{label}</span>
        <span className="cy-stat-icon"><Icon size={18} /></span>
      </div>
      <div className="cy-stat-value">{value}</div>
      {hint && <div className="cy-stat-hint">{hint}</div>}
    </div>
  );
}
