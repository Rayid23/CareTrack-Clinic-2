import React, { useEffect, useState, Suspense } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import { useAuth } from '../context/AuthContext'
import useAccess from '../hooks/useAccess'
import { ROLES } from '../utils/permissions'
import StatCard from './ui/StatCard'
import Card from './ui/Card'
import Button from './ui/Button'
import Badge from './ui/Badge'
import QuickDiagnosis from './QuickDiagnosis'
const AdminDashboard = React.lazy(() => import('./dashboards/AdminDashboard'))
const ClinicianDashboard = React.lazy(() => import('./dashboards/ClinicianDashboard'))
const ReceptionistDashboard = React.lazy(() => import('./dashboards/ReceptionistDashboard'))

export default function Dashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const access = useAccess()
  const [stats, setStats] = useState({ patients: 0, doctors: 0, diagnosesToday: 0, pending: 0 })
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [diagnoses, setDiagnoses] = useState([])
  const [search, setSearch] = useState('')
  const [doctorFilter, setDoctorFilter] = useState('')

  useEffect(() => {
    api.get('/stats').then(r => setStats(r.data)).catch(console.error)
    api.get('/patients').then(r => setPatients(r.data)).catch(console.error)
    api.get('/diagnoses').then(r => setDiagnoses(r.data)).catch(console.error)
    if (access.isAdmin || access.isReceptionist) {
      api.get('/doctors').then(r => setDoctors(r.data)).catch(console.error)
    }
  }, [user?.role])

  const doctorMap = Object.fromEntries(doctors.map(d => [d.id, d]))

  const filtered = patients.filter(p => {
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase())
    const matchDoctor = !doctorFilter || String(p.doctorId) === doctorFilter
    return matchSearch && matchDoctor
  })

  const activities = diagnoses
    .slice()
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, 5)
    .map(d => ({
      id: d.id,
      text: `Diagnosis ${d.icd10Code || ''} recorded for ${patients.find(p => p.id === d.patientId)?.name || 'patient'}`,
      date: d.date,
      icon: '📋',
    }))

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  // Render role-specific dashboards when available
  if (access.isAdmin) return (
    <Suspense fallback={<div className="card">Loading dashboard…</div>}>
      <AdminDashboard />
    </Suspense>
  )
  if (access.isDoctor) return (
    <Suspense fallback={<div className="card">Loading dashboard…</div>}>
      <ClinicianDashboard />
    </Suspense>
  )
  if (access.isReceptionist) return (
    <Suspense fallback={<div className="card">Loading dashboard…</div>}>
      <ReceptionistDashboard />
    </Suspense>
  )

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>{greeting}, {user?.name?.split(' ')[0] || user?.role}</h2>
          <p>Here's what's happening at CareTrack Clinic today.</p>
        </div>
        {access.canRegisterPatients && (
          <Button aria-label="Register patient" onClick={() => navigate('/patients')}>+ Register Patient</Button>
        )}
      </div>

      <div className="stat-grid">
        <StatCard icon="👤" value={stats.patients} label="Total Patients" />
        <StatCard icon="🩺" value={stats.doctors} label="Active Doctors" />
        <StatCard icon="📋" value={stats.diagnosesToday} label="Diagnoses Today" />
        <StatCard icon="⏳" value={stats.pending} label="Unassigned Patients" />
      </div>

      <div className="grid-2-60-40">
        <Card title="Recent Activity">
          {activities.length === 0 ? (
            <div className="empty-state">No recent activity</div>
          ) : (
            <ul className="activity-list">
              {activities.map(a => (
                <li key={a.id} className="activity-item">
                  <div className="activity-icon">{a.icon}</div>
                  <div>
                    <div>{a.text}</div>
                    <div className="activity-time">{a.date}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Quick Actions">
          <ul className="quick-actions">
            <li>
              <Button hiddenUnless={access.canRegisterPatients} aria-label="Quick register patient" className="quick-action" onClick={() => navigate('/patients')}>
                <span>➕</span> Register patient
              </Button>
            </li>
            {access.isAdmin && (
              <li>
                <Button hiddenUnless={access.isAdmin} aria-label="Manage doctors" className="quick-action" onClick={() => navigate('/doctors')}>
                  <span>🩺</span> Manage doctors
                </Button>
              </li>
            )}
            <li>
              <Button hiddenUnless={access.canCreateDiagnosis} aria-label="New diagnosis entry" className="quick-action" onClick={() => navigate('/diagnoses')}>
                <span>📋</span> New diagnosis entry
              </Button>
            </li>
          </ul>
        </Card>
        {access.canCreateDiagnosis && (
          <Card title="Quick Diagnosis">
            <QuickDiagnosis />
          </Card>
        )}
      </div>

      <Card title="Patients Overview">
        <div className="filter-bar">
          <input
            className="form-input"
            placeholder="Search patients…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select className="form-select" value={doctorFilter} onChange={e => setDoctorFilter(e.target.value)}>
            <option value="">All doctors</option>
            {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>
        {(search || doctorFilter) && (
          <div className="filter-chips">
            {search && (
              <span className="filter-chip">
                Search: {search}
                <button type="button" onClick={() => setSearch('')}>×</button>
              </span>
            )}
            {doctorFilter && (
              <span className="filter-chip">
                Doctor: {doctorMap[Number(doctorFilter)]?.name}
                <button type="button" onClick={() => setDoctorFilter('')}>×</button>
              </span>
            )}
          </div>
        )}
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Age</th>
                <th>Assigned Doctor</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr
                  key={p.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`View patient ${p.name}`}
                  onClick={() => navigate(`/patients/${p.id}`)}
                  onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate(`/patients/${p.id}`) } }}
                >
                  <td className="mono">#P-{String(p.id).padStart(4, '0')}</td>
                  <td><strong>{p.name}</strong></td>
                  <td>{p.age}</td>
                  <td>{doctorMap[p.doctorId]?.name || <em style={{ color: 'var(--text-secondary)' }}>Unassigned</em>}</td>
                  <td>
                    <Badge variant={p.status === 'active' ? 'active' : 'pending'}>
                      {p.status || 'active'}
                    </Badge>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No patients found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
