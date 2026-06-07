import React from 'react'

export function Input({ label, error, hint, required, className = '', ...props }) {
  return (
    <div className={`form-group ${className}`}>
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="required"> *</span>}
        </label>
      )}
      <input className={`form-input ${error ? 'error' : ''}`} {...props} />
      {error && <div className="form-error">{error}</div>}
      {hint && !error && <div className="form-hint">{hint}</div>}
    </div>
  )
}

export function Select({ label, error, required, children, className = '', ...props }) {
  return (
    <div className={`form-group ${className}`}>
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="required"> *</span>}
        </label>
      )}
      <select className={`form-select ${error ? 'error' : ''}`} {...props}>
        {children}
      </select>
      {error && <div className="form-error">{error}</div>}
    </div>
  )
}

export function Textarea({ label, error, required, className = '', ...props }) {
  return (
    <div className={`form-group ${className}`}>
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="required"> *</span>}
        </label>
      )}
      <textarea className={`form-textarea ${error ? 'error' : ''}`} {...props} />
      {error && <div className="form-error">{error}</div>}
    </div>
  )
}
