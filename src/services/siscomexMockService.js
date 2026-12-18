import initialChaves from '../data/chaves.json';
import initialAutenticacoes from '../data/autenticacoes.json';
import dominios from '../data/dominios.json';

const STORAGE_KEYS = {
  chaves: 'redpanda_pucomex_chaves_v2',
  auths: 'redpanda_pucomex_auths_v2'
};

function delay(ms = 260) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function copyList(list) {
  return list.map((item) => ({ ...item }));
}

function readStore(storageKey, fallbackData) {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      return copyList(fallbackData);
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : copyList(fallbackData);
  } catch {
    return copyList(fallbackData);
  }
}

function writeStore(storageKey, data) {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(data));
  } catch {
    // Ignora falha de cota no armazenamento local
  }
}

function maskSecret(secret) {
  const clean = String(secret || '').trim();
  const suffix = clean.slice(-4) || '0000';
  return `************${suffix}`;
}

function computeExpirationDate(daysCount) {
  const target = new Date();
  target.setDate(target.getDate() + Number(daysCount || 365));
  return target.toISOString().slice(0, 10);
}

function generateMockToken() {
  const partA = Math.random().toString(16).slice(2, 10);
  const partB = Date.now().toString(16).slice(-8);
  return `${partA}${partB}`;
}

export function getDominios() {
  return dominios;
}

export async function fetchKeys({ simulateError = false } = {}) {
  await delay(280);
  if (simulateError) {
    throw new Error('Erro ao carregar dados: falha simulada de comunicação com o Portal Único.');
  }
  return readStore(STORAGE_KEYS.chaves, initialChaves);
}

export async function fetchKeyById(id, { simulateError = false } = {}) {
  await delay(220);
  if (simulateError) {
    throw new Error('Erro ao carregar dados da chave selecionada.');
  }
  const list = readStore(STORAGE_KEYS.chaves, initialChaves);
  return list.find((item) => item.id === id) || null;
}

export async function createKey(payload) {
  await delay(300);
  const list = readStore(STORAGE_KEYS.chaves, initialChaves);
  const fiscalDigits = String(payload.fiscalId || '').replace(/\D/g, '');

  const duplicate = list.some(
    (item) => item.fiscalId === fiscalDigits && item.ambiente === payload.ambiente
  );
  if (duplicate) {
    throw new Error(
      'Já existe um par de chaves cadastrado para este CPF/CNPJ no ambiente selecionado.'
    );
  }

  const nowIso = new Date().toISOString();
  const created = {
    id: `chave-${Date.now().toString(36)}`,
    descricao: payload.descricao.trim(),
    fiscalId: fiscalDigits,
    tipoDocumento: fiscalDigits.length === 11 ? 'CPF' : 'CNPJ',
    ambiente: payload.ambiente,
    clientId: payload.clientId.trim(),
    clientSecretMask: maskSecret(payload.clientSecret),
    roleTypePadrao: payload.roleTypePadrao,
    status: 'ativa',
    criadaEm: nowIso.slice(0, 10),
    expiraEm: computeExpirationDate(payload.validadeDias),
    ultimoUso: null
  };

  const next = [created, ...list];
  writeStore(STORAGE_KEYS.chaves, next);
  return created;
}

export async function updateKey(id, payload) {
  await delay(280);
  const list = readStore(STORAGE_KEYS.chaves, initialChaves);
  const index = list.findIndex((item) => item.id === id);
  if (index === -1) {
    throw new Error('Chave não encontrada para atualização.');
  }

  const fiscalDigits = String(payload.fiscalId || '').replace(/\D/g, '');
  const duplicate = list.some(
    (item) =>
      item.id !== id && item.fiscalId === fiscalDigits && item.ambiente === payload.ambiente
  );
  if (duplicate) {
    throw new Error(
      'Já existe outro par de chaves para este CPF/CNPJ no ambiente selecionado.'
    );
  }

  const current = list[index];
  const updated = {
    ...current,
    descricao: payload.descricao.trim(),
    fiscalId: fiscalDigits,
    tipoDocumento: fiscalDigits.length === 11 ? 'CPF' : 'CNPJ',
    ambiente: payload.ambiente,
    clientId: payload.clientId.trim(),
    clientSecretMask: payload.clientSecret?.trim()
      ? maskSecret(payload.clientSecret)
      : current.clientSecretMask,
    roleTypePadrao: payload.roleTypePadrao,
    expiraEm: payload.validadeDias
      ? computeExpirationDate(payload.validadeDias)
      : current.expiraEm
  };

  const next = [...list];
  next[index] = updated;
  writeStore(STORAGE_KEYS.chaves, next);
  return updated;
}

