import { ActionButton } from './ActionButton';
import {
  AlertCircleIcon,
  CheckIcon,
  CloseIcon,
  InfoIcon,
  WarningIcon
} from './Icons';
import './FeedbackBanner.css';

const ICON_BY_VARIANT = {
  success: CheckIcon,
  error: AlertCircleIcon,
  warning: WarningIcon,
  info: InfoIcon
};

export function FeedbackBanner({
  variant = 'info',
  title = '',
  message,
  actionLabel = '',
  onAction = null,
  onDismiss = null
}) {
  if (!message) {
    return null;
  }

  const IconComponent = ICON_BY_VARIANT[variant] || InfoIcon;
  const ariaRole = variant === 'error' || variant === 'warning' ? 'alert' : 'status';

  return (
    <div className={`feedback-banner feedback-banner--${variant}`} role={ariaRole}>
      <div className="feedback-banner__body">
        <IconComponent className="feedback-banner__icon" />
        <p className="feedback-banner__text">
          {title && <span className="feedback-banner__title">{title}</span>}
          <span>{message}</span>
        </p>
      </div>
      {(onAction || onDismiss) && (
        <div className="feedback-banner__actions">
          {onAction && actionLabel && (
            <ActionButton variant="secondary" size="sm" onClick={onAction}>
              {actionLabel}
            </ActionButton>
          )}
          {onDismiss && (
            <ActionButton
              variant="ghost"
              size="sm"
              onClick={onDismiss}
              aria-label="Fechar aviso"
            >
              <CloseIcon size="sm" />
            </ActionButton>
          )}
        </div>
      )}
    </div>
  );
}
