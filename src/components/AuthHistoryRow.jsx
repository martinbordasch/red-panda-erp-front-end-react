import { ActionButton } from './ActionButton';
import { InfoIcon } from './Icons';
import { StatusBadge } from './StatusBadge';
import { Tooltip } from './Tooltip';
import {
  formatDateTime,
  formatFiscalId,
  getAmbienteLabel,
  getErrorDescription
} from '../utils/formatters';
import './AuthHistoryRow.css';

export function AuthHistoryRow({ entry, onOpenKey = null }) {
  const isSuccess = entry.resultado === 'sucesso';

  return (
    <article className="auth-row">
      <div className="auth-row__main">
        <div className="auth-row__header">
          <StatusBadge
            variant={isSuccess ? 'success' : 'danger'}
            label={isSuccess ? `HTTP ${entry.httpStatus} Sucesso` : `HTTP ${entry.httpStatus} Falha`}
          />
          <h3 className="auth-row__title">{entry.descricaoChave}</h3>
        </div>

        <p className="auth-row__message">{entry.mensagem}</p>

        <div className="auth-row__meta">
          <span className="mono">{formatFiscalId(entry.fiscalId)}</span>
          <span>{getAmbienteLabel(entry.ambiente)}</span>
          <span className="mono">{entry.roleType}</span>
          <span>{formatDateTime(entry.dataHora)}</span>
          {entry.tokenPreview && <span className="mono">{entry.tokenPreview}</span>}
        </div>
      </div>

      <div className="auth-row__side">
        {entry.codigoErro && (
          <Tooltip text={getErrorDescription(entry.codigoErro)}>
            <span className="auth-row__error-trigger" tabIndex={0}>
              <InfoIcon size="sm" />
              <span>{entry.codigoErro}</span>
            </span>
          </Tooltip>
        )}

        {onOpenKey && (
          <ActionButton
            variant="secondary"
            size="sm"
            onClick={() => onOpenKey(entry.chaveId)}
          >
            Abrir chave
          </ActionButton>
        )}
      </div>
    </article>
  );
}
