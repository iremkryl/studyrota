import { useState } from 'react';
import StatCard from '../components/common/StatCard.jsx';
import ProgressBar from '../components/common/ProgressBar.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import AssessmentRow from '../components/assessments/AssessmentRow.jsx';
import { getGradingScaleById } from '../constants/gradingScales.js';
import {
  getCourseColorHex,
  getPriorityMeta,
} from '../constants/courseOptions.js';
import {
  calculateCourseMetrics,
  hasValidScore,
  roundTo,
} from '../utils/gradeCalculations.js';

// Hedef not durum açıklaması
function getTargetExplanation(metrics, targetScore) {
  const { targetAnalysis, remainingWeight, earnedPoints } = metrics;

  switch (targetAnalysis.status) {
    case 'no_grades':
      return `Henüz not girilmedi. ${targetScore} hedefi için tüm bileşenlerden ortalama ${targetScore} almalısın.`;
    case 'achieved_final':
      return `Tüm değerlendirmeler tamamlandı. ${earnedPoints} puan ile hedefe (${targetScore}) ulaşıldı.`;
    case 'missed_final':
      return `Tüm değerlendirmeler tamamlandı. ${earnedPoints} puan ile hedef (${targetScore}) altında kalındı.`;
    case 'already_reached':
      return `Mevcut puanın (${earnedPoints}) hedefini şimdiden geçti; kalan %${remainingWeight} ağırlıktan 0 alsan bile hedef korunuyor.`;
    case 'unreachable':
      return `Kalan bileşenlerden 100 alsan bile maksimum ${targetAnalysis.maxPossibleScore} puan alınabiliyor.`;
    case 'reachable':
    default:
      return `Kalan %${remainingWeight} ağırlıktan ortalama en az ${targetAnalysis.requiredScore} almalısın.`;
  }
}

