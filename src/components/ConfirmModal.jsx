import { useEffect, useRef } from 'react';
import { ActionButton } from './ActionButton';
import { CloseIcon } from './Icons';
import './ConfirmModal.css';

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  confirmVariant = 'destructive',
  loading = false,
  onConfirm,
  onCancel
}) {
  const cancelBtnRef = useRef(null);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    cancelBtnRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !loading) {
        onCancel();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, loading, onCancel]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="confirm-modal__backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onCancel();
        }
      }}
    >
      <div
        className="confirm-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        aria-describedby="confirm-modal-description"
      >
        <div className="confirm-modal__header">
          <h2 id="confirm-modal-title" className="confirm-modal__title">
            {title}
          </h2>
          <ActionButton
            variant="ghost"
            size="sm"
            onClick={onCancel}
            disabled={loading}
            aria-label="Fechar janela"
          >
            <CloseIcon size="sm" />
          </ActionButton>
        </div>

        <p id="confirm-modal-description" className="confirm-modal__description">
          {description}
        </p>

        <div className="confirm-modal__actions">
          <button
            ref={cancelBtnRef}
            type="button"
            className="action-button action-button--secondary"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelLabel}
          </button>
          <ActionButton
            variant={confirmVariant}
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
