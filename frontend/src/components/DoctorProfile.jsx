import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api'
import { useToast } from '../context/ToastContext'
import useAccess from '../hooks/useAccess'
import Card from './ui/Card'
import Button from './ui/Button'
import { Input } from './ui/Input'

export default function DoctorProfile() {
  const { doctorId } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const access = useAccess()
  const [doctor, setDoctor] = useState(null)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: '', specialty: '' })

  useEffect(() => {
    if (!doctorId) return
    api.get(`/doctors/${doctorId}`).then(r => setDoctor(r.data)).catch(() => toast.error('Failed to load doctor'))
  }, [doctorId])

  useEffect(() => {
    if (doctor) setForm({ name: doctor.name || '', specialty: doctor.specialty || '' })
  }, [doctor])

  if (!doctor) return <div className="empty-state">Loading doctor…</div>

  async function save() {
    try {
      const resp = await api.put(`/doctors/${doctor.id}`, form)
      setDoctor(resp.data)
      setEditing(false)
      toast.success('Doctor updated')
    } catch {
      toast.error('Failed to update doctor')
    }
  }

  async function remove() {
    if (!confirm(`Delete ${doctor.name}?`)) return
    try {
      await api.delete(`/doctors/${doctor.id}`)
      toast.success('Doctor deleted')
      navigate('/doctors')
    } catch {
      toast.error('Failed to delete doctor')
    }
  }

  return (
    <div>
      <Button variant="ghost" size="sm" onClick={() => navigate('/doctors')} style={{ marginBottom: 12 }}>← Back to Doctors</Button>

      <div className="detail-header">
        <div className="avatar">🩺</div>
        <div className="detail-header-info">
          <h2>{doctor.name}</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{doctor.specialty}</p>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <Button aria-label="Edit doctor" variant="secondary" size="sm" hiddenUnless={access.isAdmin} onClick={() => setEditing(e => !e)}>
            {editing ? 'Cancel' : 'Edit'}
          </Button>
          <Button aria-label="Delete doctor" variant="danger" size="sm" hiddenUnless={access.isAdmin} onClick={remove}>Delete</Button>
        </div>
      </div>

      {editing ? (
        <Card title="Edit Doctor" className="form-card">
          <div className="form-row">
            <Input label="Full Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            <Input label="Specialty" value={form.specialty} onChange={e => setForm(f => ({ ...f, specialty: e.target.value }))} />
          </div>
          <div className="form-actions">
            <Button variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
            <Button onClick={save}>Save Changes</Button>
          </div>
        </Card>
      ) : (
        <Card title="Profile">
          <p><strong>Name:</strong> {doctor.name}</p>
          <p><strong>Specialty:</strong> {doctor.specialty || '—'}</p>
          <p><strong>ID:</strong> {doctor.id}</p>
        </Card>
      )}
    </div>
  )
}
