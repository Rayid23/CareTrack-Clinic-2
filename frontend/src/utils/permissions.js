export const ROLES = {
  ADMIN: 'Admin',
  DOCTOR: 'Doctor',
  RECEPTIONIST: 'Receptionist',
};

export function canRegisterPatients(role) {
  return role === ROLES.ADMIN || role === ROLES.RECEPTIONIST;
}

export function canAssignDoctor(role) {
  return role === ROLES.ADMIN || role === ROLES.DOCTOR;
}

export function canCreateDiagnosis(role) {
  return role === ROLES.ADMIN || role === ROLES.DOCTOR;
}

export function canDeleteDiagnosis(role) {
  return role === ROLES.ADMIN;
}

export function canDeletePatients(role) {
  return role === ROLES.ADMIN;
}
