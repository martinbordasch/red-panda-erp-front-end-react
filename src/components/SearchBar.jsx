import { useId } from 'react';
import { ActionButton } from './ActionButton';
import { CloseIcon, SearchIcon } from './Icons';
import './SearchBar.css';

export function SearchBar({
  value,
  onChange,
  onSubmit,
  onClear,
  placeholder = 'Buscar por CNPJ, CPF, descricao ou Client-Id',
  label = 'Buscar registros',
  buttonLabel = 'Buscar'
}) {
  const inputId = useId();

  const handleSubmit = (event) => {
    event.preventDefault();
    if (typeof onSubmit === 'function') {
      onSubmit(value);
    }
  };

  return (
    <form className="search-bar" role="search" onSubmit={handleSubmit}>
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <div className="search-bar__field">
        <SearchIcon size="sm" className="search-bar__icon" />
        <input
          id={inputId}
          type="search"
          className="search-bar__input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
        {value && (
          <button
            type="button"
            className="search-bar__clear"
            onClick={onClear}
            aria-label="Limpar busca"
          >
            <CloseIcon size="sm" />
          </button>
        )}
      </div>
      <ActionButton type="submit" variant="secondary">
        {buttonLabel}
      </ActionButton>
    </form>
  );
}
