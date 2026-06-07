import React from 'react'
import { Link, useLocation } from 'react-router-dom'

function titleize(seg) {
  if (!seg) return ''
  if (/^\d+$/.test(seg)) return `#${seg}`
  return seg.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

export default function Breadcrumbs({ items }) {
  const { pathname } = useLocation()
  let crumbs = items
  if (!items) {
    const parts = pathname.split('/').filter(Boolean)
    crumbs = parts.map((p, i) => ({ label: titleize(p), to: '/' + parts.slice(0, i + 1).join('/') }))
    crumbs = [{ label: 'Home', to: '/' }, ...crumbs]
  }

  if (!crumbs || crumbs.length === 0) return null

  return (
    <nav aria-label="Breadcrumb" className="breadcrumbs" style={{ marginBottom: 12 }}>
      <ol style={{ display: 'flex', gap: 8, listStyle: 'none', padding: 0, margin: 0 }}>
        {crumbs.map((c, i) => (
          <li key={i}>
            {i === crumbs.length - 1 ? (
              <span aria-current="page" style={{ color: 'var(--text-secondary)' }}>{c.label}</span>
            ) : (
              <Link to={c.to} style={{ color: 'var(--primary)' }}>{c.label}</Link>
            )}
            {i < crumbs.length - 1 && <span style={{ margin: '0 8px', color: 'var(--text-secondary)' }}>›</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}
