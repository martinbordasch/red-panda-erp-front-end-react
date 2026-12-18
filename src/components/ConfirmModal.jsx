import { useEffect, useId, useRef } from 'react';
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
  const titleId = useId();
  const descId = useId();
  const cancelBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    previousFocusRef.current = document.activeElement;
    cancelBtnRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !loading) {
        onCancel();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocusRef.current instanceof HTMLElement) {
        previousFocusRef.current.focus();
      }
    };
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
        aria-labelledby={titleId}
        aria-describedby={descId}
      >
        <div className="confirm-modal__header">
          <h2 id={titleId} className="confirm-modal__title">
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

        <p id={descId} className="confirm-modal__description">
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
