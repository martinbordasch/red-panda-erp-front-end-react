import { ActionButton } from './ActionButton';
import { TrashIcon } from './Icons';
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
      <div>
        <div className="key-card__top">
          <div className="key-card__heading">
            <h2 className="key-card__title">{item.descricao}</h2>
            <p className="key-card__fiscal">
              {item.tipoDocumento}: {formatFiscalId(item.fiscalId)}
            </p>
          </div>
          <StatusBadge
            variant={getStatusVariant(item.status)}
            label={getStatusLabel(item.status)}
          />
        </div>
      </div>

      <dl className="key-card__meta">
        <div className="key-card__meta-row">
          <dt>Ambiente</dt>
          <dd>{getAmbienteLabel(item.ambiente)}</dd>
        </div>
        <div className="key-card__meta-row">
          <dt>Client-Id</dt>
          <dd className="mono">{item.clientId}</dd>
        </div>
        <div className="key-card__meta-row">
          <dt>Role-Type</dt>
          <dd className="mono">{item.roleTypePadrao}</dd>
        </div>
        <div className="key-card__meta-row">
          <dt>Validade</dt>
          <dd>{formatShortDate(item.expiraEm)}</dd>
        </div>
      </dl>

      <div className="key-card__actions">
        <ActionButton
          variant="primary"
          size="sm"
          onClick={() => onOpenDetail(item.id)}
        >
          Ver detalhes
        </ActionButton>

        <div className="key-card__actions-right">
          <Tooltip text="Remover par de chaves do cadastro local">
            <ActionButton
              variant="destructive"
              size="sm"
              onClick={() => onRequestDelete(item)}
              aria-label={`Excluir ${item.descricao}`}
            >
              <TrashIcon size="sm" />
              <span>Excluir</span>
            </ActionButton>
          </Tooltip>
        </div>
      </div>
    </article>
  );
}
