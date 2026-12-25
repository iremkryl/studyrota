import ProgressBar from '../common/ProgressBar.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import {
  getCourseColorHex,
  getPriorityMeta,
} from '../../constants/courseOptions.js';
import { roundTo } from '../../utils/gradeCalculations.js';

// Hedef not durum özeti
function getTargetSummaryText(targetAnalysis, targetScore) {
  switch (targetAnalysis.status) {
    case 'no_grades':
      return `Hedef ${targetScore} için henüz not girilmedi.`;
    case 'achieved_final':
      return `Tüm notlar girildi, hedefe ulaşıldı.`;
    case 'missed_final':
      return `Tüm notlar girildi, hedefe ulaşılamadı (${targetAnalysis.maxPossibleScore}).`;
    case 'already_reached':
      return `Kalan notlardan bağımsız hedefe ulaşıldı.`;
    case 'unreachable':
      return `Mevcut notlarla maks. ${targetAnalysis.maxPossibleScore} alınabiliyor.`;
    case 'reachable':
    default:
      return `Hedef ${targetScore} için kalan ağırlıkta ort. ${targetAnalysis.requiredScore} gerekiyor.`;
  }
}

// Ders özet kartı
export default function CourseCard({
  course,
  metrics,
  onOpenDetail,
  onEdit,
  onDelete,
}) {
  const accentHex = getCourseColorHex(course.colorToken);
  const priorityMeta = getPriorityMeta(course.priority);
  const targetText = getTargetSummaryText(
    metrics.targetAnalysis,
    course.targetScore
  );

  // Durum tonu seçimi
  let progressTone = 'primary';
  let targetBadge = { label: 'Not Yok', tone: 'info' };

  if (metrics.weightedAverage !== null) {
    if (metrics.isBelowTarget) {
      progressTone = 'danger';
      targetBadge = { label: 'Hedef Altında', tone: 'danger' };
    } else {
      progressTone = 'success';
      targetBadge = { label: 'Hedef Üstünde', tone: 'success' };
    }
  }

  // Ağırlık uyarısı kontrolü
  let weightNotice = null;
  if (metrics.totalCount === 0) {
    weightNotice = {
      tone: 'muted',
      text: 'Henüz değerlendirme bileşeni tanımlanmadı.',
    };
  } else if (metrics.weightStatus === 'over') {
    weightNotice = {
      tone: 'danger',
      text: `Toplam ağırlık %100’ü aştı (%${metrics.totalWeight}).`,
    };
  } else if (metrics.weightStatus === 'under') {
    const missing = roundTo(100 - metrics.totalWeight, 1);
    weightNotice = {
      tone: 'warning',
      text: `Tanımlı ağırlık %${metrics.totalWeight} (%${missing} eksik).`,
    };
  }

  return (
    <article
      className="course-card"
      style={{ '--course-accent': accentHex }}
    >
      <div className="course-card-accent" aria-hidden="true" />

      <div className="course-card-body">
        <div className="course-card-top">
          <span className="course-code tabular-nums">{course.code}</span>
          <div className="course-top-badges">
            <StatusBadge tone={priorityMeta.tone} size="sm">
              {priorityMeta.label} Öncelik
            </StatusBadge>
            <StatusBadge tone={targetBadge.tone} size="sm">
              {targetBadge.label}
            </StatusBadge>
          </div>
        </div>

        <h3 className="course-title">{course.name}</h3>
        <p className="course-instructor">
          {course.instructor || 'Öğretim elemanı belirtilmedi'}
        </p>

        <div className="course-meta-row">
          <span>{course.term}</span>
          <span className="meta-dot" aria-hidden="true">·</span>
          <span className="tabular-nums">{course.credit} Kredi</span>
          <span className="meta-dot" aria-hidden="true">·</span>
          <span className="tabular-nums">
            {metrics.completedCount}/{metrics.totalCount} bileşen
          </span>
        </div>

        <div className="course-score-box">
          <div>
            <span className="course-score-label">Mevcut Ortalama</span>
            <div className="course-score-value tabular-nums">
              {metrics.weightedAverage !== null ? metrics.weightedAverage : '—'}
              {metrics.gradeInfo && (
                <StatusBadge tone={metrics.gradeInfo.status} size="sm">
                  {metrics.gradeInfo.letter} ({metrics.gradeInfo.gpa.toFixed(2)})
                </StatusBadge>
              )}
            </div>
          </div>

          <div className="course-target-box">
            <span className="course-score-label">Hedef Not</span>
            <strong className="tabular-nums">{course.targetScore}</strong>
          </div>
        </div>

        <ProgressBar
          label="Notu girilen ağırlık"
          value={metrics.completedWeight}
          max={100}
          valueLabel={`%${metrics.completedWeight}`}
          tone={progressTone}
          size="sm"
        />

        <p className="course-target-note">{targetText}</p>

        {weightNotice && (
          <p className={`course-weight-note course-weight-${weightNotice.tone}`}>
            {weightNotice.text}
          </p>
        )}
      </div>

      <footer className="course-card-footer">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => onOpenDetail(course.id)}
        >
          Detaylar
        </button>

        <div className="course-footer-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onEdit(course)}
          >
            Düzenle
          </button>
          <button
            type="button"
            className="btn btn-ghost-danger btn-sm"
            onClick={() => onDelete(course)}
          >
            Sil
          </button>
        </div>
      </footer>
    </article>
  );
}