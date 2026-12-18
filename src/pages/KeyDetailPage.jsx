import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ActionButton } from '../components/ActionButton';
import { AuthHistoryRow } from '../components/AuthHistoryRow';
import { ConfirmModal } from '../components/ConfirmModal';
import { CustomSelect } from '../components/CustomSelect';
import { FeedbackBanner } from '../components/FeedbackBanner';
import { CopyIcon, InfoIcon, KeyIcon, ShieldIcon } from '../components/Icons';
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
  const dominios = getDominios();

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

  async function loadDetail() {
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
  }

  useEffect(() => {
    loadDetail();
  }, [id]);

  async function handleAuthenticate(event) {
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
          message: `Autenticação simulada concluída (HTTP 200) para o perfil ${selectedRole}.`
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
        message: err.message || 'Erro ao executar simulação de autenticação.'
      });
    } finally {
      setAuthenticating(false);
    }
  }

  async function handleCopyToken() {
    if (!tokenResult?.fullToken) return;
    try {
      await navigator.clipboard.writeText(tokenResult.fullToken);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  async function handleConfirmModal() {
    if (!item || !modalMode) return;
    setMutating(true);
    try {
      if (modalMode === 'revoke') {
        const updated = await revokeKey(item.id);
        setItem(updated);
        setBanner({
          variant: 'warning',
          message: 'Par de chaves revogado localmente. Novas autenticações retornarão PLAT-ER8008.'
        });
        setModalMode(null);
      } else if (modalMode === 'delete') {
        await deleteKey(item.id);
        navigate('/', {
          state: {
            feedback: {
              variant: 'success',
              message: `Par de chaves "${item.descricao}" excluído com sucesso.`
            }
          }
        });
      }
    } catch (err) {
      setBanner({
        variant: 'error',
        message: err.message || 'Não foi possível concluir a operação.'
      });
    } finally {
      setMutating(false);
    }
  }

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
        title="Chave não encontrada"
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
            Editar
          </ActionButton>
          {item.status !== 'revogada' && (
            <ActionButton
              variant="destructive"
              subtle
              onClick={() => setModalMode('revoke')}
            >
              Revogar chave
            </ActionButton>
          )}
          <ActionButton
            variant="destructive"
            subtle
            onClick={() => setModalMode('delete')}
          >
            Excluir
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
                  <Tooltip text="Por segurança, o Client-Secret completo nunca é retornado nas consultas.">
                    <span
                      className="detail-secret-hint"
                      tabIndex={0}
                      aria-label="Informação sobre mascaramento"
                    >
                      <InfoIcon size="sm" />
                    </span>
                  </Tooltip>
                </span>
              </dd>
            </div>
            <div className="detail-list__item">
              <dt>Perfil Role-Type padrão</dt>
              <dd className="mono">{item.roleTypePadrao}</dd>
            </div>
            <div className="detail-list__item">
              <dt>Endpoint alvo</dt>
              <dd className="mono">{endpointUrl}</dd>
            </div>
            <div className="detail-list__item">
              <dt>Data de emissão</dt>
              <dd>{formatShortDate(item.criadaEm)}</dd>
            </div>
            <div className="detail-list__item">
              <dt>Expiração</dt>
              <dd>{formatShortDate(item.expiraEm)}</dd>
            </div>
            <div className="detail-list__item">
              <dt>Última autenticação</dt>
              <dd>{formatDateTime(item.ultimoUso)}</dd>
            </div>
          </dl>
        </section>

        <section className="detail-card" aria-label="Simulador de autenticação">
          <h2 className="detail-card__title">
            <ShieldIcon />
            <span>Simulador de autenticação</span>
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
              Testar autenticação no Portal Único
            </ActionButton>
          </form>

          {tokenResult?.fullToken && (
            <div className="detail-token-box">
              <p className="detail-token-box__label">
                Header X-CSRF-Token retornado (expira em 60 min)
              </p>
              <p className="detail-token-box__value">{tokenResult.fullToken}</p>
              <div>
                <Tooltip text="Copiar token simulado para a área de transferência">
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

      <section className="detail-history" aria-label="Histórico desta chave">
        <h2 className="detail-history__title">Histórico recente desta chave</h2>
        {history.length === 0 ? (
          <p className="detail-history__empty">
            Nenhuma tentativa de autenticação registrada para esta chave.
          </p>
        ) : (
          <div className="detail-history__list">
            {history.map((entry) => (
              <AuthHistoryRow key={entry.id} entry={entry} />
            ))}
          </div>
        )}
      </section>

      <ConfirmModal
        open={Boolean(modalMode)}
        title={modalMode === 'revoke' ? 'Revogar par de chaves' : 'Excluir par de chaves'}
        description={
          modalMode === 'revoke'
            ? `Deseja revogar "${item.descricao}"? A chave permanecerá no histórico como revogada.`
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
