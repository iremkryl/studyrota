import { useState } from 'react';
import Modal from '../common/Modal.jsx';
import { ASSESSMENT_TYPES } from '../../constants/assessmentTypes.js';
import { hasValidScore, roundTo } from '../../utils/gradeCalculations.js';

// Değerlendirme ekleme ve güncelleme formu
export default function AssessmentFormModal({
  initialAssessment,
  courses,
  existingAssessments,
  defaultCourseId,
  lockCourse = false,
  onSave,
  onClose,
}) {
  const isEditing = Boolean(initialAssessment);

  const initialCourseId =
    initialAssessment?.courseId ||
    defaultCourseId ||
    (courses[0] ? courses[0].id : '');

  const [courseId, setCourseId] = useState(initialCourseId);
  const [title, setTitle] = useState(initialAssessment?.title || '');
  const [type, setType] = useState(initialAssessment?.type || 'midterm');
  const [weight, setWeight] = useState(
    initialAssessment ? String(initialAssessment.weight) : '20'
  );
  // 0 notu boş sanılmasın diye hasValidScore kontrolü
  const [score, setScore] = useState(
    hasValidScore(initialAssessment?.score)
      ? String(initialAssessment.score)
      : ''
  );
  const [dueDate, setDueDate] = useState(initialAssessment?.dueDate || '');
  const [notes, setNotes] = useState(initialAssessment?.notes || '');
  const [errors, setErrors] = useState({});

  const selectedCourse = courses.find((item) => item.id === courseId) || null;

  // Seçili dersteki ağırlık toplamı önizlemesi
  const otherWeightSum = existingAssessments
    .filter(
      (item) =>
        item.courseId === courseId && item.id !== initialAssessment?.id
    )
    .reduce((sum, item) => sum + (Number(item.weight) || 0), 0);

  const enteredWeight = weight.trim() === '' ? 0 : Number(weight);
  const projectedWeight = Number.isNaN(enteredWeight)
    ? roundTo(otherWeightSum, 1)
    : roundTo(otherWeightSum + enteredWeight, 1);

  // Doğrulama ve kayıt
  function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {};
    const trimmedTitle = title.trim();
    const parsedWeight = Number(weight);
    const trimmedScore = score.trim();

    if (!courseId) {
      nextErrors.courseId = 'Lütfen bir ders seçin.';
    }

    if (!trimmedTitle) {
      nextErrors.title = 'Değerlendirme başlığı boş bırakılamaz.';
    }

    if (
      weight.trim() === '' ||
      Number.isNaN(parsedWeight) ||
      parsedWeight < 0 ||
      parsedWeight > 100
    ) {
      nextErrors.weight = 'Ağırlık 0 ile 100 arasında olmalıdır.';
    }

    let parsedScore = null;
    if (trimmedScore !== '') {
      parsedScore = Number(trimmedScore);
      if (Number.isNaN(parsedScore) || parsedScore < 0 || parsedScore > 100) {
        nextErrors.score = 'Not 0 ile 100 arasında olmalıdır.';
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      courseId,
      title: trimmedTitle,
      type,
      weight: parsedWeight,
      score: parsedScore,
      dueDate: dueDate || '',
      notes: notes.trim(),
    });
  }

  return (
    <Modal
      isOpen
      title={isEditing ? 'Değerlendirmeyi Düzenle' : 'Yeni Değerlendirme Ekle'}
      subtitle={
        selectedCourse
          ? `${selectedCourse.code} — ${selectedCourse.name}`
          : 'Vize, final, ödev, quiz veya proje bilgilerini gir.'
      }
      onClose={onClose}
      size="md"
    >
      <form className="form-grid" onSubmit={handleSubmit} noValidate>
        {!lockCourse && (
          <label className="form-field form-field-full">
            <span>Ders *</span>
            <select
              value={courseId}
              onChange={(event) => setCourseId(event.target.value)}
            >
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.code} — {course.name}
                </option>
              ))}
            </select>
            {errors.courseId && (
              <span className="form-error">{errors.courseId}</span>
            )}
          </label>
        )}

        <label className="form-field form-field-full">
          <span>Başlık *</span>
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Örn: Ara Sınav (Vize), SQL Proje Teslimi"
            autoFocus
          />
          {errors.title && <span className="form-error">{errors.title}</span>}
        </label>

        <label className="form-field">
          <span>Bileşen Türü</span>
          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
          >
            {ASSESSMENT_TYPES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field">
          <span>Tarih</span>
          <input
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
          />
        </label>

        <label className="form-field">
          <span>Ağırlık (%) *</span>
          <input
            type="number"
            min="0"
            max="100"
            step="0.5"
            value={weight}
            onChange={(event) => setWeight(event.target.value)}
          />
          {errors.weight && <span className="form-error">{errors.weight}</span>}
        </label>

        <label className="form-field">
          <span>Alınan Not (0–100)</span>
          <input
            type="number"
            min="0"
            max="100"
            step="0.5"
            value={score}
            onChange={(event) => setScore(event.target.value)}
            placeholder="Boş bırakılabilir"
          />
          {errors.score && <span className="form-error">{errors.score}</span>}
        </label>

        <div className="form-field-full form-hint-box">
          <span className="tabular-nums">
            Mevcut diğer ağırlıklar: <strong>%{roundTo(otherWeightSum, 1)}</strong>{' '}
            · Kayıt sonrası toplam: <strong>%{projectedWeight}</strong>
          </span>
          {projectedWeight > 100 && (
            <span className="form-hint-warning">
              Toplam ağırlık %100’ü aşıyor. Kaydedebilir, ardından diğer
              bileşenleri güncelleyebilirsin.
            </span>
          )}
          <span className="form-hint-muted">
            Not henüz açıklanmadıysa boş bırak. 0 girersen sınav tamamlandı
            olarak hesaplanır.
          </span>
        </div>

        <label className="form-field form-field-full">
          <span>Notlar / Açıklama</span>
          <textarea
            rows="2"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Kapsanan konular, teslim kuralları vb."
          />
        </label>

        <div className="modal-actions form-field-full">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Vazgeç
          </button>
          <button type="submit" className="btn btn-primary">
            {isEditing ? 'Değişiklikleri Kaydet' : 'Değerlendirmeyi Ekle'}
          </button>
        </div>
      </form>
    </Modal>
  );
}