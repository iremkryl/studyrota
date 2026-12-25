import { useEffect, useState } from 'react';
import Sidebar from './components/layout/Sidebar.jsx';
import TopBar from './components/layout/TopBar.jsx';
import StatCard from './components/common/StatCard.jsx';
import ProgressBar from './components/common/ProgressBar.jsx';
import StatusBadge from './components/common/StatusBadge.jsx';
import ConfirmDialog from './components/common/ConfirmDialog.jsx';
import EmptyState from './components/common/EmptyState.jsx';
import CourseFormModal from './components/courses/CourseFormModal.jsx';
import AssessmentFormModal from './components/assessments/AssessmentFormModal.jsx';
import CoursesPage from './pages/CoursesPage.jsx';
import CourseDetailPage from './pages/CourseDetailPage.jsx';
import { getGradingScaleById } from './constants/gradingScales.js';
import { createSampleData } from './constants/sampleData.js';
import {
  calculateTermSummary,
  hasValidScore,
} from './utils/gradeCalculations.js';
import { generateId } from './utils/idGenerator.js';
import {
  clearAppData,
  createEmptyState,
  loadAppData,
  saveAppData,
} from './utils/storage.js';

// Sayfa başlık eşleşmeleri
const PAGE_META = {
  dashboard: {
    title: 'Genel Bakış',
    subtitle: 'Dönem ortalaman, yaklaşan etkinlikler ve ders hedeflerin tek panelde.',
  },
  courses: {
    title: 'Derslerim',
    subtitle: 'Derslerini ekle, düzenle, filtrele ve not detaylarını yönet.',
  },
  courseDetail: {
    title: 'Ders Detayı',
    subtitle: 'Değerlendirme bileşenleri ve canlı hedef not hesabı.',
  },
  assessments: {
    title: 'Takvim ve Etkinlikler',
    subtitle: 'Vize, final, ödev, quiz ve proje tarihlerini tek ekranda takip et.',
  },
};

