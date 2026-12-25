// Menü tanımları
const NAV_ITEMS = [
  { id: 'dashboard', label: 'Genel Bakış' },
  { id: 'courses', label: 'Derslerim' },
  { id: 'assessments', label: 'Takvim ve Etkinlikler' },
];

// Menü simgeleri
function NavIcon({ id }) {
  if (id === 'dashboard') {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    );
  }

  if (id === 'courses') {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

// Sol navigasyon menüsü
export default function Sidebar({
  activePage,
  onNavigate,
  stats,
  isOpen,
  onClose,
  onLoadSample,
  onRequestClear,
  hasData,
}) {
  const highlightedNav = activePage === 'courseDetail' ? 'courses' : activePage;

  function handleSelect(pageId) {
    onNavigate(pageId);
    onClose();
  }

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-overlay"
          aria-hidden="true"
          onClick={onClose}
        />
      )}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark" aria-hidden="true">
            SR
          </div>
          <div className="brand-text">
            <strong>StudyRota</strong>
            <span>Akademik Dönem Paneli</span>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Menüyü kapat"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Ana menü">
          {NAV_ITEMS.map((item) => {
            const isActive = highlightedNav === item.id;
            let count = null;
            if (item.id === 'courses') count = stats.courseCount;
            if (item.id === 'assessments') count = stats.upcomingCount;

            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
                onClick={() => handleSelect(item.id)}
              >
                <span className="nav-item-left">
                  <NavIcon id={item.id} />
                  <span>{item.label}</span>
                </span>
                {count !== null && count > 0 && (
                  <span className="nav-count tabular-nums">{count}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <p className="sidebar-section-title">Veri Yönetimi</p>
          <button
            type="button"
            className="sidebar-util-btn"
            onClick={() => {
              onLoadSample();
              onClose();
            }}
          >
            Örnek Veri Yükle
          </button>
          {hasData && (
            <button
              type="button"
              className="sidebar-util-btn sidebar-util-danger"
              onClick={() => {
                onRequestClear();
                onClose();
              }}
            >
              Tüm Verileri Sıfırla
            </button>
          )}
          <p className="sidebar-storage-note">
            Veriler tarayıcında (LocalStorage) saklanır.
          </p>
        </div>
      </aside>
    </>
  );
}