import { useState } from 'react';
import AssessmentFilters from '../components/assessments/AssessmentFilters.jsx';
import AssessmentRow from '../components/assessments/AssessmentRow.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { getDueDateStatus } from '../utils/dateHelpers.js';
import { hasValidScore } from '../utils/gradeCalculations.js';

// Tüm derslerin sınav ve teslim yönetim sayfası
export default function AssessmentsPage({
  courses,
  assessments,
  gradingScaleId,
  onAddCourse,
  onAddAssessment,
  onEditAssessment,
  onDeleteAssessment,
  onQuickScoreSave,
  onOpenCourseDetail,
  onLoadSample,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [courseFilter, setCourseFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  // Hızlı ders eşleştirme haritası
  const courseMap = new Map(courses.map((course) => [course.id, course]));
  const scopedAssessments = assessments.filter((item) =>
    courseMap.has(item.courseId)
  );

  // Durum sayaçları
  const statusCounts = {
    all: scopedAssessments.length,
    upcoming: 0,
    overdue: 0,
    completed: 0,
  };

  for (const item of scopedAssessments) {
    const scored = hasValidScore(item.score);
    const dueStatus = getDueDateStatus(item.dueDate, scored);
    if (dueStatus === 'completed') {
      statusCounts.completed += 1;
    } else if (dueStatus === 'overdue') {
      statusCounts.overdue += 1;
    } else {
      statusCounts.upcoming += 1;
    }
  }

  // Türkçe uyumlu arama ve filtreleme
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase('tr-TR');

  const filtered = scopedAssessments.filter((item) => {
    const course = courseMap.get(item.courseId);
    const scored = hasValidScore(item.score);
    const dueStatus = getDueDateStatus(item.dueDate, scored);

    if (statusFilter === 'completed' && dueStatus !== 'completed') {
      return false;
    }
    if (statusFilter === 'overdue' && dueStatus !== 'overdue') {
      return false;
    }
    if (
      statusFilter === 'upcoming' &&
      (dueStatus === 'completed' || dueStatus === 'overdue')
    ) {
      return false;
    }

    if (courseFilter !== 'all' && item.courseId !== courseFilter) {
      return false;
    }

    if (typeFilter !== 'all' && item.type !== typeFilter) {
      return false;
    }

    if (normalizedQuery) {
      const haystack = `${item.title} ${item.notes || ''} ${course?.code || ''} ${course?.name || ''}`.toLocaleLowerCase('tr-TR');
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });

  // Önce geciken ve yaklaşanlar (tarih sırasıyla), sonra tamamlananlar
  const sortedAssessments = [...filtered].sort((a, b) => {
    const aDone = hasValidScore(a.score);
    const bDone = hasValidScore(b.score);
    if (aDone !== bDone) return aDone ? 1 : -1;

    if (!a.dueDate && !b.dueDate) return a.title.localeCompare(b.title, 'tr');
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;

    return aDone
      ? b.dueDate.localeCompare(a.dueDate)
      : a.dueDate.localeCompare(b.dueDate);
  });

  const hasActiveFilters =
    normalizedQuery.length > 0 ||
    statusFilter !== 'all' ||
    courseFilter !== 'all' ||
    typeFilter !== 'all';

  function handleResetFilters() {
    setSearchQuery('');
    setStatusFilter('all');
    setCourseFilter('all');
    setTypeFilter('all');
  }

  if (courses.length === 0) {
    return (
      <EmptyState
        title="Önce ders ekle"
        description="Etkinlikler bir derse bağlıdır."
        actionLabel="+ Ders"
        onAction={onAddCourse}
        secondaryLabel="Örnek Veri"
        onSecondaryAction={onLoadSample}
      />
    );
  }

  if (scopedAssessments.length === 0) {
    return (
      <EmptyState
        title="Henüz etkinlik yok"
        description="Sınav, ödev veya proje ekle."
        actionLabel="+ Etkinlik"
        onAction={onAddAssessment}
      />
    );
  }

  return (
    <div className="assessments-page">
      <AssessmentFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        statusCounts={statusCounts}
        courseFilter={courseFilter}
        onCourseChange={setCourseFilter}
        courses={courses}
        typeFilter={typeFilter}
        onTypeChange={setTypeFilter}
        totalCount={scopedAssessments.length}
        filteredCount={sortedAssessments.length}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
      />

      {sortedAssessments.length === 0 ? (
        <EmptyState
          title="Sonuç yok"
          description="Arama veya filtreleri değiştir."
          actionLabel="Temizle"
          onAction={handleResetFilters}
        />
      ) : (
        <section className="panel-card assessments-table-card">
          <div className="assessment-list">
            <div
              className="assessment-list-head assessment-list-head-with-course"
              aria-hidden="true"
            >
              <span>Değerlendirme</span>
              <span>Ders</span>
              <span>Ağırlık</span>
              <span>Tarih</span>
              <span>Not</span>
              <span className="text-right">İşlem</span>
            </div>

            {sortedAssessments.map((item) => (
              <AssessmentRow
                key={item.id}
                assessment={item}
                course={courseMap.get(item.courseId)}
                showCourse
                gradingScaleId={gradingScaleId}
                onEdit={onEditAssessment}
                onDelete={onDeleteAssessment}
                onQuickScoreSave={onQuickScoreSave}
                onOpenCourse={onOpenCourseDetail}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}