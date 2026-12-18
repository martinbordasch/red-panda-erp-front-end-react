import { useEffect, useId, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ActionButton } from '../components/ActionButton';
import { CustomSelect } from '../components/CustomSelect';
import { FeedbackBanner } from '../components/FeedbackBanner';
import { EyeIcon, EyeOffIcon, InfoIcon } from '../components/Icons';
import { LoadingState } from '../components/LoadingState';
import { Tooltip } from '../components/Tooltip';
import {
  createKey,
  fetchKeyById,
  getDominios,
  updateKey
} from '../services/siscomexMockService';
import './KeyFormPage.css';

export function KeyFormPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const dominios = useMemo(() => getDominios(), []);

  const descId = useId();
  const fiscalIdField = useId();
  const clientIdField = useId();
  const clientSecretField = useId();

  const [loadingInitial, setLoadingInitial] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [showSecret, setShowSecret] = useState(false);

  const [form, setForm] = useState({
    descricao: '',
    fiscalId: '',
    ambiente: 'validacao',
    roleTypePadrao: 'IMPEXP',
    validadeDias: '365',
    clientId: '',
    clientSecret: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isEdit) {
      setLoadingInitial(false);
      return;
    }

    let active = true;
    setLoadingInitial(true);
    fetchKeyById(id)
      .then((found) => {
        if (!active) return;
        if (!found) {
          setSubmitError(`Chave "${id}" nao encontrada para edicao.`);
          return;
        }
        setForm({
          descricao: found.descricao,
          fiscalId: found.fiscalId,
          ambiente: found.ambiente,
          roleTypePadrao: found.roleTypePadrao,
          validadeDias: '',
          clientId: found.clientId,
          clientSecret: ''
        });
      })
      .catch((err) => {
        if (active) {
          setSubmitError(err.message || 'Erro ao carregar dados da chave.');
        }
      })
      .finally(() => {
        if (active) {
          setLoadingInitial(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id, isEdit, location.pathname]);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (submitError) {
      setSubmitError('');
    }
  };

  const validate = () => {
    const next = {};
    if (form.descricao.trim().length < 4) {
      next.descricao = 'Informe uma identificacao com pelo menos 4 caracteres.';
    }

    const digits = form.fiscalId.replace(/\D/g, '');
    if (digits.length !== 8 && digits.length !== 11) {
      next.fiscalId = 'Informe 8 digitos (CNPJ raiz) ou 11 digitos (CPF).';
    }

    if (!form.ambiente) {
      next.ambiente = 'Selecione o ambiente do Portal Unico.';
    }

    if (!form.roleTypePadrao) {
      next.roleTypePadrao = 'Selecione o perfil Role-Type padrao.';
    }

    if (form.clientId.trim().length < 6) {
      next.clientId = 'Informe o Client-Id gerado no Portal Unico (minimo 6 caracteres).';
    }

    if (!isEdit && form.clientSecret.trim().length < 8) {
      next.clientSecret = 'Informe o Client-Secret com pelo menos 8 caracteres.';
    } else if (isEdit && form.clientSecret.trim() && form.clientSecret.trim().length < 8) {
      next.clientSecret = 'Se desejar alterar o segredo, informe pelo menos 8 caracteres.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) {
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    try {
      if (isEdit) {
        await updateKey(id, form);
        navigate(`/chaves/${id}`, {
          state: {
            feedback: {
              variant: 'success',
              message: `Par de chaves "${form.descricao.trim()}" atualizado com sucesso.`
            }
          }
        });
      } else {
        await createKey(form);
        navigate('/', {
          state: {
            feedback: {
              variant: 'success',
              message: `Par de chaves "${form.descricao.trim()}" cadastrado no ambiente ${form.ambiente}.`
            }
          }
        });
      }
    } catch (err) {
      setSubmitError(err.message || 'Nao foi possivel salvar os dados.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingInitial) {
    return <LoadingState label="Carregando dados para edicao..." />;
  }

  return (
    <div className="form-page">
      <header className="form-page__header">
        <h1 className="form-page__title">
          {isEdit ? 'Editar par de chaves' : 'Cadastrar par de chaves'}
        </h1>
        <p className="form-page__subtitle">
          {isEdit
            ? 'Atualize os dados operacionais ou rotacione o Client-Secret armazenado localmente.'
            : 'Registre as credenciais geradas via certificado digital no Portal Unico SISCOMEX.'}
        </p>
      </header>

      {submitError && (
        <div className="form-page__banner">
          <FeedbackBanner
            variant="error"
            title="Falha ao salvar"
            message={submitError}
            onDismiss={() => setSubmitError('')}
          />
        </div>
      )}

      <form className="form-page__card" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor={descId} className="form-field__label">
            Identificacao da unidade ou despachante
          </label>
          <input
            id={descId}
            type="text"
            className="form-field__input"
            value={form.descricao}
            onChange={(e) => updateField('descricao', e.target.value)}
            aria-invalid={errors.descricao ? 'true' : undefined}
          />
          {errors.descricao && (
            <p className="form-field__error" role="alert">
              {errors.descricao}
            </p>
          )}
        </div>

        <div className="form-page__row">
          <div className="form-field">
            <label htmlFor={fiscalIdField} className="form-field__label">
              CNPJ raiz ou CPF
            </label>
            <input
              id={fiscalIdField}
              type="text"
              inputMode="numeric"
              className="form-field__input mono"
              value={form.fiscalId}
              onChange={(e) => updateField('fiscalId', e.target.value)}
              placeholder="12345678 ou 12345678901"
              aria-invalid={errors.fiscalId ? 'true' : undefined}
            />
            <p className="form-field__hint">
              Informe 8 digitos para CNPJ raiz ou 11 digitos para CPF.
            </p>
            {errors.fiscalId && (
              <p className="form-field__error" role="alert">
                {errors.fiscalId}
              </p>
            )}
          </div>

          <CustomSelect
            label="Ambiente SISCOMEX"
            options={dominios.ambientes}
            value={form.ambiente}
            onChange={(val) => updateField('ambiente', val)}
            error={errors.ambiente}
          />
        </div>

        <div className="form-page__row">
          <CustomSelect
            label="Perfil Role-Type padrao"
            options={dominios.roleTypes}
            value={form.roleTypePadrao}
            onChange={(val) => updateField('roleTypePadrao', val)}
            error={errors.roleTypePadrao}
          />

          <CustomSelect
            label={isEdit ? 'Estender validade (opcional)' : 'Validade do par de chaves'}
            options={dominios.validades}
            value={form.validadeDias}
            onChange={(val) => updateField('validadeDias', val)}
            placeholder={isEdit ? 'Manter data atual' : 'Selecione a validade'}
          />
        </div>

        <div className="form-page__row">
          <div className="form-field">
            <label htmlFor={clientIdField} className="form-field__label">
              Client-Id
            </label>
            <input
              id={clientIdField}
              type="text"
              className="form-field__input mono"
              value={form.clientId}
              onChange={(e) => updateField('clientId', e.target.value)}
              placeholder="rp_val_00000000"
              aria-invalid={errors.clientId ? 'true' : undefined}
            />
            {errors.clientId && (
              <p className="form-field__error" role="alert">
                {errors.clientId}
              </p>
            )}
          </div>

          <div className="form-field">
            <div className="form-field__label-row">
              <label htmlFor={clientSecretField} className="form-field__label">
                {isEdit ? 'Novo Client-Secret (opcional)' : 'Client-Secret'}
              </label>
              <Tooltip text="O segredo e mascarado apos o salvamento e nunca e exposto nas listagens.">
                <span tabIndex={0} aria-label="Politica de mascaramento do Client-Secret">
                  <InfoIcon size="sm" />
                </span>
              </Tooltip>
            </div>
            <div className="form-field__input-wrap">
              <input
                id={clientSecretField}
                type={showSecret ? 'text' : 'password'}
                className="form-field__input form-field__input--with-toggle mono"
                value={form.clientSecret}
                onChange={(e) => updateField('clientSecret', e.target.value)}
                aria-invalid={errors.clientSecret ? 'true' : undefined}
              />
              <button
                type="button"
                className="form-field__toggle"
                onClick={() => setShowSecret((prev) => !prev)}
                aria-label={showSecret ? 'Ocultar Client-Secret' : 'Mostrar Client-Secret'}
              >
                {showSecret ? <EyeOffIcon size="sm" /> : <EyeIcon size="sm" />}
              </button>
            </div>
            {errors.clientSecret && (
              <p className="form-field__error" role="alert">
                {errors.clientSecret}
              </p>
            )}
          </div>
        </div>

        <div className="form-page__actions">
          <ActionButton
            variant="secondary"
            onClick={() => navigate(isEdit ? `/chaves/${id}` : '/')}
            disabled={submitting}
          >
            Cancelar
          </ActionButton>
          <ActionButton type="submit" variant="primary" loading={submitting}>
            {isEdit ? 'Salvar alteracoes' : 'Salvar par de chaves'}
          </ActionButton>
        </div>
      </form>
    </div>
  );
}
