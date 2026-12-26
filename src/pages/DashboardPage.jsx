import StatCard from '../components/common/StatCard.jsx';
import ProgressBar from '../components/common/ProgressBar.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { getAssessmentTypeMeta } from '../constants/assessmentTypes.js';
import { getCourseColorHex } from '../constants/courseOptions.js';
import {
  formatDateTr,
  formatRelativeDays,
  getDaysUntil,
  getDueDateStatus,
} from '../utils/dateHelpers.js';
import {
  calculateCourseMetrics,
  calculateTermSummary,
  hasValidScore,
} from '../utils/gradeCalculations.js';

// Ana dönem özet paneli
export default function DashboardPage({
  courses,
  assessments,
  gradingScaleId,
  averageMode,
  onAddCourse,
  onAddAssessment,
  onOpenCourseDetail,
  onNavigate,
  onLoadSample,
}) {
  if (courses.length === 0) {
    return (
      <EmptyState
        title="Henüz ders yok"
        description="Ders ekleyerek ortalamanı ve sınav tarihlerini takip et."
        actionLabel="+ İlk Dersi Ekle"
        onAction={onAddCourse}
        secondaryLabel="Örnek Veri"
        onSecondaryAction={onLoadSample}
      />
    );
  }

  const summary = calculateTermSummary(
    courses,
    assessments,
    gradingScaleId,
    averageMode
  );

  const courseMap = new Map(courses.map((course) => [course.id, course]));
  const pendingAssessments = assessments.filter(
    (item) => courseMap.has(item.courseId) && !hasValidScore(item.score)
  );

  const overdueItems = pendingAssessments
    .filter((item) => getDueDateStatus(item.dueDate, false) === 'overdue')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const upcomingDated = pendingAssessments
    .filter((item) => {
      const days = getDaysUntil(item.dueDate);
      return days !== null && days >= 0;
    })
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const nextEvent = upcomingDated[0] || null;
  const nextEventCourse = nextEvent ? courseMap.get(nextEvent.courseId) : null;
  const nextEventDays = nextEvent ? getDaysUntil(nextEvent.dueDate) : null;

  const spotlightList = [...overdueItems, ...upcomingDated].slice(0, 5);

  const courseProgressList = courses.map((course) => {
    const items = assessments.filter((item) => item.courseId === course.id);
    const metrics = calculateCourseMetrics(course, items, gradingScaleId);
    return { course, metrics };
  });

  const completionRatio =
    summary.totalAssessments > 0
      ? Math.round((summary.completedAssessments / summary.totalAssessments) * 100)
      : 0;

  return (
    <div className="dashboard-page">
      {overdueItems.length > 0 && (
        <div className="dashboard-alert-box">
          <span>
            <strong>{overdueItems.length}</strong> gecikmiş not
          </span>
          <button
            type="button"
            className="btn-text"
            onClick={() => onNavigate('assessments')}
          >
            Gör →
          </button>
        </div>
      )}

      <section className="stats-grid" aria-label="Dönem özeti">
        <StatCard
          label="Ders"
          value={summary.courseCount}
          subtitle={`${summary.totalCredits} kredi`}
        />

        <StatCard
          label="Ortalama"
          value={summary.termAverage !== null ? summary.termAverage : '—'}
          subtitle={
            summary.termGpa !== null
              ? `4’lük: ${summary.termGpa.toFixed(2)}`
              : undefined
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
          label="Yaklaşan"
          value={upcomingDated.length}
          subtitle={
            overdueItems.length > 0
              ? `${overdueItems.length} gecikmiş`
              : undefined
          }
        />

        <StatCard
          label="Hedef Altı"
          value={summary.belowTargetCount}
          tone={summary.belowTargetCount > 0 ? 'danger' : 'default'}
        />

        <StatCard
          label="Tamamlanan"
          value={`${summary.completedAssessments}/${summary.totalAssessments}`}
          subtitle={`%${completionRatio}`}
        />
      </section>

      <div className="dashboard-two-col">
        <section className="panel-card next-event-card">
          <div className="panel-header">
            <h2 className="panel-title">Sıradaki</h2>
            {nextEvent && (
              <StatusBadge
                tone={nextEventDays <= 7 ? 'warning' : 'primary'}
                size="sm"
              >
                {formatRelativeDays(nextEvent.dueDate)}
              </StatusBadge>
            )}
          </div>

          {nextEvent && nextEventCourse ? (
            <div className="next-event-body">
              <div className="next-event-top">
                <span className="course-inline-tag">
                  <span
                    className="color-dot"
                    style={{
                      backgroundColor: getCourseColorHex(
                        nextEventCourse.colorToken
                      ),
                    }}
                    aria-hidden="true"
                  />
                  {nextEventCourse.code}
                </span>
                <StatusBadge
                  tone={getAssessmentTypeMeta(nextEvent.type).tone}
                  size="sm"
                >
                  {getAssessmentTypeMeta(nextEvent.type).label}
                </StatusBadge>
              </div>

              <h3 className="next-event-title">{nextEvent.title}</h3>
              <p className="next-event-meta">
                <span>{nextEventCourse.name}</span>
                <span className="meta-dot">·</span>
                <span>{formatDateTr(nextEvent.dueDate)}</span>
                <span className="meta-dot">·</span>
                <span className="tabular-nums">%{nextEvent.weight}</span>
              </p>

              <div className="next-event-footer">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onOpenCourseDetail(nextEventCourse.id)}
                >
                  Derse Git
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onNavigate('assessments')}
                >
                  Tümü
                </button>
              </div>
            </div>
          ) : (
            <div className="next-event-empty">
              <p className="text-muted">Yaklaşan kayıt yok.</p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onAddAssessment}
              >
                + Etkinlik
              </button>
            </div>
          )}
        </section>

        <section className="panel-card">
          <div className="panel-header">
            <h2 className="panel-title">Yaklaşanlar</h2>
            <button
              type="button"
              className="btn-text"
              onClick={() => onNavigate('assessments')}
            >
              Tümü →
            </button>
          </div>

          {spotlightList.length === 0 ? (
            <p className="text-muted">Bekleyen etkinlik yok.</p>
          ) : (
            <div className="upcoming-mini-list">
              {spotlightList.map((item) => {
                const course = courseMap.get(item.courseId);
                const status = getDueDateStatus(item.dueDate, false);
                const badgeTone =
                  status === 'overdue'
                    ? 'danger'
                    : status === 'today' || status === 'soon'
                    ? 'warning'
                    : 'info';

                return (
                  <button
                    key={item.id}
                    type="button"
                    className="upcoming-mini-item"
                    onClick={() => onOpenCourseDetail(item.courseId)}
                  >
                    <div className="upcoming-mini-main">
                      <span className="upcoming-mini-title">{item.title}</span>
                      <span className="upcoming-mini-sub">
                        {course?.code} · {formatDateTr(item.dueDate)}
                      </span>
                    </div>
                    <div className="upcoming-mini-right">
                      <span className="tabular-nums text-muted">
                        %{item.weight}
                      </span>
                      <StatusBadge tone={badgeTone} size="sm">
                        {formatRelativeDays(item.dueDate)}
                      </StatusBadge>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section className="panel-card">
        <div className="panel-header">
          <h2 className="panel-title">Dersler</h2>
          <div className="dashboard-quick-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onAddAssessment}
            >
              + Etkinlik
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate('courses')}
            >
              Tümü →
            </button>
          </div>
        </div>

        <div className="course-progress-list">
          {courseProgressList.map(({ course, metrics }) => {
            const barTone =
              metrics.weightedAverage === null
                ? 'info'
                : metrics.isBelowTarget
                ? 'danger'
                : 'success';

            return (
              <div key={course.id} className="course-progress-item">
                <div className="course-progress-head">
                  <button
                    type="button"
                    className="course-progress-left"
                    onClick={() => onOpenCourseDetail(course.id)}
                  >
                    <span
                      className="color-dot"
                      style={{
                        backgroundColor: getCourseColorHex(course.colorToken),
                      }}
                      aria-hidden="true"
                    />
                    <span className="course-code-text tabular-nums">
                      {course.code}
                    </span>
                    <span className="course-progress-name">{course.name}</span>
                  </button>

                  <div className="course-progress-right">
                    <span className="course-progress-score tabular-nums">
                      {metrics.weightedAverage !== null
                        ? `${metrics.weightedAverage} / ${course.targetScore}`
                        : `— / ${course.targetScore}`}
                    </span>
                    {metrics.gradeInfo && (
                      <StatusBadge tone={metrics.gradeInfo.status} size="sm">
                        {metrics.gradeInfo.letter}
                      </StatusBadge>
                    )}
                  </div>
                </div>

                <ProgressBar
                  value={metrics.completedWeight}
                  max={100}
                  tone={barTone}
                  size="sm"
                />

                <div className="course-progress-foot tabular-nums">
                  <span>
                    %{metrics.completedWeight} ({metrics.completedCount}/
                    {metrics.totalCount})
                  </span>
                  <span>
                    {metrics.targetAnalysis.status === 'already_reached' ||
                    metrics.targetAnalysis.status === 'achieved_final'
                      ? 'Hedefte'
                      : metrics.targetAnalysis.status === 'unreachable'
                      ? `Maks: ${metrics.targetAnalysis.maxPossibleScore}`
                      : metrics.targetAnalysis.status === 'missed_final'
                      ? 'Hedef altı'
                      : metrics.targetAnalysis.status === 'no_grades'
                      ? `Hedef: ${course.targetScore}`
                      : `Hedef için: ${metrics.targetAnalysis.requiredScore}`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}