export default function App() {
  // Kalıcı uygulama verisi
  const [appData, setAppData] = useState(() => loadAppData());
  const [activePage, setActivePage] = useState('dashboard');
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Ders pencere durumları
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [courseToDelete, setCourseToDelete] = useState(null);

  // Değerlendirme pencere durumları
  const [isAssessmentModalOpen, setIsAssessmentModalOpen] = useState(false);
  const [editingAssessment, setEditingAssessment] = useState(null);
  const [assessmentDefaultCourseId, setAssessmentDefaultCourseId] = useState(null);
  const [lockAssessmentCourse, setLockAssessmentCourse] = useState(false);
  const [assessmentToDelete, setAssessmentToDelete] = useState(null);

  // Veri değiştiğinde LocalStorage'a kaydet
  useEffect(() => {
    saveAppData(appData);
  }, [appData]);

  const { settings, courses, assessments } = appData;
  const activeScale = getGradingScaleById(settings.gradingScaleId);

  const summary = calculateTermSummary(
    courses,
    assessments,
    settings.gradingScaleId,
    settings.averageMode
  );

  const courseIds = new Set(courses.map((course) => course.id));
  const upcomingCount = assessments.filter(
    (item) => courseIds.has(item.courseId) && !hasValidScore(item.score)
  ).length;

  const hasData = courses.length > 0 || assessments.length > 0;
  const selectedCourse =
    courses.find((course) => course.id === selectedCourseId) || null;

  const currentMeta =
    activePage === 'courseDetail' && selectedCourse
      ? {
          title: `${selectedCourse.code} — ${selectedCourse.name}`,
          subtitle: `${selectedCourse.term} · ${selectedCourse.credit} kredi`,
        }
      : PAGE_META[activePage] || PAGE_META.dashboard;

  const linkedAssessmentCount = courseToDelete
    ? assessments.filter((item) => item.courseId === courseToDelete.id).length
    : 0;

  // Ayar güncelleme
  function handleScaleChange(scaleId) {
    setAppData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        gradingScaleId: scaleId,
      },
    }));
  }

  function handleAverageModeChange(mode) {
    setAppData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        averageMode: mode,
      },
    }));
  }

  // Sayfa geçişi
  function handleNavigate(pageId) {
    if (pageId !== 'courseDetail') {
      setSelectedCourseId(null);
    }
    setActivePage(pageId);
  }

  function handleOpenCourseDetail(courseId) {
    setSelectedCourseId(courseId);
    setActivePage('courseDetail');
  }

  // Ders ekleme ve güncelleme
  function handleOpenNewCourseModal() {
    setEditingCourse(null);
    setIsCourseModalOpen(true);
  }

  function handleOpenEditCourseModal(course) {
    setEditingCourse(course);
    setIsCourseModalOpen(true);
  }

  function handleCloseCourseModal() {
    setIsCourseModalOpen(false);
    setEditingCourse(null);
  }

  function handleSaveCourse(formValues) {
    const now = new Date().toISOString();

    if (editingCourse) {
      setAppData((prev) => ({
        ...prev,
        courses: prev.courses.map((course) =>
          course.id === editingCourse.id
            ? { ...course, ...formValues, updatedAt: now }
            : course
        ),
      }));
    } else {
      const newCourse = {
        id: generateId('crs'),
        ...formValues,
        createdAt: now,
        updatedAt: now,
      };
      setAppData((prev) => ({
        ...prev,
        courses: [...prev.courses, newCourse],
      }));
    }

    handleCloseCourseModal();
  }

  // Kademeli ders silme
  function handleConfirmDeleteCourse() {
    if (!courseToDelete) return;

    const deletedId = courseToDelete.id;
    setAppData((prev) => ({
      ...prev,
      courses: prev.courses.filter((course) => course.id !== deletedId),
      assessments: prev.assessments.filter(
        (item) => item.courseId !== deletedId
      ),
    }));

    if (selectedCourseId === deletedId) {
      setSelectedCourseId(null);
      setActivePage('courses');
    }

    setCourseToDelete(null);
  }

  // Değerlendirme ekleme ve güncelleme
  function handleOpenNewAssessmentModal(courseId = null, lockCourse = false) {
    setEditingAssessment(null);
    setAssessmentDefaultCourseId(courseId || (courses[0] ? courses[0].id : null));
    setLockAssessmentCourse(lockCourse);
    setIsAssessmentModalOpen(true);
  }

  function handleOpenEditAssessmentModal(assessment, lockCourse = false) {
    setEditingAssessment(assessment);
    setAssessmentDefaultCourseId(assessment.courseId);
    setLockAssessmentCourse(lockCourse);
    setIsAssessmentModalOpen(true);
  }

  function handleCloseAssessmentModal() {
    setIsAssessmentModalOpen(false);
    setEditingAssessment(null);
    setAssessmentDefaultCourseId(null);
    setLockAssessmentCourse(false);
  }

  function handleSaveAssessment(formValues) {
    const now = new Date().toISOString();

    if (editingAssessment) {
      setAppData((prev) => ({
        ...prev,
        assessments: prev.assessments.map((item) =>
          item.id === editingAssessment.id
            ? { ...item, ...formValues, updatedAt: now }
            : item
        ),
      }));
    } else {
      const newAssessment = {
        id: generateId('asm'),
        ...formValues,
        createdAt: now,
        updatedAt: now,
      };
      setAppData((prev) => ({
        ...prev,
        assessments: [...prev.assessments, newAssessment],
      }));
    }

    handleCloseAssessmentModal();
  }

  // Tekil değerlendirme silme
  function handleConfirmDeleteAssessment() {
    if (!assessmentToDelete) return;

    const deletedId = assessmentToDelete.id;
    setAppData((prev) => ({
      ...prev,
      assessments: prev.assessments.filter((item) => item.id !== deletedId),
    }));
    setAssessmentToDelete(null);
  }

  // Örnek veri yükleme
  function handleLoadSample() {
    setAppData(createSampleData());
    setSelectedCourseId(null);
    setActivePage('dashboard');
  }

  // Tüm verileri sıfırlama
  function handleConfirmClear() {
    clearAppData();
    setAppData(createEmptyState());
    setSelectedCourseId(null);
    setIsClearDialogOpen(false);
    setActivePage('dashboard');
  }

  // Üst çubuk aksiyonu
  let topBarActions = null;
  if (activePage === 'courseDetail' && selectedCourse) {
    topBarActions = (
      <button
        type="button"
        className="btn btn-primary btn-sm"
        onClick={() => handleOpenNewAssessmentModal(selectedCourse.id, true)}
      >
        + Bileşen Ekle
      </button>
    );
  } else if (activePage === 'courses' || activePage === 'dashboard') {
    topBarActions = (
      <button
        type="button"
        className="btn btn-primary btn-sm"
        onClick={handleOpenNewCourseModal}
      >
        + Yeni Ders Ekle
      </button>
    );
  }

  // Aktif sayfa içeriği
  function renderMainContent() {
    if (activePage === 'courses') {
      return (
        <CoursesPage
          courses={courses}
          assessments={assessments}
          gradingScaleId={settings.gradingScaleId}
          onAddCourse={handleOpenNewCourseModal}
          onEditCourse={handleOpenEditCourseModal}
          onDeleteCourse={setCourseToDelete}
          onOpenCourseDetail={handleOpenCourseDetail}
          onLoadSample={handleLoadSample}
        />
      );
    }

    if (activePage === 'courseDetail' && selectedCourse) {
      const courseAssessments = assessments.filter(
        (item) => item.courseId === selectedCourse.id
      );

      return (
        <CourseDetailPage
          key={`${selectedCourse.id}-${selectedCourse.targetScore}`}
          course={selectedCourse}
          assessments={courseAssessments}
          gradingScaleId={settings.gradingScaleId}
          onBack={() => handleNavigate('courses')}
          onEditCourse={handleOpenEditCourseModal}
          onDeleteCourse={setCourseToDelete}
          onAddAssessment={(courseId) =>
            handleOpenNewAssessmentModal(courseId, true)
          }
          onEditAssessment={(assessment) =>
            handleOpenEditAssessmentModal(assessment, true)
          }
          onDeleteAssessment={setAssessmentToDelete}
        />
      );
    }

    if (!hasData) {
      return (
        <EmptyState
          title="Henüz kayıtlı dersin yok"
          description="Kendi derslerini ekleyerek başlayabilir ya da paneli dolu görmek için örnek dönem verisini yükleyebilirsin."
          actionLabel="+ İlk Dersini Ekle"
          onAction={handleOpenNewCourseModal}
          secondaryLabel="Örnek Dönem Verisi Yükle"
          onSecondaryAction={handleLoadSample}
        />
      );
    }

    return (
      <>
        <div className="info-strip">
          Aktif ölçek: <strong>{activeScale.name}</strong> — {activeScale.note}
        </div>

        <section className="stats-grid">
          <StatCard
            label="Toplam Ders"
            value={summary.courseCount}
            subtitle={`${summary.totalCredits} toplam kredi`}
          />
          <StatCard
            label="Dönem Ortalaması"
            value={summary.termAverage !== null ? summary.termAverage : '—'}
            subtitle={
              summary.termGpa !== null
                ? `4’lük sistem: ${summary.termGpa}`
                : 'Henüz not girilmedi'
            }
            meta={
              summary.termLetter && (
                <StatusBadge tone={summary.termLetter.status} size="sm">
                  {summary.termLetter.letter}
                </StatusBadge>
              )
            }
          />
          <StatCard
            label="Bekleyen Etkinlik"
            value={upcomingCount}
            subtitle={`Toplam ${summary.totalAssessments} kayıt`}
          />
          <StatCard
            label="Hedef Altı Ders"
            value={summary.belowTargetCount}
            subtitle={`${summary.gradedCourseCount} notlu ders üzerinden`}
            tone={summary.belowTargetCount > 0 ? 'danger' : 'default'}
          />
        </section>

        <section className="panel-card">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">
                {activePage === 'assessments'
                  ? 'Takvim ve Etkinlikler — Sıradaki Aşama'
                  : 'Genel Bakış — Önizleme'}
              </h2>
              <p className="panel-subtitle">
                Ders yönetimi ve ders detay ekranları hazır. Aşama 6’da
                Dashboard özeti ve Takvim sayfasını tamamlayacağız.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => handleNavigate('courses')}
            >
              Derslerime Git →
            </button>
          </div>

          <ProgressBar
            label="Tamamlanan değerlendirmeler"
            value={summary.completedAssessments}
            max={summary.totalAssessments || 1}
            valueLabel={`${summary.completedAssessments} / ${summary.totalAssessments}`}
            tone="primary"
          />
        </section>
      </>
    );
  }

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        stats={{ courseCount: courses.length, upcomingCount }}
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        onLoadSample={handleLoadSample}
        onRequestClear={() => setIsClearDialogOpen(true)}
        hasData={hasData}
      />

      <div className="app-main">
        <TopBar
          title={currentMeta.title}
          subtitle={currentMeta.subtitle}
          gradingScaleId={settings.gradingScaleId}
          onScaleChange={handleScaleChange}
          averageMode={settings.averageMode}
          onAverageModeChange={handleAverageModeChange}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          actions={topBarActions}
        />

        <main className="page-content">{renderMainContent()}</main>
      </div>

      {isCourseModalOpen && (
        <CourseFormModal
          key={editingCourse ? editingCourse.id : 'new-course'}
          initialCourse={editingCourse}
          existingCourses={courses}
          onSave={handleSaveCourse}
          onClose={handleCloseCourseModal}
        />
      )}

      {isAssessmentModalOpen && courses.length > 0 && (
        <AssessmentFormModal
          key={
            editingAssessment
              ? editingAssessment.id
              : `new-asm-${assessmentDefaultCourseId || 'any'}`
          }
          initialAssessment={editingAssessment}
          courses={courses}
          existingAssessments={assessments}
          defaultCourseId={assessmentDefaultCourseId}
          lockCourse={lockAssessmentCourse}
          onSave={handleSaveAssessment}
          onClose={handleCloseAssessmentModal}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(courseToDelete)}
        title="Dersi silmek istediğine emin misin?"
        message={
          courseToDelete
            ? `${courseToDelete.code} — ${courseToDelete.name} dersi silinecek.`
            : ''
        }
        detail={
          linkedAssessmentCount > 0
            ? `Bu dersle birlikte bağlı ${linkedAssessmentCount} değerlendirme kaydı da kalıcı olarak silinecek.`
            : 'Bu derse bağlı değerlendirme kaydı bulunmuyor.'
        }
        confirmLabel="Dersi Sil"
        cancelLabel="Vazgeç"
        tone="danger"
        onConfirm={handleConfirmDeleteCourse}
        onCancel={() => setCourseToDelete(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(assessmentToDelete)}
        title="Değerlendirmeyi silmek istediğine emin misin?"
        message={
          assessmentToDelete
            ? `${assessmentToDelete.title} (%${assessmentToDelete.weight}) kaydı silinecek.`
            : ''
        }
        detail="Ders ortalaması ve hedef not hesabı bu işlemden sonra otomatik güncellenecek."
        confirmLabel="Kaydı Sil"
        cancelLabel="Vazgeç"
        tone="danger"
        onConfirm={handleConfirmDeleteAssessment}
        onCancel={() => setAssessmentToDelete(null)}
      />

      <ConfirmDialog
        isOpen={isClearDialogOpen}
        title="Tüm veriler silinecek"
        message="Kayıtlı tüm derslerin ve değerlendirme bileşenlerin tarayıcı hafızasından kalıcı olarak kaldırılacak."
        detail={`${courses.length} ders ve ${assessments.length} değerlendirme kaydı silinecek.`}
        confirmLabel="Evet, Sıfırla"
        cancelLabel="Vazgeç"
        tone="danger"
        onConfirm={handleConfirmClear}
        onCancel={() => setIsClearDialogOpen(false)}
      />
    </div>
  );
}