// Dönem seçenekleri
export const DEFAULT_TERM = '2026 Güz';

export const TERM_OPTIONS = [
  '2026 Güz',
  '2027 Bahar',
  '2027 Yaz',
  '2026 Bahar',
];

// Ders öncelik seviyeleri
export const COURSE_PRIORITIES = [
  { value: 'high', label: 'Yüksek', tone: 'danger' },
  { value: 'medium', label: 'Orta', tone: 'warning' },
  { value: 'low', label: 'Düşük', tone: 'info' },
];

// Ders kartı renk paleti
export const COURSE_COLOR_OPTIONS = [
  { token: 'petrol', label: 'Petrol', hex: '#1f5b68' },
  { token: 'sage', label: 'Adaçayı', hex: '#2e6f56' },
  { token: 'amber', label: 'Kehribar', hex: '#b06a14' },
  { token: 'terracotta', label: 'Kiremit', hex: '#b34233' },
  { token: 'indigo', label: 'Lacivert', hex: '#44528a' },
  { token: 'plum', label: 'Mürdüm', hex: '#7b4a6e' },
];

export function getPriorityMeta(priorityValue) {
  return (
    COURSE_PRIORITIES.find((item) => item.value === priorityValue) ||
    COURSE_PRIORITIES[1]
  );
}

export function getCourseColorHex(colorToken) {
  const found = COURSE_COLOR_OPTIONS.find((item) => item.token === colorToken);
  return found ? found.hex : COURSE_COLOR_OPTIONS[0].hex;
}