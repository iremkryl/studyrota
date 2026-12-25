import { COURSE_PRIORITIES } from '../../constants/courseOptions.js';

// Ders arama ve filtreleme çubuğu
export default function CourseFilters({
  searchQuery,
  onSearchChange,
  termFilter,
  onTermChange,
  termOptions,
  priorityFilter,
  onPriorityChange,
  statusFilter,
  onStatusChange,
  totalCount,
  filteredCount,
  hasActiveFilters,
  onResetFilters,
}) {
  return (
    <section className="panel-card filters-panel" aria-label="Ders filtreleri">
      <div className="filters-grid">
        <label className="filter-field filter-search">
          <span>Ders Ara</span>
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Ders adı, kod veya öğretim elemanı..."
          />
        </label>

        <label className="filter-field">
          <span>Dönem</span>
          <select
            value={termFilter}
            onChange={(event) => onTermChange(event.target.value)}
          >
            <option value="all">Tüm Dönemler</option>
            {termOptions.map((term) => (
              <option key={term} value={term}>
                {term}
              </option>
            ))}
          </select>
        </label>

        <label className="filter-field">
          <span>Önem Durumu</span>
          <select
            value={priorityFilter}
            onChange={(event) => onPriorityChange(event.target.value)}
          >
            <option value="all">Tümü</option>
            {COURSE_PRIORITIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <label className="filter-field">
          <span>Başarı Durumu</span>
          <select
            value={statusFilter}
            onChange={(event) => onStatusChange(event.target.value)}
          >
            <option value="all">Tümü</option>
            <option value="above_target">Hedefin Üstünde</option>
            <option value="below_target">Hedefin Altında</option>
            <option value="no_grades">Not Girilmemiş</option>
          </select>
        </label>
      </div>

      <div className="filters-meta-row">
        <span className="filters-count tabular-nums">
          {totalCount} dersten {filteredCount} ders listeleniyor
        </span>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn-text"
            onClick={onResetFilters}
          >
            Filtreleri Temizle
          </button>
        )}
      </div>
    </section>
  );
}