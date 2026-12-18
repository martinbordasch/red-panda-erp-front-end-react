import { useState } from 'react';
import './Tooltip.css';

export function Tooltip({ text, position = 'top', align = 'center', children }) {
  const [visible, setVisible] = useState(false);

  if (!text) {
    return children;
  }

  const classes = [
    'tooltip-bubble',
    position === 'bottom' ? 'tooltip-bubble--bottom' : '',
    align === 'right' ? 'tooltip-bubble--right' : ''
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span
      className="tooltip-wrapper"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          setVisible(false);
        }
      }}
    >
      {children}
      {visible && (
        <span role="tooltip" className={classes}>
          {text}
        </span>
      )}
    </span>
  );
}
