import React from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ROLES } from './utils/permissions'
import ProtectedRoute from './components/auth/ProtectedRoute'
import Login from './components/auth/Login'
import AppLayout from './components/layout/AppLayout'
import Dashboard from './components/Dashboard'
import DoctorsList from './components/DoctorsList'
import DoctorProfile from './components/DoctorProfile'
import PatientProfile from './components/PatientProfile'
import DiagnosisManagement from './components/DiagnosisManagement'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="patients" element={<PatientProfile />} />
            <Route path="patients/:patientId" element={<PatientProfile />} />
            <Route
              path="doctors"
              element={
                <ProtectedRoute roles={[ROLES.ADMIN]}>
                  <DoctorsList />
                </ProtectedRoute>
              }
            />
            <Route
              path="doctors/:doctorId"
              element={
                <ProtectedRoute roles={[ROLES.ADMIN]}>
                  <DoctorProfile />
                </ProtectedRoute>
              }
            />
            <Route path="diagnoses" element={<DiagnosisManagement />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
