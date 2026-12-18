import { cloneElement, isValidElement, useId, useState } from 'react';
import './Tooltip.css';

export function Tooltip({ text, position = 'top', children }) {
  const [visible, setVisible] = useState(false);
  const tooltipId = useId();

  if (!text || !isValidElement(children)) {
    return children;
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      setVisible(false);
    }
    if (typeof children.props.onKeyDown === 'function') {
      children.props.onKeyDown(event);
    }
  };

  const trigger = cloneElement(children, {
    'aria-describedby': visible ? tooltipId : children.props['aria-describedby'],
    onMouseEnter: (e) => {
      setVisible(true);
      if (typeof children.props.onMouseEnter === 'function') {
        children.props.onMouseEnter(e);
      }
    },
    onMouseLeave: (e) => {
      setVisible(false);
      if (typeof children.props.onMouseLeave === 'function') {
        children.props.onMouseLeave(e);
      }
    },
    onFocus: (e) => {
      setVisible(true);
      if (typeof children.props.onFocus === 'function') {
        children.props.onFocus(e);
      }
    },
    onBlur: (e) => {
      setVisible(false);
      if (typeof children.props.onBlur === 'function') {
        children.props.onBlur(e);
      }
    },
    onKeyDown: handleKeyDown
  });

  return (
    <span className="tooltip-wrapper">
      {trigger}
      {visible && (
        <span
          id={tooltipId}
          role="tooltip"
          className={`tooltip-bubble ${position === 'bottom' ? 'tooltip-bubble--bottom' : ''}`.trim()}
        >
          {text}
        </span>
      )}
    </span>
  );
}
