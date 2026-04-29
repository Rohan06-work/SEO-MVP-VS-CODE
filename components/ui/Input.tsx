import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  required?: boolean;
  error?: string;
  helperText?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  required = false,
  error,
  helperText,
  className = '',
  ...props
}) => {
  return (
    <div className="form-group">
      {label && (
        <label className={required ? 'required' : ''}>
          {label}
        </label>
      )}
      <input
        {...props}
        className={className}
        aria-invalid={!!error}
        aria-describedby={error ? `${props.name}-error` : undefined}
      />
      {error && (
        <span id={`${props.name}-error`} className="form-message error" role="alert">
          {error}
        </span>
      )}
      {helperText && !error && (
        <span className="form-helper-text">
          {helperText}
        </span>
      )}
    </div>
  );
};

export default Input;
