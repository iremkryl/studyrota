import { useState } from 'react';
import { GRADING_SCALES } from './constants/gradingScales.js';
import { createSampleData } from './constants/sampleData.js';
import {
  calculateCourseMetrics,
  calculateTermSummary,
  hasValidScore,
} from './utils/gradeCalculations.js';
import { formatRelativeDays } from './utils/dateHelpers.js';

const sampleState = createSampleData();

export default function App() {
  // Geçici test seçimleri
  const [scaleId, setScaleId] = useState('classic_9');
  const [averageMode, setAverageMode] = useState('weighted');

  const summary = calculateTermSummary(
    sampleState.courses,
    sampleState.assessments,
    scaleId,
    averageMode
  );

  // 0 ve null ayrımı doğrulaması
  const zeroCheck = hasValidScore(0);
  const nullCheck = hasValidScore(null);

  return (
    <main className="stage-preview">
      <section className="stage-card">
        <header className="stage-header">
          <span className="stage-badge">Aşama 2 · Hesaplama Motoru Testi</span>
          <h1>StudyRota</h1>
          <p>
            0 geçerli not mu? {zeroCheck ? 'Evet' : 'Hayır'} · null geçerli not
            mu? {nullCheck ? 'Evet' : 'Hayır'}
          </p>
        </header>

        <div className="stage-body">
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
            <select
              value={scaleId}
              onChange={(event) => setScaleId(event.target.value)}
            >
              {GRADING_SCALES.map((scale) => (
                <option key={scale.id} value={scale.id}>
                  {scale.name}
                </option>
              ))}
            </select>

            <select
              value={averageMode}
              onChange={(event) => setAverageMode(event.target.value)}
            >
              <option value="weighted">Kredi Ağırlıklı</option>
              <option value="arithmetic">Aritmetik</option>
            </select>
          </div>

          <p className="stage-note tabular-nums">
            Dönem Ort: {summary.termAverage} / 100 · 4’lük: {summary.termGpa} ·
            Harf: {summary.termLetter?.letter} · Hedef Altı:{' '}
            {summary.belowTargetCount} ders
          </p>

          <div style={{ display: 'grid', gap: 10 }}>
            {sampleState.courses.map((course) => {
              const items = sampleState.assessments.filter(
                (item) => item.courseId === course.id
              );
              const metrics = calculateCourseMetrics(course, items, scaleId);
              const nextExam = items.find((item) => !hasValidScore(item.score));

              return (
                <div key={course.id} className="swatch">
                  <div className="swatch-name">
                    {course.code} — {course.name}
                  </div>
                  <div className="swatch-hex tabular-nums">
                    Ort: {metrics.weightedAverage} ({metrics.gradeInfo?.letter}) ·
                    Ağırlık: %{metrics.totalWeight} ({metrics.weightStatus}) ·
                    Hedef {course.targetScore} için gereken:{' '}
                    {metrics.targetAnalysis.requiredScore ?? '-'} · Sıradaki:{' '}
                    {nextExam ? formatRelativeDays(nextExam.dueDate) : 'Yok'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}