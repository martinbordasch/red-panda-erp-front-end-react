import { ActionButton } from './ActionButton';
import { StatusBadge } from './StatusBadge';
import { Tooltip } from './Tooltip';
import {
  formatFiscalId,
  formatShortDate,
  getAmbienteLabel,
  getStatusLabel
} from '../utils/formatters';
import './KeyCard.css';

function getStatusVariant(status) {
  if (status === 'ativa') return 'success';
  if (status === 'expirando') return 'warning';
  return 'danger';
}

export function KeyCard({ item, onOpenDetail, onRequestDelete }) {
  return (
    <article className="key-card">
      <div className="key-card__identity">
        <h2 className="key-card__title">{item.descricao}</h2>
        <p className="key-card__fiscal">
          {item.tipoDocumento}: {formatFiscalId(item.fiscalId)}
        </p>
      </div>

      <dl className="key-card__details">
        <div className="key-card__detail-item">
          <dt>Ambiente</dt>
          <dd>{getAmbienteLabel(item.ambiente)}</dd>
        </div>
        <div className="key-card__detail-item">
          <dt>Client-Id</dt>
          <dd className="mono">{item.clientId}</dd>
        </div>
        <div className="key-card__detail-item">
          <dt>Role-Type</dt>
          <dd className="mono">{item.roleTypePadrao}</dd>
        </div>
        <div className="key-card__detail-item">
          <dt>Validade</dt>
          <dd>{formatShortDate(item.expiraEm)}</dd>
        </div>
      </dl>

      <div className="key-card__status">
        <StatusBadge
          variant={getStatusVariant(item.status)}
          label={getStatusLabel(item.status)}
        />
      </div>

      <div className="key-card__actions">
        <ActionButton
          variant="secondary"
          size="sm"
          onClick={() => onOpenDetail(item.id)}
        >
          Ver detalhes
        </ActionButton>

        <Tooltip align="right" text="Remover par de chaves do armazenamento local">
          <ActionButton
            variant="destructive"
            subtle
            size="sm"
            onClick={() => onRequestDelete(item)}
            aria-label={`Excluir ${item.descricao}`}
          >
            Excluir
          </ActionButton>
        </Tooltip>
      </div>
    </article>
  );
}