export async function revokeKey(id) {
  await delay(240);
  const list = readStore(STORAGE_KEYS.chaves, initialChaves);
  const index = list.findIndex((item) => item.id === id);
  if (index === -1) {
    throw new Error('Chave não encontrada para revogação.');
  }
  const updated = { ...list[index], status: 'revogada' };
  const next = [...list];
  next[index] = updated;
  writeStore(STORAGE_KEYS.chaves, next);
  return updated;
}

export async function deleteKey(id) {
  await delay(240);
  const list = readStore(STORAGE_KEYS.chaves, initialChaves);
  const exists = list.some((item) => item.id === id);
  if (!exists) {
    throw new Error('Chave não encontrada para exclusão.');
  }
  const next = list.filter((item) => item.id !== id);
  writeStore(STORAGE_KEYS.chaves, next);
  return { deletedId: id };
}

export async function fetchAuthHistory({ chaveId = null, simulateError = false } = {}) {
  await delay(260);
  if (simulateError) {
    throw new Error('Erro ao carregar dados: falha simulada ao consultar o histórico.');
  }
  const all = readStore(STORAGE_KEYS.auths, initialAutenticacoes);
  if (chaveId) {
    return all.filter((entry) => entry.chaveId === chaveId);
  }
  return all;
}

export async function authenticateWithKey({ chaveId, roleType }) {
  await delay(340);
  const keys = readStore(STORAGE_KEYS.chaves, initialChaves);
  const keyIndex = keys.findIndex((item) => item.id === chaveId);
  if (keyIndex === -1) {
    throw new Error('Chave não encontrada para autenticação.');
  }

  const targetKey = keys[keyIndex];
  const validRole = dominios.roleTypes.some((role) => role.value === roleType);
  const nowIso = new Date().toISOString();

  let entry;
  if (targetKey.status === 'revogada') {
    entry = {
      id: `auth-${Date.now().toString(36)}`,
      chaveId: targetKey.id,
      descricaoChave: targetKey.descricao,
      fiscalId: targetKey.fiscalId,
      ambiente: targetKey.ambiente,
      roleType,
      resultado: 'falha',
      httpStatus: 422,
      codigoErro: 'PLAT-ER8008',
      mensagem: 'Par de chaves revogado no Portal Único.',
      tokenPreview: null,
      dataHora: nowIso
    };
  } else if (!validRole) {
    entry = {
      id: `auth-${Date.now().toString(36)}`,
      chaveId: targetKey.id,
      descricaoChave: targetKey.descricao,
      fiscalId: targetKey.fiscalId,
      ambiente: targetKey.ambiente,
      roleType,
      resultado: 'falha',
      httpStatus: 422,
      codigoErro: 'PUCX-ER0102',
      mensagem: 'Perfil Role-Type não autorizado para o documento informado.',
      tokenPreview: null,
      dataHora: nowIso
    };
  } else {
    const rawToken = generateMockToken();
    const preview = `csrf_${rawToken.slice(0, 4)}...${rawToken.slice(-4)}`;
    entry = {
      id: `auth-${Date.now().toString(36)}`,
      chaveId: targetKey.id,
      descricaoChave: targetKey.descricao,
      fiscalId: targetKey.fiscalId,
      ambiente: targetKey.ambiente,
      roleType,
      resultado: 'sucesso',
      httpStatus: 200,
      codigoErro: null,
      mensagem: 'Token emitido com validade CSRF de 60 minutos.',
      tokenPreview: preview,
      fullToken: `csrf_${rawToken}`,
      csrfExpirationMs: 3600000,
      dataHora: nowIso
    };

    const nextKeys = [...keys];
    nextKeys[keyIndex] = { ...targetKey, ultimoUso: nowIso };
    writeStore(STORAGE_KEYS.chaves, nextKeys);
  }

  const history = readStore(STORAGE_KEYS.auths, initialAutenticacoes);
  const nextHistory = [entry, ...history];
  writeStore(STORAGE_KEYS.auths, nextHistory);
  return entry;
}

export async function clearAuthHistory() {
  await delay(220);
  writeStore(STORAGE_KEYS.auths, []);
  return [];
}

export async function resetDemoData() {
  await delay(220);
  const freshKeys = copyList(initialChaves);
  const freshAuths = copyList(initialAutenticacoes);
  writeStore(STORAGE_KEYS.chaves, freshKeys);
  writeStore(STORAGE_KEYS.auths, freshAuths);
  return { chaves: freshKeys, autenticacoes: freshAuths };
}
