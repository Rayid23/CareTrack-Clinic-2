import React, { useEffect, useState } from 'react'

export default function MaskedInput({ value, onChange, pattern, placeholder, className = '', ...props }) {
  const [v, setV] = useState(value || '')
  useEffect(() => setV(value || ''), [value])

  function handle(e) {
    const val = e.target.value
    setV(val)
    onChange?.(val)
  }

  const isValid = pattern ? new RegExp(pattern).test(v) : true

  return (
    <input
      className={(className ? className + ' ' : '') + 'form-input' + (isValid ? '' : ' error')}
      value={v}
      onChange={handle}
      placeholder={placeholder}
      aria-invalid={!isValid}
      {...props}
    />
  )
}
