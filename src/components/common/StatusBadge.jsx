// Durum ve harf notu rozeti
export default function StatusBadge({ children, tone = 'info', size = 'md' }) {
  return (
    <span className={`badge badge-${tone} badge-${size}`}>{children}</span>
  );
}