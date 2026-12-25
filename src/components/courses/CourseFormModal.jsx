import { useState } from 'react';
import Modal from '../common/Modal.jsx';
import {
  COURSE_COLOR_OPTIONS,
  COURSE_PRIORITIES,
  DEFAULT_TERM,
  TERM_OPTIONS,
} from '../../constants/courseOptions.js';

// Ders ekleme ve güncelleme penceresi
export default function CourseFormModal({
  initialCourse,
  existingCourses,
  onSave,
  onClose,
}) {
  const isEditing = Boolean(initialCourse);

  // Form alan durumları
  const [name, setName] = useState(initialCourse?.name || '');
  const [code, setCode] = useState(initialCourse?.code || '');
  const [instructor, setInstructor] = useState(initialCourse?.instructor || '');
  const [credit, setCredit] = useState(
    initialCourse ? String(initialCourse.credit) : '3'
  );
  const [term, setTerm] = useState(initialCourse?.term || DEFAULT_TERM);
  const [priority, setPriority] = useState(initialCourse?.priority || 'medium');
  const [targetScore, setTargetScore] = useState(
    initialCourse ? String(initialCourse.targetScore) : '80'
  );
  const [colorToken, setColorToken] = useState(
    initialCourse?.colorToken || COURSE_COLOR_OPTIONS[0].token
  );
  const [errors, setErrors] = useState({});

  const availableTerms = Array.from(
    new Set([term, ...TERM_OPTIONS].filter(Boolean))
  );

  // Form doğrulama ve kaydetme
  function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {};
    const trimmedName = name.trim();
    const normalizedCode = code.trim().toLocaleUpperCase('tr-TR');
    const parsedCredit = Number(credit);
    const parsedTarget = Number(targetScore);

    if (!trimmedName) {
      nextErrors.name = 'Ders adı boş bırakılamaz.';
    }

    if (!normalizedCode) {
      nextErrors.code = 'Ders kodu zorunludur.';
    } else {
      const duplicate = existingCourses.find(
        (item) =>
          item.id !== initialCourse?.id &&
          item.term === term &&
          item.code.trim().toLocaleUpperCase('tr-TR') === normalizedCode
      );
      if (duplicate) {
        nextErrors.code = `${term} döneminde ${normalizedCode} kodlu bir ders zaten kayıtlı.`;
      }
    }

    if (
      credit.trim() === '' ||
      Number.isNaN(parsedCredit) ||
      parsedCredit < 0.5 ||
      parsedCredit > 30
    ) {
      nextErrors.credit = 'Kredi 0.5 ile 30 arasında bir sayı olmalıdır.';
    }

    if (
      targetScore.trim() === '' ||
      Number.isNaN(parsedTarget) ||
      parsedTarget < 0 ||
      parsedTarget > 100
    ) {
      nextErrors.targetScore = 'Hedef not 0 ile 100 arasında olmalıdır.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      name: trimmedName,
      code: normalizedCode,
      instructor: instructor.trim(),
      credit: parsedCredit,
      term,
      priority,
      targetScore: parsedTarget,
      colorToken,
    });
  }

  return (
    <Modal
      isOpen
      title={isEditing ? 'Dersi Düzenle' : 'Yeni Ders Ekle'}
      subtitle={
        isEditing
          ? `${initialCourse.code} bilgilerini güncelleyebilirsin.`
          : 'Dönemine yeni bir ders tanımla; ardından vize/final bileşenlerini ekle.'
      }
      onClose={onClose}
      size="md"
    >
      <form className="form-grid" onSubmit={handleSubmit} noValidate>
        <label className="form-field form-field-full">
          <span>Ders Adı *</span>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Örn: Veri Yapıları ve Algoritmalar"
            autoFocus
          />
          {errors.name && <span className="form-error">{errors.name}</span>}
        </label>

        <label className="form-field">
          <span>Ders Kodu *</span>
          <input
            type="text"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="Örn: BSM204"
          />
          {errors.code && <span className="form-error">{errors.code}</span>}
        </label>

        <label className="form-field">
          <span>Dönem *</span>
          <select
            value={term}
            onChange={(event) => setTerm(event.target.value)}
          >
            {availableTerms.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field form-field-full">
          <span>Öğretim Elemanı</span>
          <input
            type="text"
            value={instructor}
            onChange={(event) => setInstructor(event.target.value)}
            placeholder="Örn: Dr. Öğr. Üyesi Selin Aydın"
          />
        </label>

        <label className="form-field">
          <span>Kredi *</span>
          <input
            type="number"
            min="0.5"
            max="30"
            step="0.5"
            value={credit}
            onChange={(event) => setCredit(event.target.value)}
          />
          {errors.credit && <span className="form-error">{errors.credit}</span>}
        </label>

        <label className="form-field">
          <span>Hedef Not (0–100) *</span>
          <input
            type="number"
            min="0"
            max="100"
            step="1"
            value={targetScore}
            onChange={(event) => setTargetScore(event.target.value)}
          />
          {errors.targetScore && (
            <span className="form-error">{errors.targetScore}</span>
          )}
        </label>

        <label className="form-field">
          <span>Önem Durumu</span>
          <select
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
          >
            {COURSE_PRIORITIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <div className="form-field">
          <span>Kart Renk Etiketi</span>
          <div className="color-picker" role="group" aria-label="Renk seçimi">
            {COURSE_COLOR_OPTIONS.map((option) => {
              const isSelected = colorToken === option.token;
              return (
                <button
                  key={option.token}
                  type="button"
                  className={`color-swatch-btn ${isSelected ? 'color-swatch-selected' : ''}`}
                  style={{ backgroundColor: option.hex }}
                  onClick={() => setColorToken(option.token)}
                  title={option.label}
                  aria-label={option.label}
                  aria-pressed={isSelected}
                />
              );
            })}
          </div>
        </div>

        <div className="modal-actions form-field-full">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Vazgeç
          </button>
          <button type="submit" className="btn btn-primary">
            {isEditing ? 'Değişiklikleri Kaydet' : 'Dersi Ekle'}
          </button>
        </div>
      </form>
    </Modal>
  );
}