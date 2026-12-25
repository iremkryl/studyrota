import { useState } from 'react';
import CourseFilters from '../components/courses/CourseFilters.jsx';
import CourseCard from '../components/courses/CourseCard.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { TERM_OPTIONS } from '../constants/courseOptions.js';
import { calculateCourseMetrics } from '../utils/gradeCalculations.js';

// Ders yönetim ve filtreleme sayfası
export default function CoursesPage({
  courses,
  assessments,
  gradingScaleId,
  onAddCourse,
  onEditCourse,
  onDeleteCourse,
  onOpenCourseDetail,
  onLoadSample,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [termFilter, setTermFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Mevcut dönem listesi
  const termOptions = Array.from(
    new Set([...courses.map((course) => course.term), ...TERM_OPTIONS])
  );

  // Ders metriklerini hesapla
  const enrichedCourses = courses.map((course) => {
    const courseAssessments = assessments.filter(
      (item) => item.courseId === course.id
    );
    const metrics = calculateCourseMetrics(
      course,
      courseAssessments,
      gradingScaleId
    );
    return { course, metrics };
  });

  // Türkçe uyumlu arama ve filtreleme
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase('tr-TR');

  const filteredCourses = enrichedCourses.filter(({ course, metrics }) => {
    if (normalizedQuery) {
      const haystack = `${course.name} ${course.code} ${course.instructor || ''}`.toLocaleLowerCase('tr-TR');
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }

    if (termFilter !== 'all' && course.term !== termFilter) {
      return false;
    }

    if (priorityFilter !== 'all' && course.priority !== priorityFilter) {
      return false;
    }

    if (statusFilter === 'above_target') {
      return metrics.weightedAverage !== null && !metrics.isBelowTarget;
    }

    if (statusFilter === 'below_target') {
      return metrics.weightedAverage !== null && metrics.isBelowTarget;
    }

    if (statusFilter === 'no_grades') {
      return metrics.weightedAverage === null;
    }

    return true;
  });

  const hasActiveFilters =
    normalizedQuery.length > 0 ||
    termFilter !== 'all' ||
    priorityFilter !== 'all' ||
    statusFilter !== 'all';

  function handleResetFilters() {
    setSearchQuery('');
    setTermFilter('all');
    setPriorityFilter('all');
    setStatusFilter('all');
  }

  if (courses.length === 0) {
    return (
      <EmptyState
        title="Henüz ders eklemedin"
        description="Kendi derslerini ekleyerek başlayabilir ya da örnek dönem verisiyle tüm filtre ve ortalama hesaplarını hemen inceleyebilirsin."
        actionLabel="+ İlk Dersini Ekle"
        onAction={onAddCourse}
        secondaryLabel="Örnek Veri Yükle"
        onSecondaryAction={onLoadSample}
      />
    );
  }

  return (
    <div className="courses-page">
      <CourseFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        termFilter={termFilter}
        onTermChange={setTermFilter}
        termOptions={termOptions}
        priorityFilter={priorityFilter}
        onPriorityChange={setPriorityFilter}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        totalCount={courses.length}
        filteredCount={filteredCourses.length}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
      />

      {filteredCourses.length === 0 ? (
        <EmptyState
          title="Filtreyle eşleşen ders bulunamadı"
          description="Arama metnini değiştirebilir veya aktif filtreleri temizleyerek tüm derslerini görüntüleyebilirsin."
          actionLabel="Filtreleri Temizle"
          onAction={handleResetFilters}
        />
      ) : (
        <section className="courses-grid" aria-label="Ders listesi">
          {filteredCourses.map(({ course, metrics }) => (
            <CourseCard
              key={course.id}
              course={course}
              metrics={metrics}
              onOpenDetail={onOpenCourseDetail}
              onEdit={onEditCourse}
              onDelete={onDeleteCourse}
            />
          ))}
        </section>
      )}
    </div>
  );
}