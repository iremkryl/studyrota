import { useState } from 'react';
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
      return { label: '--', tone: 'info' };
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
  onQuickScoreSave,
  onOpenCourse,
}) {
  const [isQuickEditing, setIsQuickEditing] = useState(false);
  const [quickScore, setQuickScore] = useState('');
  const [quickError, setQuickError] = useState('');

  const typeMeta = getAssessmentTypeMeta(assessment.type);
  const scored = hasValidScore(assessment.score);
  const gradeInfo = scored
    ? convertScoreToGrade(assessment.score, gradingScaleId)
    : null;
  const dueStatus = getDueDateStatus(assessment.dueDate, scored);
  const dateBadge = getDateBadgeMeta(dueStatus, assessment.dueDate);

  // Hızlı not girişi başlatma
  function handleStartQuickEdit() {
    setQuickScore('');
    setQuickError('');
    setIsQuickEditing(true);
  }

  function handleCancelQuickEdit() {
    setIsQuickEditing(false);
    setQuickScore('');
    setQuickError('');
  }

  function handleQuickSubmit(event) {
    event.preventDefault();
    const trimmed = quickScore.trim();
    const parsed = Number(trimmed);

    if (
      trimmed === '' ||
      Number.isNaN(parsed) ||
      parsed < 0 ||
      parsed > 100
    ) {
      setQuickError('0–100 girin');
      return;
    }

    onQuickScoreSave(assessment.id, parsed);
    setIsQuickEditing(false);
    setQuickScore('');
    setQuickError('');
  }

  function handleQuickKeyDown(event) {
    if (event.key === 'Escape') {
      handleCancelQuickEdit();
    }
  }

  return (
    <div
      className={`assessment-row ${showCourse ? 'assessment-row-with-course' : ''}`}
    >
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
          {onOpenCourse ? (
            <button
              type="button"
              className="course-inline-tag course-inline-btn"
              onClick={() => onOpenCourse(course.id)}
              title={`${course.code} detayına git`}
            >
              <span
                className="color-dot"
                style={{ backgroundColor: getCourseColorHex(course.colorToken) }}
                aria-hidden="true"
              />
              {course.code}
            </button>
          ) : (
            <span className="course-inline-tag">
              <span
                className="color-dot"
                style={{ backgroundColor: getCourseColorHex(course.colorToken) }}
                aria-hidden="true"
              />
              {course.code}
            </span>
          )}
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
        ) : isQuickEditing ? (
          <form
            className="quick-score-form"
            onSubmit={handleQuickSubmit}
            noValidate
          >
            <input
              type="number"
              min="0"
              max="100"
              step="0.5"
              className="quick-score-input tabular-nums"
              value={quickScore}
              onChange={(event) => {
                setQuickScore(event.target.value);
                if (quickError) setQuickError('');
              }}
              onKeyDown={handleQuickKeyDown}
              placeholder="Not"
              aria-label="Hızlı not girişi"
              autoFocus
            />
            <div className="quick-score-actions">
              <button type="submit" className="btn-text quick-save-btn">
                Kaydet
              </button>
              <button
                type="button"
                className="btn-text quick-cancel-btn"
                onClick={handleCancelQuickEdit}
              >
                İptal
              </button>
            </div>
            {quickError && (
              <span className="quick-score-error">{quickError}</span>
            )}
          </form>
        ) : (
          <div className="quick-score-idle">
            {onQuickScoreSave ? (
              <button
                type="button"
                className="btn-text quick-score-trigger"
                onClick={handleStartQuickEdit}
              >
                Not gir
              </button>
            ) : (
              <span className="text-muted">—</span>
            )}
          </div>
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