// Ders detay ve değerlendirme yönetim sayfası
export default function CourseDetailPage({
  course,
  assessments,
  gradingScaleId,
  onBack,
  onEditCourse,
  onDeleteCourse,
  onAddAssessment,
  onEditAssessment,
  onDeleteAssessment,
}) {
  const [simTarget, setSimTarget] = useState(String(course.targetScore));

  const metrics = calculateCourseMetrics(course, assessments, gradingScaleId);
  const activeScale = getGradingScaleById(gradingScaleId);
  const priorityMeta = getPriorityMeta(course.priority);
  const accentHex = getCourseColorHex(course.colorToken);

  // Bekleyenler üstte (yakın tarihli önce), tamamlananlar altta
  const sortedAssessments = [...assessments].sort((a, b) => {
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

  // Hızlı hedef simülasyonu
  const trimmedSim = simTarget.trim();
  const parsedSim = trimmedSim === '' ? NaN : Number(trimmedSim);
  const isSimValid =
    !Number.isNaN(parsedSim) && parsedSim >= 0 && parsedSim <= 100;

  let simResultText = '0 ile 100 arasında bir puan girin.';
  if (isSimValid) {
    if (metrics.completedWeight === 0) {
      simResultText = `Not girilmediği için gereken ortalama: ${parsedSim}.`;
    } else if (metrics.completedWeight >= 100) {
      simResultText =
        metrics.earnedPoints >= parsedSim
          ? `Tüm notlar girildi (${metrics.earnedPoints}); ${parsedSim} hedefine ulaşıldı.`
          : `Tüm notlar girildi (${metrics.earnedPoints}); ${parsedSim} hedefinin altında kalındı.`;
    } else {
      const remainingFraction = (100 - metrics.completedWeight) / 100;
      const needed = roundTo(
        (parsedSim - metrics.earnedPoints) / remainingFraction,
        1
      );
      const maxPossible = roundTo(
        metrics.earnedPoints + remainingFraction * 100,
        1
      );

      if (needed <= 0) {
        simResultText = `${parsedSim} hedefine şimdiden ulaşıldı (kalan gereksinim: 0).`;
      } else if (needed > 100) {
        simResultText = `Bu hedefe ulaşılamıyor (maks. alınabilecek: ${maxPossible}).`;
      } else {
        simResultText = `Kalan %${metrics.remainingWeight} ağırlıktan gereken ortalama: ${needed}.`;
      }
    }
  }

  // Ağırlık durumu metni
  let weightTone = 'success';
  let weightMessage = 'Toplam tanımlı ağırlık %100. Hesaplamalar eksiksiz.';
  if (metrics.weightStatus === 'under') {
    weightTone = 'warning';
    weightMessage = `Tanımlı toplam ağırlık %${metrics.totalWeight}. %${roundTo(
      100 - metrics.totalWeight,
      1
    )} eksik bileşen var.`;
  } else if (metrics.weightStatus === 'over') {
    weightTone = 'danger';
    weightMessage = `Tanımlı toplam ağırlık %${metrics.totalWeight} (%100’ü aşıyor). Bileşen ağırlıklarını gözden geçir.`;
  }

  return (
    <div className="detail-page">
      <div className="detail-toolbar">
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBack}>
          ← Derslere Dön
        </button>

        <div className="detail-toolbar-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onEditCourse(course)}
          >
            Dersi Düzenle
          </button>
          <button
            type="button"
            className="btn btn-ghost-danger btn-sm"
            onClick={() => onDeleteCourse(course)}
          >
            Dersi Sil
          </button>
        </div>
      </div>

      <section className="panel-card detail-header-card">
        <div className="detail-header-info">
          <div className="detail-code-row">
            <span className="course-inline-tag">
              <span
                className="color-dot"
                style={{ backgroundColor: accentHex }}
                aria-hidden="true"
              />
              <span className="tabular-nums">{course.code}</span>
            </span>
            <StatusBadge tone={priorityMeta.tone} size="sm">
              {priorityMeta.label} Öncelik
            </StatusBadge>
            <StatusBadge
              tone={
                metrics.weightedAverage === null
                  ? 'info'
                  : metrics.isBelowTarget
                  ? 'danger'
                  : 'success'
              }
              size="sm"
            >
              {metrics.weightedAverage === null
                ? 'Not Yok'
                : metrics.isBelowTarget
                ? 'Hedef Altında'
                : 'Hedef Üstünde'}
            </StatusBadge>
          </div>

          <h2 className="detail-course-title">{course.name}</h2>
          <p className="detail-course-meta">
            <span>{course.instructor || 'Öğretim elemanı belirtilmedi'}</span>
            <span className="meta-dot">·</span>
            <span>{course.term}</span>
            <span className="meta-dot">·</span>
            <span className="tabular-nums">{course.credit} Kredi</span>
            <span className="meta-dot">·</span>
            <span className="tabular-nums">Hedef: {course.targetScore}</span>
          </p>
        </div>

        <div className="detail-progress-box">
          <ProgressBar
            label="Tanımlı ağırlık"
            value={Math.min(metrics.totalWeight, 100)}
            max={100}
            valueLabel={`%${metrics.totalWeight}`}
            tone={weightTone}
            size="sm"
          />
          <ProgressBar
            label="Notu girilen ağırlık"
            value={Math.min(metrics.completedWeight, 100)}
            max={100}
            valueLabel={`%${metrics.completedWeight}`}
            tone="primary"
            size="sm"
          />
        </div>
      </section>

      <div className={`detail-weight-notice notice-${weightTone}`}>
        {weightMessage}
      </div>

      <section className="stats-grid">
        <StatCard
          label="Ağırlıklı Ortalama"
          value={metrics.weightedAverage !== null ? metrics.weightedAverage : '—'}
          subtitle={
            metrics.gradeInfo
              ? `4’lük sistem: ${metrics.gradeInfo.gpa.toFixed(2)}`
              : 'Henüz not girilmedi'
          }
          meta={
            metrics.gradeInfo && (
              <StatusBadge tone={metrics.gradeInfo.status} size="sm">
                {metrics.gradeInfo.letter}
              </StatusBadge>
            )
          }
        />

        <StatCard
          label="Aritmetik Ortalama"
          value={
            metrics.arithmeticAverage !== null ? metrics.arithmeticAverage : '—'
          }
          subtitle={`${metrics.completedCount} notlu bileşen ortalaması`}
        />

        <StatCard
          label="Biriken Katkı Puanı"
          value={metrics.earnedPoints}
          subtitle={`%${metrics.completedWeight} ağırlık üzerinden`}
        />

        <StatCard
          label={`Hedef (${course.targetScore})`}
          value={
            metrics.targetAnalysis.status === 'unreachable'
              ? 'Ulaşılamaz'
              : metrics.targetAnalysis.requiredScore !== null
              ? metrics.targetAnalysis.requiredScore
              : '—'
          }
          subtitle={
            metrics.targetAnalysis.status === 'already_reached' ||
            metrics.targetAnalysis.status === 'achieved_final'
              ? 'Hedefe ulaşıldı'
              : metrics.targetAnalysis.status === 'unreachable'
              ? `Maks. ${metrics.targetAnalysis.maxPossibleScore}`
              : metrics.targetAnalysis.status === 'missed_final'
              ? 'Dönem tamamlandı'
              : `Kalan %${metrics.remainingWeight} için gereken`
          }
          tone={
            metrics.targetAnalysis.status === 'unreachable' ||
            metrics.targetAnalysis.status === 'missed_final'
              ? 'danger'
              : 'default'
          }
        />
      </section>

      <section className="panel-card target-panel">
        <div className="target-panel-main">
          <h3 className="panel-title">Hedef Not Hesaplayıcı</h3>
          <p className="panel-subtitle">
            {getTargetExplanation(metrics, course.targetScore)}
          </p>
        </div>

        <div className="target-simulator">
          <label className="sim-field">
            <span>Farklı hedef dene (0–100)</span>
            <input
              type="number"
              min="0"
              max="100"
              step="1"
              value={simTarget}
              onChange={(event) => setSimTarget(event.target.value)}
            />
          </label>
          <p className="sim-result tabular-nums">{simResultText}</p>
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-header">
          <div>
            <h3 className="panel-title">Değerlendirme Bileşenleri</h3>
            <p className="panel-subtitle tabular-nums">
              {metrics.completedCount} / {metrics.totalCount} tamamlandı
            </p>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onAddAssessment(course.id)}
          >
            + Bileşen Ekle
          </button>
        </div>

        {sortedAssessments.length === 0 ? (
          <EmptyState
            title="Bu derse henüz bileşen eklenmedi"
            description="Vize, final, quiz, ödev veya proje ekleyerek ağırlıklı ortalamanı ve hedef puanını takip etmeye başlayabilirsin."
            actionLabel="+ İlk Bileşeni Ekle"
            onAction={() => onAddAssessment(course.id)}
          />
        ) : (
          <div className="assessment-list">
            <div className="assessment-list-head" aria-hidden="true">
              <span>Değerlendirme</span>
              <span>Ağırlık</span>
              <span>Tarih</span>
              <span>Not</span>
              <span className="text-right">İşlem</span>
            </div>

            {sortedAssessments.map((item) => (
              <AssessmentRow
                key={item.id}
                assessment={item}
                gradingScaleId={gradingScaleId}
                onEdit={onEditAssessment}
                onDelete={onDeleteAssessment}
              />
            ))}
          </div>
        )}
      </section>

      <details className="panel-card scale-details">
        <summary className="scale-summary">
          Aktif Harf Ölçeği Referansı: {activeScale.name}
        </summary>
        <p className="panel-subtitle">{activeScale.note}</p>
        <div className="scale-table-grid">
          {activeScale.grades.map((item) => (
            <div key={item.letter} className="scale-cell">
              <StatusBadge tone={item.status} size="sm">
                {item.letter}
              </StatusBadge>
              <span className="tabular-nums">{item.minScore}+</span>
              <span className="tabular-nums text-muted">
                {item.gpa.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}