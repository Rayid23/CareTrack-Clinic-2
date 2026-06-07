import React from 'react'

export default function Button({
  children,
  variant = 'primary',
  size,
  className = '',
  type = 'button',
  hiddenUnless, // boolean or function returning boolean
  visibleWhen, // alias
  ...props
}) {
  const shouldShow =
    typeof hiddenUnless === 'function'
      ? hiddenUnless()
      : (hiddenUnless === undefined ? (visibleWhen === undefined ? true : visibleWhen) : hiddenUnless)

  if (!shouldShow) return null

  const classes = [
    'btn',
    `btn-${variant}`,
    size === 'sm' ? 'btn-sm' : '',
    size === 'icon' ? 'btn-icon' : '',
    className,
  ].filter(Boolean).join(' ')

  // Ensure accessible defaults
  const ariaProps = {}
  if (props['aria-label']) ariaProps['aria-label'] = props['aria-label']
  if (props.title) ariaProps.title = props.title

  return (
    <button type={type} className={classes} {...ariaProps} {...props}>
      {children}
    </button>
  )
}
