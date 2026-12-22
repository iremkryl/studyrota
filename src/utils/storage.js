import { DEFAULT_GRADING_SCALE_ID } from '../constants/gradingScales.js';

// LocalStorage anahtarı
export const STORAGE_KEY = 'studyrota_data_v1';

export const DEFAULT_SETTINGS = {
  gradingScaleId: DEFAULT_GRADING_SCALE_ID,
  averageMode: 'weighted',
  activeTerm: 'all',
};

// Boş başlangıç verisi
export function createEmptyState() {
  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS },
    courses: [],
    assessments: [],
  };
}

// LocalStorage veri okuma ve kontrol
export function loadAppData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();

    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      !Array.isArray(parsed.courses) ||
      !Array.isArray(parsed.assessments)
    ) {
      return createEmptyState();
    }

    return {
      version: 1,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings || {}),
      },
      courses: parsed.courses,
      assessments: parsed.assessments,
    };
  } catch {
    return createEmptyState();
  }
}

// LocalStorage veri kaydetme
export function saveAppData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

// Kayıtları sıfırlama
export function clearAppData() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}