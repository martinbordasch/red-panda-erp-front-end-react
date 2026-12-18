import { AlertCircleIcon, CheckIcon, InfoIcon, WarningIcon } from './Icons';
import './StatusBadge.css';

const VARIANT_ICONS = {
  success: CheckIcon,
  warning: WarningIcon,
  danger: AlertCircleIcon,
  info: InfoIcon
};

export function StatusBadge({ variant = 'neutral', label }) {
  const Icon = VARIANT_ICONS[variant];
  return (
    <span className={`status-badge status-badge--${variant}`}>
      {Icon && <Icon size="sm" />}
      <span>{label}</span>
    </span>
  );
}
