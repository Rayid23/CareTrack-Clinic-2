import { useMemo } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  ROLES,
  canRegisterPatients,
  canAssignDoctor,
  canCreateDiagnosis,
  canDeleteDiagnosis,
  canDeletePatients,
} from '../utils/permissions'

export default function useAccess() {
  const { user } = useAuth()
  const role = user?.role

  return useMemo(() => ({
    role,
    isAdmin: role === ROLES.ADMIN,
    isDoctor: role === ROLES.DOCTOR,
    isReceptionist: role === ROLES.RECEPTIONIST,
    canRegisterPatients: canRegisterPatients(role),
    canAssignDoctor: canAssignDoctor(role),
    canCreateDiagnosis: canCreateDiagnosis(role),
    canDeleteDiagnosis: canDeleteDiagnosis(role),
    canDeletePatients: canDeletePatients(role),
    hasRole: (r) => role === r,
    allowRoles: (roles = []) => roles.includes(role),
  }), [role])
}

export function Access({ roles = [], children }) {
  const { allowRoles } = useAccess()
  if (!roles || roles.length === 0) return null
  return allowRoles(roles) ? children : null
}
