import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api'
import useAccess from '../../hooks/useAccess'
import Card from '../ui/Card'
import Button from '../ui/Button'

export default function ReceptionistDashboard() {
  const navigate = useNavigate()
  const access = useAccess()
  const [patients, setPatients] = useState([])

  useEffect(() => {
    api.get('/patients').then(r => setPatients(r.data)).catch(() => {})
  }, [])

  const unassigned = patients.filter(p => !p.doctorId)

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Reception</h2>
          <p>Patient intake and scheduling tools.</p>
        </div>
        {access.canRegisterPatients && (
          <Button onClick={() => navigate('/patients')} aria-label="Register patient">+ Register Patient</Button>
        )}
      </div>

      <div className="grid-2-60-40">
        <Card title="Unassigned Patients">
          {unassigned.length === 0 ? (
            <div className="empty-state">No unassigned patients</div>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {unassigned.slice(0,10).map(p => (
                <li key={p.id} style={{ padding: 8, borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>{p.name} • #{p.id}</div>
                    <div>
                      <Button size="sm" variant="secondary" onClick={() => navigate(`/patients/${p.id}`)}>Assign</Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Quick Actions">
          <ul className="quick-actions">
            <li>
              <Button hiddenUnless={access.canRegisterPatients} className="quick-action" onClick={() => navigate('/patients')}>➕ Register patient</Button>
            </li>
          </ul>
        </Card>
      </div>
    </div>
  )
}
