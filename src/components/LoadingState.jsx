import './LoadingState.css';

export function LoadingState({ label = 'Carregando dados...' }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <span className="loading-state__spinner" aria-hidden="true" />
      <p className="loading-state__label">{label}</p>
    </div>
  );
}
