import React from 'react'
import { useNavigate } from 'react-router-dom'
import useAccess from '../hooks/useAccess'
import Button from './ui/Button'

export default function QuickActions({ extra = [] }) {
  const access = useAccess()
  const navigate = useNavigate()

  const actions = [
    { id: 'add-user', label: 'Add User', icon: '👤', show: access.isAdmin, onClick: () => navigate('/admin/users') },
    { id: 'register-patient', label: 'Register Patient', icon: '➕', show: access.canRegisterPatients, onClick: () => navigate('/patients') },
    { id: 'new-diagnosis', label: 'New Diagnosis', icon: '📋', show: access.canCreateDiagnosis, onClick: () => navigate('/diagnoses') },
    ...extra
  ].filter(a => a.show)

  if (actions.length === 0) return null

  return (
    <div className="quick-actions" role="toolbar" aria-label="Quick actions" style={{ display: 'flex', gap: 8, padding: '12px 24px', borderBottom: '1px solid var(--border)', background: 'var(--surface)' }}>
      {actions.map(a => (
        <Button key={a.id} aria-label={a.label} className="quick-action" onClick={a.onClick}>
          <span aria-hidden style={{ fontSize: 16 }}>{a.icon}</span>
          <span style={{ marginLeft: 6 }}>{a.label}</span>
        </Button>
      ))}
    </div>
  )
}
