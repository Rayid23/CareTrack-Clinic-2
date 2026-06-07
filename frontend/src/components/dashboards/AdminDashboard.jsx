import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api'
import { useAuth } from '../../context/AuthContext'
import useAccess from '../../hooks/useAccess'
import StatCard from '../ui/StatCard'
import Card from '../ui/Card'
import Button from '../ui/Button'
import Badge from '../ui/Badge'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const access = useAccess()
  const [stats, setStats] = useState({ patients: 0, doctors: 0, diagnosesToday: 0, pending: 0 })
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [diagnoses, setDiagnoses] = useState([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.get('/stats').then(r => setStats(r.data)).catch(console.error)
    api.get('/patients').then(r => setPatients(r.data)).catch(console.error)
    api.get('/diagnoses').then(r => setDiagnoses(r.data)).catch(console.error)
    api.get('/doctors').then(r => setDoctors(r.data)).catch(console.error)
  }, [user?.role])

  const filtered = patients.filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Admin dashboard</h2>
          <p>System overview and management tools.</p>
        </div>
        {access.isAdmin && (
          <Button aria-label="Manage users" onClick={() => navigate('/admin/users')}>Manage Users</Button>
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
          {diagnoses.length === 0 ? (
            <div className="empty-state">No recent activity</div>
          ) : (
            <ul className="activity-list">
              {diagnoses.slice().sort((a,b) => (b.date||'').localeCompare(a.date||'')).slice(0,6).map(d => (
                <li key={d.id} className="activity-item">
                  <div className="activity-icon">📋</div>
                  <div>
                    <div>Diagnosis {d.icd10Code || ''} for patient #{d.patientId}</div>
                    <div className="activity-time">{d.date}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Doctors">
          {doctors.length === 0 ? (
            <div className="empty-state">No doctors</div>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {doctors.map(d => (
                <li key={d.id} style={{ padding: 8, borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>{d.name}</div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Button variant="secondary" size="sm" onClick={() => navigate(`/doctors/${d.id}`)}>View</Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card title="Patients Overview">
        <div style={{ marginBottom: 12 }}>
          <input className="form-input" placeholder="Search patients…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>ID</th><th>Name</th><th>Age</th><th>Assigned Doctor</th></tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td className="mono">#P-{String(p.id).padStart(4,'0')}</td>
                  <td>{p.name}</td>
                  <td>{p.age}</td>
                  <td>{p.doctorId || '—'}</td>
                </tr>
              ))}
              {filtered.length === 0 && (<tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No patients</td></tr>)}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
