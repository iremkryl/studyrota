import { useEffect, useState } from 'react';
import Sidebar from './components/layout/Sidebar.jsx';
import TopBar from './components/layout/TopBar.jsx';
import ConfirmDialog from './components/common/ConfirmDialog.jsx';
import CourseFormModal from './components/courses/CourseFormModal.jsx';
import AssessmentFormModal from './components/assessments/AssessmentFormModal.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import CoursesPage from './pages/CoursesPage.jsx';
import CourseDetailPage from './pages/CourseDetailPage.jsx';
import AssessmentsPage from './pages/AssessmentsPage.jsx';
import { createSampleData } from './constants/sampleData.js';
import { hasValidScore } from './utils/gradeCalculations.js';
import { generateId } from './utils/idGenerator.js';
import {
  clearAppData,
  createEmptyState,
  loadAppData,
  saveAppData,
} from './utils/storage.js';

// Sayfa başlık eşleşmeleri
const PAGE_META = {
  dashboard: { title: 'Genel Bakış', subtitle: '' },
  courses: { title: 'Derslerim', subtitle: '' },
  courseDetail: { title: 'Ders Detayı', subtitle: '' },
  assessments: { title: 'Takvim', subtitle: '' },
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
    if (courses.length === 0) {
      handleOpenNewCourseModal();
      return;
    }
    setEditingAssessment(null);
    setAssessmentDefaultCourseId(courseId || courses[0].id);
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

  // Hızlı not kaydetme
  function handleQuickScoreSave(assessmentId, score) {
    const now = new Date().toISOString();
    setAppData((prev) => ({
      ...prev,
      assessments: prev.assessments.map((item) =>
        item.id === assessmentId
          ? { ...item, score, updatedAt: now }
          : item
      ),
    }));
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
  } else if (activePage === 'assessments' && courses.length > 0) {
    topBarActions = (
      <button
        type="button"
        className="btn btn-primary btn-sm"
        onClick={() => handleOpenNewAssessmentModal(null, false)}
      >
        + Etkinlik Ekle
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
          onQuickScoreSave={handleQuickScoreSave}
        />
      );
    }

    if (activePage === 'assessments') {
      return (
        <AssessmentsPage
          courses={courses}
          assessments={assessments}
          gradingScaleId={settings.gradingScaleId}
          onAddCourse={handleOpenNewCourseModal}
          onAddAssessment={() => handleOpenNewAssessmentModal(null, false)}
          onEditAssessment={(assessment) =>
            handleOpenEditAssessmentModal(assessment, false)
          }
          onDeleteAssessment={setAssessmentToDelete}
          onQuickScoreSave={handleQuickScoreSave}
          onOpenCourseDetail={handleOpenCourseDetail}
          onLoadSample={handleLoadSample}
        />
      );
    }

    return (
      <DashboardPage
        courses={courses}
        assessments={assessments}
        gradingScaleId={settings.gradingScaleId}
        averageMode={settings.averageMode}
        onAddCourse={handleOpenNewCourseModal}
        onAddAssessment={() => handleOpenNewAssessmentModal(null, false)}
        onOpenCourseDetail={handleOpenCourseDetail}
        onNavigate={handleNavigate}
        onLoadSample={handleLoadSample}
      />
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