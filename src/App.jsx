import { useEffect, useState } from 'react';
import Sidebar from './components/layout/Sidebar.jsx';
import TopBar from './components/layout/TopBar.jsx';
import StatCard from './components/common/StatCard.jsx';
import ProgressBar from './components/common/ProgressBar.jsx';
import StatusBadge from './components/common/StatusBadge.jsx';
import ConfirmDialog from './components/common/ConfirmDialog.jsx';
import EmptyState from './components/common/EmptyState.jsx';
import { getGradingScaleById } from './constants/gradingScales.js';
import { createSampleData } from './constants/sampleData.js';
import {
  calculateTermSummary,
  hasValidScore,
} from './utils/gradeCalculations.js';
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
  assessments: {
    title: 'Takvim ve Etkinlikler',
    subtitle: 'Vize, final, ödev, quiz ve proje tarihlerini tek ekranda takip et.',
  },
};

export default function App() {
  // Kalıcı uygulama verisi (ilk açılışta tek sefer okunur)
  const [appData, setAppData] = useState(() => loadAppData());
  const [activePage, setActivePage] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);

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
  const currentMeta = PAGE_META[activePage] || PAGE_META.dashboard;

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

  // Örnek veri yükleme
  function handleLoadSample() {
    setAppData(createSampleData());
    setActivePage('dashboard');
  }

  // Tüm verileri sıfırlama
  function handleConfirmClear() {
    clearAppData();
    setAppData(createEmptyState());
    setIsClearDialogOpen(false);
    setActivePage('dashboard');
  }

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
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
        />

        <main className="page-content">
          {!hasData ? (
            <EmptyState
              title="Henüz kayıtlı dersin yok"
              description="Bir sonraki aşamada kendi derslerini ekleyebileceksin. Şimdilik arayüz kabuğunu ve hesaplama özetini görmek için örnek dönem verisini yükleyebilirsin."
              actionLabel="Örnek Dönem Verisi Yükle"
              onAction={handleLoadSample}
            />
          ) : (
            <>
              <div className="info-strip">
                Aktif ölçek: <strong>{activeScale.name}</strong> —{' '}
                {activeScale.note}
              </div>

              <section className="stats-grid">
                <StatCard
                  label="Toplam Ders"
                  value={summary.courseCount}
                  subtitle={`${summary.totalCredits} toplam kredi`}
                  tone="primary"
                />
                <StatCard
                  label="Dönem Ortalaması"
                  value={summary.termAverage !== null ? summary.termAverage : '—'}
                  subtitle={
                    summary.termGpa !== null
                      ? `4’lük sistem: ${summary.termGpa}`
                      : 'Henüz not girilmedi'
                  }
                  tone="success"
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
                  tone="warning"
                />
                <StatCard
                  label="Hedef Altı Ders"
                  value={summary.belowTargetCount}
                  subtitle={`${summary.gradedCourseCount} notlu ders üzerinden`}
                  tone={summary.belowTargetCount > 0 ? 'danger' : 'success'}
                />
              </section>

              <section className="panel-card">
                <div className="panel-header">
                  <div>
                    <h2 className="panel-title">{currentMeta.title} — Aşama 3 Önizleme</h2>
                    <p className="panel-subtitle">
                      Sayfa geçişleri, ortak bileşenler ve LocalStorage kaydı hazır. Aşama 4’te Ders Yönetimi (CRUD, arama ve filtreleme) ekranını kuracağız.
                    </p>
                  </div>
                  <StatusBadge tone="primary">Aşama 3 Hazır</StatusBadge>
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
          )}
        </main>
      </div>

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