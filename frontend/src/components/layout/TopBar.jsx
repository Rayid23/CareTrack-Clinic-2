import React from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../ui/Button'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

export default function TopBar({ onOpenPalette }) {
  const { theme, toggleTheme } = useTheme()
  const { user, logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    toast.info('Signed out')
    navigate('/login')
  }

  return (
    <header className="topbar">
      <button className="topbar-search" onClick={onOpenPalette} type="button">
        <span>🔍</span>
        <span>Search patients, doctors, actions…</span>
        <kbd>Ctrl K</kbd>
      </button>
      <div className="topbar-actions">
        <Button variant="ghost" size="icon" onClick={toggleTheme} title="Toggle theme">
          {theme === 'light' ? '🌙' : '☀️'}
        </Button>
        <span className="role-badge">{user?.role}</span>
        <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{user?.name}</span>
        <Button variant="ghost" size="sm" onClick={handleLogout} title="Sign out">
          Sign out
        </Button>
      </div>
    </header>
  )
}
