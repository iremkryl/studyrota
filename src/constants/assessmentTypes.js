// Değerlendirme türleri
export const ASSESSMENT_TYPES = [
  { value: 'midterm', label: 'Vize', tone: 'primary' },
  { value: 'final', label: 'Final', tone: 'danger' },
  { value: 'quiz', label: 'Quiz', tone: 'info' },
  { value: 'homework', label: 'Ödev', tone: 'warning' },
  { value: 'project', label: 'Proje', tone: 'success' },
  { value: 'other', label: 'Diğer', tone: 'info' },
];

export function getAssessmentTypeMeta(typeValue) {
  return (
    ASSESSMENT_TYPES.find((item) => item.value === typeValue) ||
    ASSESSMENT_TYPES[ASSESSMENT_TYPES.length - 1]
  );
}

export function getAssessmentTypeLabel(typeValue) {
  return getAssessmentTypeMeta(typeValue).label;
}