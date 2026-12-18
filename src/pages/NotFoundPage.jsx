import { useLocation, useNavigate } from 'react-router-dom';
import { ActionButton } from '../components/ActionButton';
import './NotFoundPage.css';

export function NotFoundPage() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <section className="not-found" aria-labelledby="not-found-title">
      <p className="not-found__code">404</p>
      <h1 id="not-found-title" className="not-found__title">
        Pagina nao encontrada
      </h1>
      <p className="not-found__text">
        A rota solicitada nao existe nesta aplicacao:
      </p>
      <code className="not-found__path">{location.pathname}</code>

      <div className="not-found__actions">
        <ActionButton variant="primary" onClick={() => navigate('/')}>
          Voltar ao painel
        </ActionButton>
        <ActionButton variant="secondary" onClick={() => navigate(-1)}>
          Pagina anterior
        </ActionButton>
      </div>
    </section>
  );
}
