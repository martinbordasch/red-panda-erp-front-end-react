import { useEffect, useId, useRef, useState } from 'react';
import { CheckIcon, ChevronDownIcon } from './Icons';
import './CustomSelect.css';

export function CustomSelect({
  label,
  options,
  value,
  onChange,
  placeholder = 'Selecione uma opcao',
  disabled = false,
  error = '',
  id = ''
}) {
  const generatedId = useId();
  const triggerId = id || `select-trigger-${generatedId}`;
  const labelId = `select-label-${generatedId}`;
  const listboxId = `select-list-${generatedId}`;
  const errorId = `select-error-${generatedId}`;

  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const [open, setOpen] = useState(false);

  const selectedIndex = options.findIndex((opt) => opt.value === value);
  const [activeIndex, setActiveIndex] = useState(selectedIndex >= 0 ? selectedIndex : 0);

  useEffect(() => {
    const idx = options.findIndex((opt) => opt.value === value);
    if (idx >= 0) {
      setActiveIndex(idx);
    }
  }, [value, options]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [open]);

  const selectedOption = options.find((opt) => opt.value === value);

  const commitSelection = (index) => {
    const chosen = options[index];
    if (!chosen) {
      return;
    }
    onChange(chosen.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (event) => {
    if (disabled || options.length === 0) {
      return;
    }

    if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      setActiveIndex((prev) => (prev + 1) % options.length);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      return;
    }

    if (event.key === 'Home' && open) {
      event.preventDefault();
      setActiveIndex(0);
      return;
    }

    if (event.key === 'End' && open) {
      event.preventDefault();
      setActiveIndex(options.length - 1);
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
      } else {
        commitSelection(activeIndex);
      }
      return;
    }

    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const char = event.key.toLowerCase();
      const start = (activeIndex + 1) % options.length;
      const ordered = [...options.slice(start), ...options.slice(0, start)];
      const match = ordered.find((opt) => opt.label.toLowerCase().startsWith(char));
      if (match) {
        const matchIndex = options.indexOf(match);
        setActiveIndex(matchIndex);
        if (!open) {
          onChange(match.value);
        }
      }
    }
  };

  return (
    <div className="custom-select" ref={containerRef}>
      <label id={labelId} htmlFor={triggerId} className="custom-select__label">
        {label}
      </label>

      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-labelledby={labelId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : undefined}
        aria-activedescendant={open && options[activeIndex] ? `${listboxId}-${activeIndex}` : undefined}
        disabled={disabled}
        className="custom-select__trigger"
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
      >
        <span
          className={`custom-select__value ${!selectedOption ? 'custom-select__value--placeholder' : ''}`.trim()}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDownIcon
          size="sm"
          className={`custom-select__chevron ${open ? 'custom-select__chevron--open' : ''}`.trim()}
        />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          className="custom-select__listbox"
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isActive = index === activeIndex;
            return (
              <li
                key={option.value}
                id={`${listboxId}-${index}`}
                role="option"
                aria-selected={isSelected}
                className={[
                  'custom-select__option',
                  isActive ? 'custom-select__option--active' : '',
                  isSelected ? 'custom-select__option--selected' : ''
                ]
                  .filter(Boolean)
                  .join(' ')}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  commitSelection(index);
                }}
              >
                <span>{option.label}</span>
                {isSelected && <CheckIcon size="sm" />}
              </li>
            );
          })}
        </ul>
      )}

      {error && (
        <p id={errorId} className="custom-select__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
