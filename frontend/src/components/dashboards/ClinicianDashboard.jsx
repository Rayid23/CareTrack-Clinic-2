import React, { useEffect, useState } from 'react'
import api from '../../api'
import { useAuth } from '../../context/AuthContext'
import useAccess from '../../hooks/useAccess'
import Card from '../ui/Card'
import Badge from '../ui/Badge'
import QuickDiagnosis from '../QuickDiagnosis'

export default function ClinicianDashboard() {
  const { user } = useAuth()
  const access = useAccess()
  const [myPatients, setMyPatients] = useState([])
  const [myDiagnoses, setMyDiagnoses] = useState([])

  useEffect(() => {
    if (!user) return
    api.get('/patients').then(r => setMyPatients(r.data.filter(p => p.doctorId === user.id || p.doctorId === user.doctorId))).catch(() => {})
    api.get('/diagnoses').then(r => setMyDiagnoses(r.data.filter(d => d.doctorId === user.id || d.doctorId === user.doctorId))).catch(() => {})
  }, [user?.id])

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Clinician dashboard</h2>
          <p>Fast actions and your recent patients.</p>
        </div>
      </div>

      <div className="grid-2-60-40">
        <Card title="Your Patients">
          {myPatients.length === 0 ? (
            <div className="empty-state">No assigned patients</div>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {myPatients.map(p => (
                <li key={p.id} style={{ padding: 10, borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div>
                      <div><strong>{p.name}</strong></div>
                      <div className="activity-time">#{p.id} • {p.age} yrs</div>
                    </div>
                    <div>
                      <Badge variant={p.status === 'active' ? 'active' : 'pending'}>{p.status || 'active'}</Badge>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Quick Diagnosis">
          <QuickDiagnosis />
        </Card>
      </div>

      <Card title="Recent Diagnoses">
        {myDiagnoses.length === 0 ? (
          <div className="empty-state">No recent diagnoses</div>
        ) : (
          <ul className="activity-list">
            {myDiagnoses.slice().sort((a,b) => (b.date||'').localeCompare(a.date||'')).slice(0,8).map(d => (
              <li key={d.id} className="activity-item">
                <div className="activity-icon">📋</div>
                <div>
                  <div>{d.icd10Code} — Patient #{d.patientId}</div>
                  <div className="activity-time">{d.date}</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
