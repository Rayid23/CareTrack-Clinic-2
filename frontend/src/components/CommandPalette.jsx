import React, { useEffect, useRef, useState } from 'react'
import useAccess from '../hooks/useAccess'

export default function CommandPalette({ open, onClose, patients, doctors, onNavigate }) {
  const [query, setQuery] = useState('')
  const [highlight, setHighlight] = useState(0)
  const inputRef = useRef(null)

  const access = useAccess()

  const actions = [
    { type: 'action', label: 'Go to Dashboard', icon: '📊', view: 'dashboard', show: true },
    { type: 'action', label: 'Register Patient', icon: '➕', view: 'patients', show: access.canRegisterPatients },
    { type: 'action', label: 'New Diagnosis', icon: '📋', view: 'diagnoses', show: access.canCreateDiagnosis },
    { type: 'action', label: 'Manage Doctors', icon: '🩺', view: 'doctors', show: access.isAdmin },
  ]

  const patientResults = patients
    .filter(p => !query || p.name.toLowerCase().includes(query.toLowerCase()) || String(p.id).includes(query))
    .slice(0, 5)
    .map(p => ({ type: 'patient', label: p.name, sub: `#P-${String(p.id).padStart(4, '0')}`, icon: '👤', id: p.id }))

  const doctorResults = doctors
    .filter(d => !query || d.name.toLowerCase().includes(query.toLowerCase()) || d.specialty.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 5)
    .map(d => ({ type: 'doctor', label: d.name, sub: d.specialty, icon: '🩺', id: d.id }))

  const filteredActions = actions
    .filter(a => a.show)
    .filter(a => !query || a.label.toLowerCase().includes(query.toLowerCase()))
  const allResults = [...filteredActions, ...patientResults, ...doctorResults]

  useEffect(() => {
    if (open) {
      setQuery('')
      setHighlight(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  useEffect(() => {
    setHighlight(0)
  }, [query])

  if (!open) return null

  function handleSelect(item) {
    if (item.type === 'action') {
      onNavigate(item.view)
    } else if (item.type === 'patient') {
      onNavigate('patient-detail', item.id)
    } else if (item.type === 'doctor') {
      onNavigate('doctors')
    }
    onClose()
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') { onClose(); return }
    if (e.key === 'ArrowDown') { e.preventDefault(); setHighlight(h => Math.min(h + 1, allResults.length - 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setHighlight(h => Math.max(h - 1, 0)) }
    if (e.key === 'Enter' && allResults[highlight]) handleSelect(allResults[highlight])
  }

  return (
    <div className="palette-overlay" onClick={onClose}>
      <div className="palette" onClick={e => e.stopPropagation()}>
        <input
          ref={inputRef}
          className="palette-input"
          placeholder="Search patients, doctors, or type a command…"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <div className="palette-results">
          {filteredActions.length > 0 && (
            <>
              <div className="palette-section">Actions</div>
              {filteredActions.map((item, i) => (
                <button
                  key={item.label}
                  className={`palette-item ${highlight === i ? 'highlighted' : ''}`}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setHighlight(i)}
                >
                  <span>{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </>
          )}
          {patientResults.length > 0 && (
            <>
              <div className="palette-section">Patients</div>
              {patientResults.map((item, i) => {
                const idx = filteredActions.length + i
                return (
                  <button
                    key={`p-${item.id}`}
                    className={`palette-item ${highlight === idx ? 'highlighted' : ''}`}
                    onClick={() => handleSelect(item)}
                    onMouseEnter={() => setHighlight(idx)}
                  >
                    <span>{item.icon}</span>
                    <span>{item.label} <span style={{ color: 'var(--text-secondary)' }}>{item.sub}</span></span>
                  </button>
                )
              })}
            </>
          )}
          {doctorResults.length > 0 && (
            <>
              <div className="palette-section">Doctors</div>
              {doctorResults.map((item, i) => {
                const idx = filteredActions.length + patientResults.length + i
                return (
                  <button
                    key={`d-${item.id}`}
                    className={`palette-item ${highlight === idx ? 'highlighted' : ''}`}
                    onClick={() => handleSelect(item)}
                    onMouseEnter={() => setHighlight(idx)}
                  >
                    <span>{item.icon}</span>
                    <span>{item.label} <span style={{ color: 'var(--text-secondary)' }}>— {item.sub}</span></span>
                  </button>
                )
              })}
            </>
          )}
          {allResults.length === 0 && (
            <div className="empty-state" style={{ padding: '24px' }}>No results found</div>
          )}
        </div>
      </div>
    </div>
  )
}
