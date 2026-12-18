import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ActionButton } from '../components/ActionButton';
import { AuthHistoryRow } from '../components/AuthHistoryRow';
import { ConfirmModal } from '../components/ConfirmModal';
import { CustomSelect } from '../components/CustomSelect';
import { FeedbackBanner } from '../components/FeedbackBanner';
import { RefreshIcon, TrashIcon, WarningIcon } from '../components/Icons';
import { LoadingState } from '../components/LoadingState';
import { SearchBar } from '../components/SearchBar';
import { Tooltip } from '../components/Tooltip';
import {
  clearAuthHistory,
  fetchAuthHistory,
  getDominios,
  resetDemoData
} from '../services/siscomexMockService';
import './AuthHistoryPage.css';

const RESULT_OPTIONS = [
  { value: 'todos', label: 'Todos os resultados' },
  { value: 'sucesso', label: 'Sucesso (HTTP 200)' },
  { value: 'falha', label: 'Falha (HTTP 422)' }
];

export function AuthHistoryPage() {
  const navigate = useNavigate();
  const dominios = useMemo(() => getDominios(), []);

  const ambienteOptions = useMemo(
    () => [{ value: 'todos', label: 'Todos os ambientes' }, ...dominios.ambientes],
    [dominios.ambientes]
  );

  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [simulateError, setSimulateError] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [resultFilter, setResultFilter] = useState('todos');
  const [ambienteFilter, setAmbienteFilter] = useState('todos');

  const [banner, setBanner] = useState(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [clearing, setClearing] = useState(false);

  const loadHistory = useCallback(async (forceError = simulateError) => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchAuthHistory({ simulateError: forceError });
      setEntries(data);
    } catch (err) {
      setLoadError(err.message || 'Erro ao carregar historico.');
    } finally {
      setLoading(false);
    }
  }, [simulateError]);

  useEffect(() => {
    loadHistory(simulateError);
  }, [loadHistory, simulateError]);

  const filteredEntries = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return entries.filter((entry) => {
      const matchesQuery =
        !query ||
        entry.descricaoChave.toLowerCase().includes(query) ||
        entry.fiscalId.includes(query.replace(/\D/g, '') || query) ||
        entry.roleType.toLowerCase().includes(query) ||
        (entry.codigoErro && entry.codigoErro.toLowerCase().includes(query));

      const matchesResult =
        resultFilter === 'todos' || entry.resultado === resultFilter;
      const matchesAmbiente =
        ambienteFilter === 'todos' || entry.ambiente === ambienteFilter;

      return matchesQuery && matchesResult && matchesAmbiente;
    });
  }, [entries, searchTerm, resultFilter, ambienteFilter]);

  const handleConfirmClear = async () => {
    setClearing(true);
    try {
      await clearAuthHistory();
      setEntries([]);
      setConfirmClearOpen(false);
      setBanner({
        variant: 'info',
        message: 'Historico local limpo. Voce pode restaurar os dados iniciais a qualquer momento.'
      });
    } finally {
      setClearing(false);
    }
  };

  const handleRestoreDemo = async () => {
    setLoading(true);
    setSimulateError(false);
    setLoadError('');
    try {
      const fresh = await resetDemoData();
      setEntries(fresh.autenticacoes);
      setBanner({
        variant: 'success',
        message: 'Historico inicial restaurado a partir do arquivo JSON.'
      });
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setResultFilter('todos');
    setAmbienteFilter('todos');
  };

  const hasFilters =
    Boolean(searchTerm.trim()) || resultFilter !== 'todos' || ambienteFilter !== 'todos';

  return (
    <div>
      <header className="history-header">
        <div>
          <h1 className="history-header__title">Historico de autenticacoes</h1>
          <p className="history-header__subtitle">
            Registro simulado das chamadas ao endpoint /api/autenticar/chave-acesso do Portal Unico.
          </p>
        </div>

        <div className="history-header__actions">
          <ActionButton variant="secondary" onClick={handleRestoreDemo}>
            <RefreshIcon size="sm" />
            <span>Restaurar JSON inicial</span>
          </ActionButton>
          {entries.length > 0 && (
            <ActionButton
              variant="destructive"
              onClick={() => setConfirmClearOpen(true)}
            >
              <TrashIcon size="sm" />
              <span>Limpar historico</span>
            </ActionButton>
          )}
        </div>
      </header>

      <div className="history-stack">
        {banner && (
          <FeedbackBanner
            variant={banner.variant}
            message={banner.message}
            onDismiss={() => setBanner(null)}
          />
        )}

        <section className="history-toolbar" aria-label="Filtros do historico">
          <SearchBar
            value={searchTerm}
            onChange={setSearchTerm}
            onClear={() => setSearchTerm('')}
            placeholder="Buscar por chave, CNPJ, Role-Type ou codigo de erro"
            label="Buscar no historico de autenticacoes"
          />

          <div className="history-toolbar__filters">
            <CustomSelect
              label="Resultado"
              options={RESULT_OPTIONS}
              value={resultFilter}
              onChange={setResultFilter}
            />
            <CustomSelect
              label="Ambiente"
              options={ambienteOptions}
              value={ambienteFilter}
              onChange={setAmbienteFilter}
            />
          </div>

          <div className="history-toolbar__footer">
            <p className="history-toolbar__count">
              {filteredEntries.length === 1
                ? '1 registro encontrado'
                : `${filteredEntries.length} registros encontrados`}
            </p>
            <Tooltip text="Alternar simulacao de erro na leitura do JSON de historico">
              <ActionButton
                variant="secondary"
                size="sm"
                onClick={() => setSimulateError((prev) => !prev)}
              >
                <WarningIcon size="sm" />
                <span>{simulateError ? 'Desativar falha simulada' : 'Simular erro de leitura'}</span>
              </ActionButton>
            </Tooltip>
          </div>
        </section>

        {loading && <LoadingState label="Carregando historico de autenticacoes..." />}

        {!loading && loadError && (
          <FeedbackBanner
            variant="error"
            title="Erro ao carregar dados"
            message={loadError}
            actionLabel="Tentar novamente"
            onAction={() => {
              setSimulateError(false);
              loadHistory(false);
            }}
          />
        )}

        {!loading && !loadError && filteredEntries.length === 0 && (
          <div className="history-empty" role="status">
            <h2 className="history-empty__title">Nenhum item encontrado</h2>
            <p className="history-empty__text">
              {hasFilters
                ? 'Nenhuma tentativa corresponde aos filtros selecionados.'
                : 'O historico local de autenticacoes esta vazio.'}
            </p>
            {hasFilters ? (
              <ActionButton variant="secondary" onClick={clearFilters}>
                Limpar filtros
              </ActionButton>
            ) : (
              <ActionButton variant="secondary" onClick={handleRestoreDemo}>
                Restaurar dados iniciais
              </ActionButton>
            )}
          </div>
        )}

        {!loading && !loadError && filteredEntries.length > 0 && (
          <section className="history-list" aria-label="Registros de autenticacao">
            {filteredEntries.map((entry) => (
              <AuthHistoryRow
                key={entry.id}
                entry={entry}
                onOpenKey={(chaveId) => navigate(`/chaves/${chaveId}`)}
              />
            ))}
          </section>
        )}
      </div>

      <ConfirmModal
        open={confirmClearOpen}
        title="Limpar historico local"
        description="Deseja remover todos os registros de autenticacao armazenados no navegador?"
        confirmLabel="Limpar historico"
        cancelLabel="Cancelar"
        confirmVariant="destructive"
        loading={clearing}
        onConfirm={handleConfirmClear}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
