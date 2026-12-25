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

// Ders etiket renk paleti
export const COURSE_COLOR_OPTIONS = [
  { token: 'petrol', label: 'Mavi', hex: '#2563eb' },
  { token: 'sage', label: 'Yeşil', hex: '#16a34a' },
  { token: 'amber', label: 'Turuncu', hex: '#d97706' },
  { token: 'terracotta', label: 'Kırmızı', hex: '#dc2626' },
  { token: 'indigo', label: 'Lacivert', hex: '#4338ca' },
  { token: 'plum', label: 'Mor', hex: '#7c3aed' },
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