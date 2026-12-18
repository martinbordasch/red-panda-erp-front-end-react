import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ActionButton } from '../components/ActionButton';
import { ConfirmModal } from '../components/ConfirmModal';
import { CustomSelect } from '../components/CustomSelect';
import { FeedbackBanner } from '../components/FeedbackBanner';
import { PlusIcon, RefreshIcon, WarningIcon } from '../components/Icons';
import { KeyCard } from '../components/KeyCard';
import { LoadingState } from '../components/LoadingState';
import { SearchBar } from '../components/SearchBar';
import { Tooltip } from '../components/Tooltip';
import {
  deleteKey,
  fetchKeys,
  getDominios,
  resetDemoData
} from '../services/siscomexMockService';
import './HomePage.css';

const STATUS_OPTIONS = [
  { value: 'todos', label: 'Todos os status' },
  { value: 'ativa', label: 'Ativa' },
  { value: 'expirando', label: 'Expirando' },
  { value: 'revogada', label: 'Revogada' }
];

export function HomePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dominios = useMemo(() => getDominios(), []);

  const ambienteOptions = useMemo(
    () => [{ value: 'todos', label: 'Todos os ambientes' }, ...dominios.ambientes],
    [dominios.ambientes]
  );

  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [simulateError, setSimulateError] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [ambienteFilter, setAmbienteFilter] = useState('todos');
  const [statusFilter, setStatusFilter] = useState('todos');

  const [banner, setBanner] = useState(null);
  const [keyToDelete, setKeyToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (location.state?.feedback) {
      setBanner(location.state.feedback);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate]);

  const loadKeys = useCallback(async (forceError = simulateError) => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchKeys({ simulateError: forceError });
      setKeys(data);
    } catch (err) {
      setLoadError(err.message || 'Erro ao carregar dados.');
    } finally {
      setLoading(false);
    }
  }, [simulateError]);

  useEffect(() => {
    loadKeys(simulateError);
  }, [loadKeys, simulateError]);

  const filteredKeys = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return keys.filter((item) => {
      const matchesQuery =
        !query ||
        item.descricao.toLowerCase().includes(query) ||
        item.fiscalId.includes(query.replace(/\D/g, '') || query) ||
        item.clientId.toLowerCase().includes(query);

      const matchesAmbiente =
        ambienteFilter === 'todos' || item.ambiente === ambienteFilter;
      const matchesStatus =
        statusFilter === 'todos' || item.status === statusFilter;

      return matchesQuery && matchesAmbiente && matchesStatus;
    });
  }, [keys, searchTerm, ambienteFilter, statusFilter]);

  const summary = useMemo(() => {
    return keys.reduce(
      (acc, item) => {
        if (item.status === 'ativa') acc.ativas += 1;
        if (item.status === 'expirando') acc.expirando += 1;
        if (item.status === 'revogada') acc.revogadas += 1;
        return acc;
      },
      { ativas: 0, expirando: 0, revogadas: 0 }
    );
  }, [keys]);

  const handleConfirmDelete = async () => {
    if (!keyToDelete) {
      return;
    }
    setDeleting(true);
    try {
      await deleteKey(keyToDelete.id);
      setKeys((prev) => prev.filter((item) => item.id !== keyToDelete.id));
      setBanner({
        variant: 'success',
        message: `Par de chaves "${keyToDelete.descricao}" excluido com sucesso.`
      });
      setKeyToDelete(null);
    } catch (err) {
      setBanner({
        variant: 'error',
        message: err.message || 'Nao foi possivel excluir o par de chaves.'
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setAmbienteFilter('todos');
    setStatusFilter('todos');
  };

  const handleResetDemo = async () => {
    setLoading(true);
    setSimulateError(false);
    setLoadError('');
    try {
      const fresh = await resetDemoData();
      setKeys(fresh.chaves);
      handleClearFilters();
      setBanner({
        variant: 'info',
        message: 'Dados iniciais restaurados a partir dos arquivos JSON locais.'
      });
    } finally {
      setLoading(false);
    }
  };

  const hasActiveFilters =
    Boolean(searchTerm.trim()) || ambienteFilter !== 'todos' || statusFilter !== 'todos';

  return (
    <div>
      <section className="home-hero">
        <div className="home-hero__main">
          <h1 className="home-hero__title">Chaves de acesso</h1>
          <p className="home-hero__subtitle">
            Gerencie pares Client-Id e Client-Secret para autenticacao de sistemas terceiros na API publica do Portal Unico SISCOMEX.
          </p>
          <ActionButton
            variant="primary"
            onClick={() => navigate('/chaves/nova')}
          >
            <PlusIcon size="sm" />
            <span>Cadastrar chave</span>
          </ActionButton>
        </div>

        <aside className="home-hero__summary" aria-label="Resumo operacional">
          <p className="home-hero__metric-label">Chaves ativas em operacao</p>
          <p className="home-hero__metric-value">{summary.ativas}</p>
          <p className="home-hero__breakdown">
            <span>{summary.expirando} expirando em breve</span>
            <span>
              {summary.revogadas === 1 ? '1 revogada' : `${summary.revogadas} revogadas`}
            </span>
            <span>
              {keys.length === 1 ? '1 cadastrada' : `${keys.length} cadastradas`}
            </span>
          </p>
        </aside>
      </section>

      <div className="home-stack">
        {banner && (
          <FeedbackBanner
            variant={banner.variant}
            message={banner.message}
            onDismiss={() => setBanner(null)}
          />
        )}

        <section className="home-toolbar" aria-label="Busca e filtros">
          <SearchBar
            value={searchTerm}
            onChange={setSearchTerm}
            onClear={() => setSearchTerm('')}
          />

          <div className="home-toolbar__filters">
            <CustomSelect
              label="Ambiente"
              options={ambienteOptions}
              value={ambienteFilter}
              onChange={setAmbienteFilter}
            />
            <CustomSelect
              label="Status"
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={setStatusFilter}
            />
          </div>

          <div className="home-toolbar__actions">
            <p className="home-toolbar__count">
              {filteredKeys.length === 1
                ? '1 chave exibida'
                : `${filteredKeys.length} chaves exibidas`}
            </p>
            <Tooltip text="Alternar simulacao de erro de rede na leitura do JSON">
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

        {loading && <LoadingState label="Consultando chaves de acesso no JSON local..." />}

        {!loading && loadError && (
          <FeedbackBanner
            variant="error"
            title="Erro ao carregar dados"
            message={loadError}
            actionLabel="Tentar novamente"
            onAction={() => {
              setSimulateError(false);
              loadKeys(false);
            }}
          />
        )}

        {!loading && !loadError && filteredKeys.length === 0 && (
          <div className="home-empty" role="status">
            <h2 className="home-empty__title">Nenhum item encontrado</h2>
            <p className="home-empty__text">
              {hasActiveFilters
                ? 'Nenhuma chave corresponde aos termos ou filtros selecionados.'
                : 'Nao ha pares de chaves cadastrados no armazenamento local.'}
            </p>
            <div className="home-empty__actions">
              {hasActiveFilters && (
                <ActionButton variant="secondary" onClick={handleClearFilters}>
                  Limpar filtros
                </ActionButton>
              )}
              {!hasActiveFilters && (
                <ActionButton variant="secondary" onClick={handleResetDemo}>
                  <RefreshIcon size="sm" />
                  <span>Restaurar dados iniciais</span>
                </ActionButton>
              )}
              <ActionButton variant="primary" onClick={() => navigate('/chaves/nova')}>
                Cadastrar chave
              </ActionButton>
            </div>
          </div>
        )}

        {!loading && !loadError && filteredKeys.length > 0 && (
          <section className="home-grid" aria-label="Lista de chaves de acesso">
            {filteredKeys.map((item) => (
              <KeyCard
                key={item.id}
                item={item}
                onOpenDetail={(id) => navigate(`/chaves/${id}`)}
                onRequestDelete={(target) => setKeyToDelete(target)}
              />
            ))}
          </section>
        )}
      </div>

      <ConfirmModal
        open={Boolean(keyToDelete)}
        title="Excluir par de chaves"
        description={
          keyToDelete
            ? `Tem certeza que deseja excluir "${keyToDelete.descricao}"? Esta acao remove o registro do armazenamento local.`
            : ''
        }
        confirmLabel="Excluir chave"
        cancelLabel="Cancelar"
        confirmVariant="destructive"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setKeyToDelete(null)}
      />
    </div>
  );
}
