import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'
import useAccess from '../hooks/useAccess'
import Card from './ui/Card'
import Button from './ui/Button'
import Badge from './ui/Badge'
import { Input, Select } from './ui/Input'

function getInitials(name) {
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
}

function PatientDetail({ patientId, onBack }) {
  const toast = useToast()
  const navigate = useNavigate()
  const { user } = useAuth()
  const access = useAccess()
  const [patient, setPatient] = useState(null)
  const [doctors, setDoctors] = useState([])
  const [diagnoses, setDiagnoses] = useState([])
  const [tab, setTab] = useState('overview')

  useEffect(() => {
    const patientIdNum = Number(patientId)
    Promise.all([
      api.get(`/patients/${patientIdNum}`).then(r => r.data),
      api.get('/doctors').then(r => r.data),
      api.get('/diagnoses').then(r => r.data.filter(d => d.patientId === patientIdNum)),
    ])
      .then(([p, docs, diags]) => {
        setPatient(p)
        setDoctors(docs)
        setDiagnoses(diags)
      })
      .catch(() => toast.error('Failed to load patient'))
  }, [patientId])

  if (!patient) return <div className="empty-state">Loading patient…</div>

  const doctor = doctors.find(d => d.id === patient.doctorId)

  async function assignDoctor(doctorId) {
    try {
      const updated = await api.put(`/patients/${patient.id}`, { doctorId: Number(doctorId) || null })
      setPatient(updated.data)
      toast.success('Doctor assignment updated')
    } catch {
      toast.error('Failed to update assignment')
    }
  }

  const timeline = [
    { date: 'Registration', type: 'reg', text: 'Initial intake — patient registered', code: null },
    ...diagnoses.map(d => ({
      date: d.date,
      type: 'diag',
      text: d.icd10Description || d.notes,
      code: d.icd10Code,
      doctor: doctors.find(x => x.id === d.doctorId)?.name,
    })),
  ].sort((a, b) => String(b.date).localeCompare(String(a.date)))

  return (
    <div>
      <Button variant="ghost" size="sm" onClick={onBack} style={{ marginBottom: 16 }}>
        ← Back to Patients
      </Button>

      <div className="detail-header">
        <div className="avatar">{getInitials(patient.name)}</div>
        <div className="detail-header-info">
          <h2>{patient.name}</h2>
          <p>
            <Badge variant="mono">#P-{String(patient.id).padStart(4, '0')}</Badge>
            {' '}
            <Badge variant={patient.status === 'active' ? 'active' : 'pending'}>{patient.status || 'active'}</Badge>
          </p>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <Button hiddenUnless={access.canCreateDiagnosis} aria-label="Add diagnosis" variant="secondary" size="sm" onClick={() => navigate('/diagnoses')}>+ Add Diagnosis</Button>
        </div>
      </div>

      <div className="grid-2">
        <Card title="Patient Summary">
          <div style={{ display: 'flex', gap: 16 }}>
            <div style={{ flex: 1 }}>
              <p><strong>Age:</strong> {patient.age}</p>
              <p><strong>Gender:</strong> {patient.gender || '—'}</p>
              <p><strong>Phone:</strong> {patient.phone || '—'}</p>
              <p><strong>Email:</strong> {patient.email || '—'}</p>
            </div>
          </div>
        </Card>
        <Card title="Assigned Clinician">
          <p style={{ margin: '0 0 8px' }}>
            <strong>{doctor?.name || 'No doctor assigned'}</strong>
          </p>
          {doctor && <p style={{ margin: '0 0 12px', color: 'var(--text-secondary)' }}>{doctor.specialty}</p>}
          {access.canAssignDoctor ? (
            <Select label="Change assignment" value={patient.doctorId || ''} onChange={e => assignDoctor(e.target.value)}>
              <option value="">Unassigned</option>
              {doctors.map(d => <option key={d.id} value={d.id}>{d.name} — {d.specialty}</option>)}
            </Select>
          ) : (
            !doctor && <p style={{ color: 'var(--text-secondary)', margin: 0 }}>No clinician assigned</p>
          )}
        </Card>
      </div>

      <div className="tabs">
        {['overview', 'history', 'diagnoses'].map(t => (
          <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t === 'overview' ? 'Overview' : t === 'history' ? 'Medical History' : 'Diagnoses'}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <Card>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            {diagnoses.length} diagnosis record{diagnoses.length !== 1 ? 's' : ''} on file.
            {doctor ? ` Currently under care of ${doctor.name}.` : ' No clinician assigned yet.'}
          </p>
        </Card>
      )}

      {tab === 'history' && (
        <Card title="Medical History Timeline">
          <ul className="timeline">
            {timeline.map((item, i) => (
              <li key={i} className="timeline-item">
                <div className="timeline-dot" />
                <div className="timeline-date">{item.date}</div>
                <div>
                  {item.code && <span className="mono" style={{ color: 'var(--primary)', marginRight: 8 }}>ICD-10: {item.code}</span>}
                  {item.text}
                  {item.doctor && <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{item.doctor}</div>}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {tab === 'diagnoses' && (
        <Card title="Diagnosis Records">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Description</th>
                  <th>Date</th>
                  <th>Clinician</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {diagnoses.map(d => (
                  <tr key={d.id}>
                    <td className="mono">{d.icd10Code || '—'}</td>
                    <td>{d.icd10Description || '—'}</td>
                    <td className="mono">{d.date || '—'}</td>
                    <td>{doctors.find(x => x.id === d.doctorId)?.name || '—'}</td>
                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.notes}</td>
                  </tr>
                ))}
                {diagnoses.length === 0 && (
                  <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No diagnoses recorded</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}

export default function PatientProfile() {
  const { patientId: routePatientId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const access = useAccess()
  const toast = useToast()
  const selectedPatientId = routePatientId ? Number(routePatientId) : null
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', age: '', gender: '', phone: '', email: '', doctorId: '' })

  useEffect(() => { fetchAll() }, [])

  function fetchAll() {
    api.get('/patients').then(r => setPatients(r.data)).catch(console.error)
    api.get('/doctors').then(r => setDoctors(r.data)).catch(console.error)
  }

  if (selectedPatientId) {
    return (
      <PatientDetail
        patientId={selectedPatientId}
        onBack={() => navigate('/patients')}
      />
    )
  }

  const doctorMap = Object.fromEntries(doctors.map(d => [d.id, d]))
  const filtered = patients.filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()))

  async function addPatient(e) {
    e.preventDefault()
    try {
      await api.post('/patients', {
        name: form.name,
        age: Number(form.age),
        gender: form.gender,
        phone: form.phone,
        email: form.email,
        doctorId: form.doctorId ? Number(form.doctorId) : null,
        status: 'active',
      })
      toast.success('Patient registered successfully')
      setForm({ name: '', age: '', gender: '', phone: '', email: '', doctorId: '' })
      setShowForm(false)
      fetchAll()
    } catch {
      toast.error('Failed to register patient')
    }
  }

  async function removePatient(id, name) {
    if (!confirm(`Delete patient ${name}?`)) return
    try {
      await api.delete(`/patients/${id}`)
      toast.success('Patient removed')
      fetchAll()
    } catch {
      toast.error('Failed to delete patient')
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Patients</h2>
          <p>Manage patient records and assignments.</p>
        </div>
        <Button hiddenUnless={access.canRegisterPatients} aria-label={showForm ? 'Cancel registration' : 'Register patient'} onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Register Patient'}
        </Button>
      </div>

      {showForm && (
        <Card title="Register New Patient" className="form-card" style={{ marginBottom: 24 }}>
          <form onSubmit={addPatient}>
            <div className="form-row">
              <Input label="Full Name" required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Jane Doe" />
              <Input label="Age" required type="number" value={form.age} onChange={e => setForm(f => ({ ...f, age: e.target.value }))} placeholder="34" />
            </div>
            <div className="form-row">
              <Select label="Gender" value={form.gender} onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}>
                <option value="">Select…</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </Select>
              <Select label="Assign Doctor" value={form.doctorId} onChange={e => setForm(f => ({ ...f, doctorId: e.target.value }))}>
                <option value="">Unassigned</option>
                {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Select>
            </div>
            <div className="form-row">
              <Input label="Phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+1 555-0100" />
              <Input label="Email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="patient@email.com" />
            </div>
            <div className="form-actions">
              <Button variant="ghost" type="button" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit">Register Patient</Button>
            </div>
          </form>
        </Card>
      )}

      <Card>
        <div className="filter-bar">
          <input className="form-input" placeholder="Search patients…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Age</th>
                <th>Doctor</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id}>
                  <td
                    className="mono"
                    role="button"
                    tabIndex={0}
                    aria-label={`View patient ${p.name}`}
                    onClick={() => navigate(`/patients/${p.id}`)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate(`/patients/${p.id}`) } }}
                  >#P-{String(p.id).padStart(4, '0')}</td>
                  <td
                    role="button"
                    tabIndex={0}
                    aria-label={`View patient ${p.name}`}
                    onClick={() => navigate(`/patients/${p.id}`)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate(`/patients/${p.id}`) } }}
                  ><strong>{p.name}</strong></td>
                  <td
                    role="button"
                    tabIndex={0}
                    aria-label={`View patient ${p.name}`}
                    onClick={() => navigate(`/patients/${p.id}`)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate(`/patients/${p.id}`) } }}
                  >{p.age}</td>
                  <td
                    role="button"
                    tabIndex={0}
                    aria-label={`View patient ${p.name}`}
                    onClick={() => navigate(`/patients/${p.id}`)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate(`/patients/${p.id}`) } }}
                  >{doctorMap[p.doctorId]?.name || '—'}</td>
                  <td
                    role="button"
                    tabIndex={0}
                    aria-label={`View patient ${p.name}`}
                    onClick={() => navigate(`/patients/${p.id}`)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate(`/patients/${p.id}`) } }}
                  >
                    <Badge variant={p.status === 'active' ? 'active' : 'pending'}>{p.status || 'active'}</Badge>
                  </td>
                  <td>
                    <Button aria-label={`View ${p.name}`} variant="ghost" size="sm" onClick={() => navigate(`/patients/${p.id}`)}>View</Button>
                    <Button hiddenUnless={access.canDeletePatients} aria-label={`Delete ${p.name}`} variant="danger" size="sm" onClick={() => removePatient(p.id, p.name)}>Delete</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
