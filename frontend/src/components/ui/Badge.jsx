import React from 'react'

export default function Badge({ children, variant = 'mono' }) {
  return <span className={`badge badge-${variant}`}>{children}</span>
}
