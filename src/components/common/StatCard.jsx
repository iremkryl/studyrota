// KPI özet kartı
export default function StatCard({
  label,
  value,
  subtitle,
  tone = 'default',
  meta,
}) {
  return (
    <article className={`stat-card stat-card-${tone}`}>
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        {meta && <div className="stat-meta">{meta}</div>}
      </div>
      <div className="stat-value tabular-nums">{value}</div>
      {subtitle && <p className="stat-subtitle">{subtitle}</p>}
    </article>
  );
}