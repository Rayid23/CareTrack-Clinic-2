import React, { useEffect, useRef, useState } from 'react'
import api from '../api'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'
import useAccess from '../hooks/useAccess'
import Card from './ui/Card'
import Button from './ui/Button'
import { Input, Select, Textarea } from './ui/Input'

export default function DiagnosisManagement() {
  const toast = useToast()
  const { user } = useAuth()
  const access = useAccess()
  const canCreate = access.canCreateDiagnosis
  const canDelete = access.canDeleteDiagnosis
  const [diagnoses, setDiagnoses] = useState([])
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [step, setStep] = useState(1)

  const [patientSearch, setPatientSearch] = useState('')
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [icdQuery, setIcdQuery] = useState('')
  const [icdResults, setIcdResults] = useState([])
  const [selectedIcd, setSelectedIcd] = useState(null)
  const [icdHighlight, setIcdHighlight] = useState(0)
  const [doctorId, setDoctorId] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [notes, setNotes] = useState('')
  const icdRef = useRef(null)

  useEffect(() => { fetchAll() }, [])

  useEffect(() => {
    if (user?.role === 'Doctor' && user?.doctorId) {
      setDoctorId(String(user.doctorId))
    }
  }, [user])

  useEffect(() => {
    if (!icdQuery || selectedIcd) { setIcdResults([]); return }
    const t = setTimeout(() => {
      api.get('/icd10', { params: { q: icdQuery } })
        .then(r => { setIcdResults(r.data); setIcdHighlight(0) })
        .catch(console.error)
    }, 200)
    return () => clearTimeout(t)
  }, [icdQuery, selectedIcd])

  function fetchAll() {
    api.get('/diagnoses').then(r => setDiagnoses(r.data)).catch(console.error)
    api.get('/patients').then(r => setPatients(r.data)).catch(console.error)
    api.get('/doctors').then(r => setDoctors(r.data)).catch(console.error)
  }

  const patientMatches = patients.filter(p =>
    !patientSearch || p.name.toLowerCase().includes(patientSearch.toLowerCase()) ||
    String(p.id).includes(patientSearch)
  ).slice(0, 6)

  function resetForm() {
    setStep(1)
    setPatientSearch('')
    setSelectedPatient(null)
    setIcdQuery('')
    setIcdResults([])
    setSelectedIcd(null)
    setDoctorId('')
    setDate(new Date().toISOString().slice(0, 10))
    setNotes('')
  }

  async function saveDiagnosis(addAnother = false) {
    if (!selectedPatient || !selectedIcd || !doctorId) {
      toast.error('Please complete all required fields')
      return
    }
    try {
      await api.post('/diagnoses', {
        patientId: selectedPatient.id,
        doctorId: Number(doctorId),
        icd10Code: selectedIcd.code,
        icd10Description: selectedIcd.description,
        date,
        notes,
      })
      toast.success('Diagnosis saved successfully')
      fetchAll()
      if (addAnother) {
        setStep(2)
        setIcdQuery('')
        setSelectedIcd(null)
        setNotes('')
      } else {
        resetForm()
        setShowForm(false)
      }
    } catch {
      toast.error('Failed to save diagnosis')
    }
  }

  async function remove(id) {
    if (!confirm('Delete this diagnosis record?')) return
    try {
      await api.delete(`/diagnoses/${id}`)
      toast.success('Diagnosis removed')
      fetchAll()
    } catch {
      toast.error('Failed to delete diagnosis')
    }
  }

  const patientMap = Object.fromEntries(patients.map(p => [p.id, p]))
  const doctorMap = Object.fromEntries(doctors.map(d => [d.id, d]))

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Diagnoses</h2>
          <p>Record ICD-10 diagnoses and clinical notes.</p>
        </div>
        {canCreate && (
          <Button aria-label={showForm ? 'View records' : 'New diagnosis'} onClick={() => { setShowForm(!showForm); if (!showForm) resetForm() }}>
            {showForm ? 'View Records' : '+ New Diagnosis'}
          </Button>
        )}
      </div>

      {showForm && canCreate && (
        <Card className="form-card" style={{ marginBottom: 24 }}>
          <div className="steps">
            <div className={`step ${step >= 1 ? 'active' : ''} ${step > 1 ? 'done' : ''}`}>
              <div className="step-dot">{step > 1 ? '✓' : '1'}</div>
              Patient
            </div>
            <div className={`step-line ${step > 1 ? 'done' : ''}`} />
            <div className={`step ${step >= 2 ? 'active' : ''} ${step > 2 ? 'done' : ''}`}>
              <div className="step-dot">{step > 2 ? '✓' : '2'}</div>
              Diagnosis
            </div>
            <div className={`step-line ${step > 2 ? 'done' : ''}`} />
            <div className={`step ${step >= 3 ? 'active' : ''}`}>
              <div className="step-dot">3</div>
              Review
            </div>
          </div>

          {step === 1 && (
            <>
              <Input
                label="Patient"
                required
                placeholder="Search patient by name or ID…"
                value={patientSearch}
                onChange={e => { setPatientSearch(e.target.value); setSelectedPatient(null) }}
              />
              {selectedPatient ? (
                <div className="selected-patient">
                  <span><strong>{selectedPatient.name}</strong> <span className="mono">#P-{String(selectedPatient.id).padStart(4, '0')}</span></span>
                  <Button variant="ghost" size="sm" onClick={() => { setSelectedPatient(null); setPatientSearch('') }}>Change</Button>
                </div>
              ) : patientSearch && patientMatches.length > 0 && (
                <div className="icd-suggestions">
                  {patientMatches.map(p => (
                    <button
                      key={p.id}
                      type="button"
                      className="icd-option"
                      onClick={() => { setSelectedPatient(p); setPatientSearch(p.name); if (p.doctorId) setDoctorId(String(p.doctorId)) }}
                    >
                      <span className="icd-code">#{p.id}</span>
                      <span>{p.name} — {p.age} yrs</span>
                    </button>
                  ))}
                </div>
              )}
              <div className="form-actions">
                <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
                <Button disabled={!selectedPatient} onClick={() => setStep(2)}>Continue</Button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="form-group" ref={icdRef}>
                <label className="form-label">ICD-10 Code <span className="required">*</span></label>
                {selectedIcd ? (
                  <div className="selected-patient">
                    <span><span className="mono" style={{ color: 'var(--primary)' }}>{selectedIcd.code}</span> — {selectedIcd.description}</span>
                    <Button variant="ghost" size="sm" onClick={() => { setSelectedIcd(null); setIcdQuery('') }}>Change</Button>
                  </div>
                ) : (
                  <>
                    <input
                      className="form-input"
                      placeholder="Type code or description (e.g. I10, hypertension)…"
                      value={icdQuery}
                      onChange={e => setIcdQuery(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'ArrowDown') { e.preventDefault(); setIcdHighlight(h => Math.min(h + 1, icdResults.length - 1)) }
                        if (e.key === 'ArrowUp') { e.preventDefault(); setIcdHighlight(h => Math.max(h - 1, 0)) }
                        if (e.key === 'Enter' && icdResults[icdHighlight]) {
                          setSelectedIcd(icdResults[icdHighlight])
                          setIcdQuery('')
                          setIcdResults([])
                        }
                      }}
                    />
                    {icdResults.length > 0 && (
                      <div className="icd-suggestions">
                        {icdResults.map((item, i) => (
                          <button
                            key={item.code}
                            type="button"
                            className={`icd-option ${i === icdHighlight ? 'highlighted' : ''}`}
                            onClick={() => { setSelectedIcd(item); setIcdQuery(''); setIcdResults([]) }}
                          >
                            <span className="icd-code">{item.code}</span>
                            <span>{item.description}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
              <div className="form-row">
                <Input label="Date of Diagnosis" required type="date" value={date} onChange={e => setDate(e.target.value)} />
                <Select label="Attending Clinician" required value={doctorId} onChange={e => setDoctorId(e.target.value)}>
                  <option value="">Select doctor…</option>
                  {doctors.map(d => <option key={d.id} value={d.id}>{d.name} — {d.specialty}</option>)}
                </Select>
              </div>
              <Textarea label="Clinical Notes" placeholder="Additional observations, treatment plan…" value={notes} onChange={e => setNotes(e.target.value)} />
              <div className="form-actions">
                <Button variant="ghost" onClick={() => setStep(1)}>Back</Button>
                <Button disabled={!selectedIcd || !doctorId} onClick={() => setStep(3)}>Review</Button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <Card title="Review Diagnosis Entry" style={{ boxShadow: 'none', marginBottom: 16 }}>
                <p><strong>Patient:</strong> {selectedPatient?.name}</p>
                <p><strong>ICD-10:</strong> <span className="mono">{selectedIcd?.code}</span> — {selectedIcd?.description}</p>
                <p><strong>Date:</strong> {date}</p>
                <p><strong>Clinician:</strong> {doctorMap[Number(doctorId)]?.name}</p>
                {notes && <p><strong>Notes:</strong> {notes}</p>}
              </Card>
              <div className="form-actions">
                <Button variant="ghost" onClick={() => setStep(2)}>Back</Button>
                <Button variant="secondary" onClick={() => saveDiagnosis(true)}>Save & Add Another</Button>
                <Button onClick={() => saveDiagnosis(false)}>Save Diagnosis</Button>
              </div>
            </>
          )}
        </Card>
      )}

      <Card title="All Diagnosis Records">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>ICD-10</th>
                <th>Description</th>
                <th>Date</th>
                <th>Clinician</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {diagnoses.map(d => (
                <tr key={d.id}>
                  <td>{patientMap[d.patientId]?.name || d.patientId}</td>
                  <td className="mono">{d.icd10Code || '—'}</td>
                  <td>{d.icd10Description || d.notes}</td>
                  <td className="mono">{d.date || '—'}</td>
                  <td>{doctorMap[d.doctorId]?.name || '—'}</td>
                  <td>
                    <Button hiddenUnless={canDelete} aria-label={`Delete diagnosis ${d.id}`} variant="danger" size="sm" onClick={() => remove(d.id)}>Delete</Button>
                  </td>
                </tr>
              ))}
              {diagnoses.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No diagnoses recorded</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
