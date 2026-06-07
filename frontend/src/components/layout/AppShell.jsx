import React from 'react'
import Sidebar from './Sidebar'
import TopBar from './TopBar'
import useAccess from '../../hooks/useAccess'
import Breadcrumbs from '../Breadcrumbs'
import QuickActions from '../QuickActions'
import ErrorBoundary from '../ErrorBoundary'

export default function AppShell({ navItems, onOpenPalette, children }) {
  const access = useAccess()

  const defaultNav = [
    { path: '/dashboard', label: 'Dashboard', icon: '🏠' },
    { path: '/patients', label: 'Patients', icon: '👥' },
    ...(access.isAdmin ? [{ path: '/doctors', label: 'Doctors', icon: '🩺' }] : []),
    ...(access.canCreateDiagnosis ? [{ path: '/diagnoses', label: 'Diagnoses', icon: '📋' }] : []),
  ]

  return (
    <div className="app-shell">
      <Sidebar items={navItems ?? defaultNav} />
      <div className="main-area">
        <TopBar onOpenPalette={onOpenPalette} />
        <main id="main-content" role="main">
          <h1 className="sr-only">CareTrack Clinic</h1>
          <QuickActions />
          <div className="page-content">
            <Breadcrumbs />
            <ErrorBoundary>
              {children}
            </ErrorBoundary>
          </div>
        </main>
      </div>
    </div>
  )
}
