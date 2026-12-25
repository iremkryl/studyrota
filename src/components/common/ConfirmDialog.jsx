import Modal from './Modal.jsx';

// Silme ve sıfırlama onay penceresi
export default function ConfirmDialog({
  isOpen,
  title,
  message,
  detail,
  confirmLabel = 'Onayla',
  cancelLabel = 'Vazgeç',
  tone = 'danger',
  onConfirm,
  onCancel,
}) {
  return (
    <Modal isOpen={isOpen} title={title} onClose={onCancel} size="sm">
      <p className="confirm-message">{message}</p>
      {detail && <p className="confirm-detail">{detail}</p>}

      <div className="modal-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          {cancelLabel}
        </button>
        <button
          type="button"
          className={`btn btn-${tone}`}
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}