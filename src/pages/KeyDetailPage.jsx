import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ActionButton } from '../components/ActionButton';
import { AuthHistoryRow } from '../components/AuthHistoryRow';
import { ConfirmModal } from '../components/ConfirmModal';
import { CustomSelect } from '../components/CustomSelect';
import { FeedbackBanner } from '../components/FeedbackBanner';
import {
  CopyIcon,
  EditIcon,
  InfoIcon,
  KeyIcon,
  ShieldIcon,
  TrashIcon
} from '../components/Icons';
import { LoadingState } from '../components/LoadingState';
import { StatusBadge } from '../components/StatusBadge';
import { Tooltip } from '../components/Tooltip';
import {
  authenticateWithKey,
  deleteKey,
  fetchAuthHistory,
  fetchKeyById,
  getDominios,
  revokeKey
} from '../services/siscomexMockService';
import {
  formatDateTime,
  formatFiscalId,
  formatShortDate,
  getAmbienteBaseUrl,
  getAmbienteLabel,
  getStatusLabel
} from '../utils/formatters';
import './KeyDetailPage.css';

function getStatusVariant(status) {
  if (status === 'ativa') return 'success';
  if (status === 'expirando') return 'warning';
  return 'danger';
}

export function KeyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const dominios = useMemo(() => getDominios(), []);

  const [item, setItem] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [selectedRole, setSelectedRole] = useState('IMPEXP');
  const [authenticating, setAuthenticating] = useState(false);
  const [tokenResult, setTokenResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const [banner, setBanner] = useState(null);
  const [modalMode, setModalMode] = useState(null);
  const [mutating, setMutating] = useState(false);

  useEffect(() => {
    if (location.state?.feedback) {
      setBanner(location.state.feedback);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate]);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [foundKey, keyLogs] = await Promise.all([
        fetchKeyById(id),
        fetchAuthHistory({ chaveId: id })
      ]);
      setItem(foundKey);
      setHistory(keyLogs);
      if (foundKey) {
        setSelectedRole(foundKey.roleTypePadrao);
      }
    } catch (err) {
      setLoadError(err.message || 'Erro ao carregar dados da chave.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleAuthenticate = async (event) => {
    event.preventDefault();
    if (!item) return;
    setAuthenticating(true);
    setTokenResult(null);
    setCopied(false);

    try {
      const result = await authenticateWithKey({
        chaveId: item.id,
        roleType: selectedRole
      });
      setHistory((prev) => [result, ...prev]);
      if (result.resultado === 'sucesso') {
        setTokenResult(result);
        setItem((prev) => (prev ? { ...prev, ultimoUso: result.dataHora } : prev));
        setBanner({
          variant: 'success',
          message: `Autenticacao simulada concluida (HTTP 200) para o perfil ${selectedRole}.`
        });
      } else {
        setBanner({
          variant: 'error',
          title: `Falha ${result.codigoErro}`,
          message: result.mensagem
        });
      }
    } catch (err) {
      setBanner({
        variant: 'error',
        message: err.message || 'Erro ao executar simulacao de autenticacao.'
      });
    } finally {
      setAuthenticating(false);
    }
  };

  const handleCopyToken = async () => {
    if (!tokenResult?.fullToken) return;
    try {
      await navigator.clipboard.writeText(tokenResult.fullToken);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleConfirmModal = async () => {
    if (!item || !modalMode) return;
    setMutating(true);
    try {
      if (modalMode === 'revoke') {
        const updated = await revokeKey(item.id);
        setItem(updated);
        setBanner({
          variant: 'warning',
          message: 'Par de chaves revogado localmente. Novas autenticacoes retornarao PLAT-ER8008.'
        });
        setModalMode(null);
      } else if (modalMode === 'delete') {
        await deleteKey(item.id);
        navigate('/', {
          state: {
            feedback: {
              variant: 'success',
              message: `Par de chaves "${item.descricao}" excluido com sucesso.`
            }
          }
        });
      }
    } catch (err) {
      setBanner({
        variant: 'error',
        message: err.message || 'Nao foi possivel concluir a operacao.'
      });
    } finally {
      setMutating(false);
    }
  };

  if (loading) {
    return <LoadingState label="Carregando detalhes da chave..." />;
  }

  if (loadError) {
    return (
      <FeedbackBanner
        variant="error"
        title="Erro ao carregar dados"
        message={loadError}
        actionLabel="Tentar novamente"
        onAction={loadDetail}
      />
    );
  }

  if (!item) {
    return (
      <FeedbackBanner
        variant="error"
        title="Chave nao encontrada"
        message={`Nenhum par de chaves encontrado para o identificador "${id}".`}
        actionLabel="Voltar ao painel"
        onAction={() => navigate('/')}
      />
    );
  }

  const endpointUrl = `${getAmbienteBaseUrl(item.ambiente)}api/autenticar/chave-acesso`;

  return (
    <div>
      <header className="detail-top">
        <div className="detail-top__heading">
          <div className="detail-top__title-row">
            <h1 className="detail-top__title">{item.descricao}</h1>
            <StatusBadge
              variant={getStatusVariant(item.status)}
              label={getStatusLabel(item.status)}
            />
          </div>
          <p className="detail-top__subtitle">
            {item.tipoDocumento} {formatFiscalId(item.fiscalId)} em {getAmbienteLabel(item.ambiente)}
          </p>
        </div>

        <div className="detail-top__actions">
          <ActionButton variant="ghost" onClick={() => navigate('/')}>
            Voltar ao painel
          </ActionButton>
          <ActionButton
            variant="secondary"
            onClick={() => navigate(`/chaves/${item.id}/editar`)}
          >
            <EditIcon size="sm" />
            <span>Editar</span>
          </ActionButton>
          {item.status !== 'revogada' && (
            <ActionButton
              variant="destructive"
              onClick={() => setModalMode('revoke')}
            >
              Revogar chave
            </ActionButton>
          )}
          <ActionButton
            variant="destructive"
            onClick={() => setModalMode('delete')}
          >
            <TrashIcon size="sm" />
            <span>Excluir</span>
          </ActionButton>
        </div>
      </header>

      {banner && (
        <div className="detail-banner">
          <FeedbackBanner
            variant={banner.variant}
            title={banner.title}
            message={banner.message}
            onDismiss={() => setBanner(null)}
          />
        </div>
      )}

      <div className="detail-grid">
        <section className="detail-card" aria-label="Metadados do par de chaves">
          <h2 className="detail-card__title">
            <KeyIcon />
            <span>Credenciais e metadados</span>
          </h2>

          <dl className="detail-list">
            <div className="detail-list__item">
              <dt>Documento fiscal</dt>
              <dd className="mono">
                {item.tipoDocumento}: {formatFiscalId(item.fiscalId)}
              </dd>
            </div>
            <div className="detail-list__item">
              <dt>Ambiente</dt>
              <dd>{getAmbienteLabel(item.ambiente)}</dd>
            </div>
            <div className="detail-list__item">
              <dt>Client-Id</dt>
              <dd className="mono">{item.clientId}</dd>
            </div>
            <div className="detail-list__item">
              <dt>Client-Secret</dt>
              <dd>
                <span className="detail-secret-row">
                  <span className="mono">{item.clientSecretMask}</span>
                  <Tooltip text="Por seguranca, o Client-Secret completo nunca e retornado nas consultas.">
                    <span className="detail-secret-hint" tabIndex={0} aria-label="Informacao sobre mascaramento">
                      <InfoIcon size="sm" />
                    </span>
                  </Tooltip>
                </span>
              </dd>
            </div>
            <div className="detail-list__item">
              <dt>Perfil Role-Type padrao</dt>
              <dd className="mono">{item.roleTypePadrao}</dd>
            </div>
            <div className="detail-list__item">
              <dt>Endpoint alvo</dt>
              <dd className="mono">{endpointUrl}</dd>
            </div>
            <div className="detail-list__item">
              <dt>Data de emissao</dt>
              <dd>{formatShortDate(item.criadaEm)}</dd>
            </div>
            <div className="detail-list__item">
              <dt>Expiracao</dt>
              <dd>{formatShortDate(item.expiraEm)}</dd>
            </div>
            <div className="detail-list__item">
              <dt>Ultima autenticacao</dt>
              <dd>{formatDateTime(item.ultimoUso)}</dd>
            </div>
          </dl>
        </section>

        <section className="detail-card" aria-label="Simulador de autenticacao">
          <h2 className="detail-card__title">
            <ShieldIcon />
            <span>Simulador de autenticacao</span>
          </h2>

          <form className="detail-auth-form" onSubmit={handleAuthenticate}>
            <CustomSelect
              label="Header Role-Type"
              options={dominios.roleTypes}
              value={selectedRole}
              onChange={setSelectedRole}
            />

            <ActionButton
              type="submit"
              variant="primary"
              loading={authenticating}
              fullWidth
            >
              Testar autenticacao no Portal Unico
            </ActionButton>
          </form>

          {tokenResult?.fullToken && (
            <div className="detail-token-box">
              <p className="detail-token-box__label">
                Header X-CSRF-Token retornado (expira em 60 min)
              </p>
              <p className="detail-token-box__value">{tokenResult.fullToken}</p>
              <div>
                <Tooltip text="Copiar token simulado para a area de transferencia">
                  <ActionButton variant="secondary" size="sm" onClick={handleCopyToken}>
                    <CopyIcon size="sm" />
                    <span>{copied ? 'Token copiado' : 'Copiar token'}</span>
                  </ActionButton>
                </Tooltip>
              </div>
            </div>
          )}
        </section>
      </div>

      <section className="detail-history" aria-label="Historico desta chave">
        <h2 className="detail-history__title">Historico recente desta chave</h2>
        {history.length === 0 ? (
          <p className="detail-history__empty">
            Nenhuma tentativa de autenticacao registrada para esta chave.
          </p>
        ) : (
          history.map((entry) => <AuthHistoryRow key={entry.id} entry={entry} />)
        )}
      </section>

      <ConfirmModal
        open={Boolean(modalMode)}
        title={modalMode === 'revoke' ? 'Revogar par de chaves' : 'Excluir par de chaves'}
        description={
          modalMode === 'revoke'
            ? `Deseja revogar "${item.descricao}"? A chave permanecera no historico como revogada.`
            : `Deseja excluir "${item.descricao}" permanentemente do armazenamento local?`
        }
        confirmLabel={modalMode === 'revoke' ? 'Revogar chave' : 'Excluir chave'}
        cancelLabel="Cancelar"
        confirmVariant="destructive"
        loading={mutating}
        onConfirm={handleConfirmModal}
        onCancel={() => setModalMode(null)}
      />
    </div>
  );
}
