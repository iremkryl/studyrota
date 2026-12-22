// Yerel tarihe dönüştürme
export function parseLocalDate(dateString) {
  if (!dateString || typeof dateString !== 'string') return null;

  const parts = dateString.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;

  const [year, month, day] = parts;
  return new Date(year, month - 1, day);
}

// Date nesnesini YYYY-MM-DD biçimine çevirme
export function formatIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Bugünden itibaren kalan gün sayısı
export function getDaysUntil(dateString) {
  const target = parseLocalDate(dateString);
  if (!target) return null;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

// Etkinlik tarih durumu
export function getDueDateStatus(dateString, hasScore) {
  if (hasScore) return 'completed';

  const daysLeft = getDaysUntil(dateString);
  if (daysLeft === null) return 'unscheduled';
  if (daysLeft < 0) return 'overdue';
  if (daysLeft === 0) return 'today';
  if (daysLeft <= 7) return 'soon';
  return 'upcoming';
}

// Türkçe tarih biçimlendirme
export function formatDateTr(dateString) {
  const date = parseLocalDate(dateString);
  if (!date) return 'Tarih yok';

  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

// Göreli gün metni
export function formatRelativeDays(dateString) {
  const days = getDaysUntil(dateString);
  if (days === null) return 'Tarih belirtilmedi';
  if (days === 0) return 'Bugün';
  if (days === 1) return 'Yarın';
  if (days > 1) return `${days} gün kaldı`;
  return `${Math.abs(days)} gün geçti`;
}