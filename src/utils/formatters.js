import dominios from '../data/dominios.json';

const AMBIENTE_LABELS = Object.fromEntries(
  dominios.ambientes.map((item) => [item.value, item.label])
);

const AMBIENTE_URLS = Object.fromEntries(
  dominios.ambientes.map((item) => [item.value, item.baseUrl])
);

const STATUS_LABELS = {
  ativa: 'Ativa',
  expirando: 'Expirando',
  revogada: 'Revogada'
};

export function formatFiscalId(value) {
  const digits = String(value || '').replace(/\D/g, '');
  if (digits.length === 11) {
    return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }
  if (digits.length === 8) {
    return digits.replace(/(\d{2})(\d{3})(\d{3})/, '$1.$2.$3');
  }
  return value || '';
}

export function formatShortDate(isoDate) {
  if (!isoDate) {
    return 'Nunca';
  }
  const parsed = new Date(isoDate.length === 10 ? `${isoDate}T12:00:00` : isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(parsed);
}

export function formatDateTime(isoDateTime) {
  if (!isoDateTime) {
    return 'Sem registro';
  }
  const parsed = new Date(isoDateTime);
  if (Number.isNaN(parsed.getTime())) {
    return isoDateTime;
  }
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(parsed);
}

export function getAmbienteLabel(ambiente) {
  return AMBIENTE_LABELS[ambiente] || ambiente;
}

export function getAmbienteBaseUrl(ambiente) {
  return AMBIENTE_URLS[ambiente] || '';
}

export function getStatusLabel(status) {
  return STATUS_LABELS[status] || status;
}

export function getErrorDescription(codigoErro) {
  if (!codigoErro) {
    return '';
  }
  return dominios.codigosErro[codigoErro] || 'Erro retornado pelo Portal Unico SISCOMEX.';
}
