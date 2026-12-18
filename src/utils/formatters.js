import dominios from '../data/dominios.json';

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
  const text = isoDate.length === 10 ? `${isoDate}T12:00:00` : isoDate;
  const parsed = new Date(text);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return parsed.toLocaleDateString('pt-BR');
}

export function formatDateTime(isoDateTime) {
  if (!isoDateTime) {
    return 'Sem registro';
  }
  const parsed = new Date(isoDateTime);
  if (Number.isNaN(parsed.getTime())) {
    return isoDateTime;
  }
  return parsed.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function getAmbienteLabel(ambiente) {
  const found = dominios.ambientes.find((item) => item.value === ambiente);
  return found ? found.label : ambiente;
}

export function getAmbienteBaseUrl(ambiente) {
  const found = dominios.ambientes.find((item) => item.value === ambiente);
  return found ? found.baseUrl : '';
}

export function getStatusLabel(status) {
  return STATUS_LABELS[status] || status;
}

export function getErrorDescription(codigoErro) {
  if (!codigoErro) {
    return '';
  }
  return dominios.codigosErro[codigoErro] || 'Erro retornado pelo Portal Único SISCOMEX.';
}
