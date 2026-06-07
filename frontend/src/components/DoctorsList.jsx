import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import { useToast } from '../context/ToastContext'
import Card from './ui/Card'
import Button from './ui/Button'
import { Input } from './ui/Input'
import useAccess from '../hooks/useAccess'

export default function DoctorsList() {
  const toast = useToast()
  const [doctors, setDoctors] = useState([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [specialty, setSpecialty] = useState('')

  useEffect(() => { fetchDoctors() }, [])

  function fetchDoctors() {
    api.get('/doctors').then(r => setDoctors(r.data)).catch(console.error)
  }

  const access = useAccess()
  const navigate = useNavigate()

  const filtered = doctors.filter(d =>
    !search ||
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.specialty.toLowerCase().includes(search.toLowerCase())
  )

  async function addDoctor(e) {
    e.preventDefault()
    try {
      await api.post('/doctors', { name, specialty })
      toast.success('Doctor profile created')
      setName('')
      setSpecialty('')
      setShowForm(false)
      fetchDoctors()
    } catch {
      toast.error('Failed to add doctor')
    }
  }

  async function remove(id, doctorName) {
    if (!confirm(`Remove ${doctorName}?`)) return
    try {
      await api.delete(`/doctors/${id}`)
      toast.success('Doctor removed')
      fetchDoctors()
    } catch {
      toast.error('Failed to remove doctor')
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Doctors</h2>
          <p>Manage clinician profiles and specialties.</p>
        </div>
        <Button hiddenUnless={access.isAdmin} aria-label={showForm ? 'Cancel create doctor' : 'Add doctor'} onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Doctor'}
        </Button>
      </div>

      {showForm && (
        <Card title="New Doctor Profile" className="form-card" style={{ marginBottom: 24 }}>
          <form onSubmit={addDoctor}>
            <div className="form-row">
              <Input label="Full Name" required value={name} onChange={e => setName(e.target.value)} placeholder="Dr. Ahmed Hassan" />
              <Input label="Specialty" required value={specialty} onChange={e => setSpecialty(e.target.value)} placeholder="Cardiology" />
            </div>
            <div className="form-actions">
              <Button variant="ghost" type="button" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit">Add Doctor</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="filter-bar" style={{ marginBottom: 16 }}>
        <input
          className="form-input"
          placeholder="Search by name or specialty…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        {filtered.map(d => (
          <Card key={d.id}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
              <div className="avatar">🩺</div>
              <div style={{ flex: 1 }}>
                <div className="card-title">{d.name}</div>
                <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)' }}>{d.specialty}</p>
                <p style={{ margin: '8px 0 0' }}>
                  <span className="badge badge-mono">ID: {d.id}</span>
                </p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Button aria-label={`View ${d.name}`} variant="ghost" size="sm" onClick={() => navigate(`/doctors/${d.id}`)}>View</Button>
                  <Button hiddenUnless={access.isAdmin} aria-label={`Edit ${d.name}`} variant="secondary" size="sm" onClick={() => navigate(`/doctors/${d.id}`)}>Edit</Button>
                </div>
                <Button hiddenUnless={access.isAdmin} aria-label={`Remove ${d.name}`} variant="danger" size="sm" onClick={() => remove(d.id, d.name)}>Remove</Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <Card>
          <div className="empty-state">
            <div className="empty-state-icon">🩺</div>
            <p>No doctors found</p>
          </div>
        </Card>
      )}
    </div>
  )
}
