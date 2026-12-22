// Varsayılan not ölçeği
export const DEFAULT_GRADING_SCALE_ID = 'classic_9';

// Harf notu dönüşüm tabloları
export const GRADING_SCALES = [
  {
    id: 'classic_9',
    name: 'Klasik 9’lu (AA / BA / BB)',
    shortLabel: 'AA / BA / BB',
    note: 'Varsayılan eşiklerdir; üniversite yönetmeliğine göre değişebilir.',
    grades: [
      { letter: 'AA', minScore: 90, gpa: 4.0, status: 'success' },
      { letter: 'BA', minScore: 85, gpa: 3.5, status: 'success' },
      { letter: 'BB', minScore: 80, gpa: 3.0, status: 'success' },
      { letter: 'CB', minScore: 75, gpa: 2.5, status: 'info' },
      { letter: 'CC', minScore: 65, gpa: 2.0, status: 'info' },
      { letter: 'DC', minScore: 58, gpa: 1.5, status: 'warning' },
      { letter: 'DD', minScore: 50, gpa: 1.0, status: 'warning' },
      { letter: 'FD', minScore: 40, gpa: 0.5, status: 'danger' },
      { letter: 'FF', minScore: 0, gpa: 0.0, status: 'danger' },
    ],
  },
  {
    id: 'extended_11',
    name: 'Genişletilmiş 11’li (AA / AB / BA)',
    shortLabel: 'AA / AB / BA',
    note: 'Varsayılan eşiklerdir; üniversite yönetmeliğine göre değişebilir.',
    grades: [
      { letter: 'AA', minScore: 90, gpa: 4.0, status: 'success' },
      { letter: 'AB', minScore: 85, gpa: 3.7, status: 'success' },
      { letter: 'BA', minScore: 80, gpa: 3.3, status: 'success' },
      { letter: 'BB', minScore: 75, gpa: 3.0, status: 'success' },
      { letter: 'BC', minScore: 70, gpa: 2.7, status: 'info' },
      { letter: 'CB', minScore: 65, gpa: 2.3, status: 'info' },
      { letter: 'CC', minScore: 60, gpa: 2.0, status: 'info' },
      { letter: 'CD', minScore: 55, gpa: 1.7, status: 'warning' },
      { letter: 'DC', minScore: 50, gpa: 1.3, status: 'warning' },
      { letter: 'DD', minScore: 40, gpa: 1.0, status: 'warning' },
      { letter: 'FF', minScore: 0, gpa: 0.0, status: 'danger' },
    ],
  },
];

// Kimliğe göre ölçek bulma
export function getGradingScaleById(scaleId) {
  return (
    GRADING_SCALES.find((scale) => scale.id === scaleId) || GRADING_SCALES[0]
  );
}