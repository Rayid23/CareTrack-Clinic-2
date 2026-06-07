import React, { useEffect, useState } from 'react'
import api from '../api'
import useAccess from '../hooks/useAccess'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import Button from './ui/Button'
import MaskedInput from './ui/MaskedInput'
import useAutoSave from '../hooks/useAutoSave'

export default function QuickDiagnosis() {
  const access = useAccess()
  const { user } = useAuth()
  const toast = useToast()
  const [patients, setPatients] = useState([])
  const [patientQuery, setPatientQuery] = useState('')
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [icdQuery, setIcdQuery] = useState('')
  const [icdResults, setIcdResults] = useState([])
  const [selectedIcd, setSelectedIcd] = useState(null)
  const [notes, setNotes] = useState('')

  // autosave draft
  useAutoSave(`quickdiag:${user?.id || 'anon'}`, { selectedPatient, selectedIcd, notes }, (s) => {
    try { localStorage.setItem('quickdiag:draft', JSON.stringify(s)) } catch {}
  }, 1500)

  useEffect(() => { api.get('/patients').then(r => setPatients(r.data)).catch(() => {}) }, [])

  useEffect(() => {
    if (!icdQuery) return setIcdResults([])
    const t = setTimeout(() => {
      api.get('/icd10', { params: { q: icdQuery } }).then(r => setIcdResults(r.data)).catch(() => setIcdResults([]))
    }, 200)
    return () => clearTimeout(t)
  }, [icdQuery])

  if (!access.canCreateDiagnosis) return null

  async function save(e) {
    e?.preventDefault()
    if (!selectedPatient || !selectedIcd) return toast.error('Complete patient and ICD-10 code')
    try {
      await api.post('/diagnoses', {
        patientId: selectedPatient.id,
        doctorId: user?.doctorId || null,
        icd10Code: selectedIcd.code,
        icd10Description: selectedIcd.description,
        date: new Date().toISOString().slice(0,10),
        notes,
      })
      setSelectedIcd(null); setIcdQuery(''); setNotes('');
      toast.success('Diagnosis recorded')
    } catch (err) { toast.error('Failed to save diagnosis') }
  }

  const patientMatches = patients.filter(p => !patientQuery || p.name.toLowerCase().includes(patientQuery.toLowerCase()) || String(p.id).includes(patientQuery)).slice(0,6)

  return (
    <form onSubmit={save} className="card" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <div style={{ flex: 2 }}>
        <label className="form-label">Patient</label>
        <input className="form-input" placeholder="Search patient by name or ID…" value={patientQuery} onChange={e => { setPatientQuery(e.target.value); setSelectedPatient(null) }} />
        {patientQuery && !selectedPatient && patientMatches.length > 0 && (
          <div style={{ marginTop: 8 }} className="icd-suggestions">
            {patientMatches.map(p => (
              <button key={p.id} type="button" className="icd-option" onClick={() => { setSelectedPatient(p); setPatientQuery(p.name) }}>{p.name} — #{p.id}</button>
            ))}
          </div>
        )}
      </div>

      <div style={{ flex: 1 }}>
        <label className="form-label">ICD-10</label>
        <MaskedInput value={selectedIcd?.code || icdQuery} onChange={val => { setIcdQuery(val); setSelectedIcd(null) }} placeholder="I10 or hypertension" />
        {icdResults.length > 0 && (
          <div className="icd-suggestions" style={{ marginTop: 6 }}>
            {icdResults.map(i => (
              <button key={i.code} type="button" className="icd-option" onClick={() => { setSelectedIcd(i); setIcdQuery('') }}>{i.code} — {i.description}</button>
            ))}
          </div>
        )}
      </div>

      <div style={{ flex: 2 }}>
        <label className="form-label">Notes (optional)</label>
        <input className="form-input" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Short note…" />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Button type="submit">Save</Button>
      </div>
    </form>
  )
}
