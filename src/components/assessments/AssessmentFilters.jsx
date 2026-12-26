import { ASSESSMENT_TYPES } from '../../constants/assessmentTypes.js';

// Etkinlik arama ve filtreleme bileşeni
export default function AssessmentFilters({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  statusCounts,
  courseFilter,
  onCourseChange,
  courses,
  typeFilter,
  onTypeChange,
  totalCount,
  filteredCount,
  hasActiveFilters,
  onResetFilters,
}) {
  const statusTabs = [
    { id: 'all', label: 'Tümü', count: statusCounts.all },
    { id: 'upcoming', label: 'Yaklaşan', count: statusCounts.upcoming },
    { id: 'overdue', label: 'Geciken', count: statusCounts.overdue },
    { id: 'completed', label: 'Tamamlandı', count: statusCounts.completed },
  ];

  return (
    <section className="panel-card filters-panel" aria-label="Filtreler">
      <div className="status-tabs" role="tablist" aria-label="Durum">
        {statusTabs.map((tab) => {
          const isActive = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`status-tab ${isActive ? 'status-tab-active' : ''}`}
              onClick={() => onStatusChange(tab.id)}
            >
              <span>{tab.label}</span>
              <span className="status-tab-count tabular-nums">{tab.count}</span>
            </button>
          );
        })}
      </div>

      <div className="assessment-filters-grid">
        <label className="filter-field">
          <span>Ara</span>
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Başlık, ders..."
          />
        </label>

        <label className="filter-field">
          <span>Ders</span>
          <select
            value={courseFilter}
            onChange={(event) => onCourseChange(event.target.value)}
          >
            <option value="all">Tümü</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.code} — {course.name}
              </option>
            ))}
          </select>
        </label>

        <label className="filter-field">
          <span>Tür</span>
          <select
            value={typeFilter}
            onChange={(event) => onTypeChange(event.target.value)}
          >
            <option value="all">Tümü</option>
            {ASSESSMENT_TYPES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="filters-meta-row">
        <span className="filters-count tabular-nums">
          {hasActiveFilters
            ? `${filteredCount} / ${totalCount} kayıt`
            : `${totalCount} kayıt`}
        </span>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn-text"
            onClick={onResetFilters}
          >
            Temizle
          </button>
        )}
      </div>
    </section>
  );
}