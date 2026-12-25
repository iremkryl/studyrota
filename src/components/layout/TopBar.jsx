import { GRADING_SCALES } from '../../constants/gradingScales.js';

// Üst kontrol çubuğu
export default function TopBar({
  title,
  subtitle,
  gradingScaleId,
  onScaleChange,
  averageMode,
  onAverageModeChange,
  onOpenMobileMenu,
  actions,
}) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Menüyü aç"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </button>

        <div className="topbar-heading">
          <h1 className="topbar-title">{title}</h1>
          {subtitle && <p className="topbar-subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="topbar-controls">
        <label className="compact-select">
          <span>Harf Ölçeği</span>
          <select
            value={gradingScaleId}
            onChange={(event) => onScaleChange(event.target.value)}
          >
            {GRADING_SCALES.map((scale) => (
              <option key={scale.id} value={scale.id}>
                {scale.shortLabel}
              </option>
            ))}
          </select>
        </label>

        <label className="compact-select">
          <span>Dönem Hesabı</span>
          <select
            value={averageMode}
            onChange={(event) => onAverageModeChange(event.target.value)}
          >
            <option value="weighted">Kredi Ağırlıklı</option>
            <option value="arithmetic">Aritmetik</option>
          </select>
        </label>

        {actions && <div className="topbar-actions">{actions}</div>}
      </div>
    </header>
  );
}