import StatusBadge from '../common/StatusBadge.jsx';
import { getAssessmentTypeMeta } from '../../constants/assessmentTypes.js';
import { getCourseColorHex } from '../../constants/courseOptions.js';
import {
  formatDateTr,
  formatRelativeDays,
  getDueDateStatus,
} from '../../utils/dateHelpers.js';
import {
  convertScoreToGrade,
  hasValidScore,
} from '../../utils/gradeCalculations.js';

// Tarih durumu rozeti metni
function getDateBadgeMeta(status, dueDate) {
  switch (status) {
    case 'completed':
      return { label: 'Tamamlandı', tone: 'success' };
    case 'overdue':
      return { label: formatRelativeDays(dueDate), tone: 'danger' };
    case 'today':
    case 'soon':
      return { label: formatRelativeDays(dueDate), tone: 'warning' };
    case 'upcoming':
      return { label: formatRelativeDays(dueDate), tone: 'info' };
    case 'unscheduled':
    default:
      return { label: 'Tarih Yok', tone: 'info' };
  }
}

// Değerlendirme satır bileşeni
export default function AssessmentRow({
  assessment,
  course = null,
  showCourse = false,
  gradingScaleId,
  onEdit,
  onDelete,
}) {
  const typeMeta = getAssessmentTypeMeta(assessment.type);
  const scored = hasValidScore(assessment.score);
  const gradeInfo = scored
    ? convertScoreToGrade(assessment.score, gradingScaleId)
    : null;
  const dueStatus = getDueDateStatus(assessment.dueDate, scored);
  const dateBadge = getDateBadgeMeta(dueStatus, assessment.dueDate);

  return (
    <div className={`assessment-row ${showCourse ? 'assessment-row-with-course' : ''}`}>
      <div className="assessment-main">
        <div className="assessment-title-line">
          <span className="assessment-title">{assessment.title}</span>
          <StatusBadge tone={typeMeta.tone} size="sm">
            {typeMeta.label}
          </StatusBadge>
        </div>
        {assessment.notes && (
          <p className="assessment-notes">{assessment.notes}</p>
        )}
      </div>

      {showCourse && course && (
        <div className="assessment-cell">
          <span className="cell-label">Ders</span>
          <span className="course-inline-tag">
            <span
              className="color-dot"
              style={{ backgroundColor: getCourseColorHex(course.colorToken) }}
              aria-hidden="true"
            />
            {course.code}
          </span>
        </div>
      )}

      <div className="assessment-cell">
        <span className="cell-label">Ağırlık</span>
        <span className="tabular-nums font-medium">%{assessment.weight}</span>
      </div>

      <div className="assessment-cell">
        <span className="cell-label">Tarih</span>
        <div className="assessment-date-group">
          <span className="assessment-date-text">
            {formatDateTr(assessment.dueDate)}
          </span>
          <StatusBadge tone={dateBadge.tone} size="sm">
            {dateBadge.label}
          </StatusBadge>
        </div>
      </div>

      <div className="assessment-cell">
        <span className="cell-label">Not</span>
        {scored ? (
          <div className="assessment-score-group">
            <strong className="tabular-nums">{assessment.score}</strong>
            {gradeInfo && (
              <StatusBadge tone={gradeInfo.status} size="sm">
                {gradeInfo.letter}
              </StatusBadge>
            )}
          </div>
        ) : (
          <span className="text-muted">Bekleniyor</span>
        )}
      </div>

      <div className="assessment-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onEdit(assessment)}
        >
          Düzenle
        </button>
        <button
          type="button"
          className="btn btn-ghost-danger btn-sm"
          onClick={() => onDelete(assessment)}
        >
          Sil
        </button>
      </div>
    </div>
  );
}