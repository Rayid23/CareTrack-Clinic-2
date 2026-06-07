/**
 * Role-based access control middleware.
 *
 * Usage (per-route):
 *   router.post('/patients', jwtMiddleware, permit('Admin','Receptionist'), patientController.create)
 *
 * Notes / best-practices:
 * - Always enforce permissions on the server; hiding UI elements on the client is only UX.
 * - Use `permit(...)` for coarse-grained, route-level guards (role allow-list).
 * - For fine-grained checks (resource ownership, department scoping), perform additional
 *   verification inside controller/service logic (see examples below).
 * - Never trust role/permission values coming from the client; rely on `req.user` set by
 *   the authentication middleware after verifying the JWT.
 *
 * Example (resource-level check inside a controller/service):
 *   const patient = repo.getById('patients', id)
 *   // Admins can always edit; Doctors may edit only their assigned patients
 *   if (!(req.user.role === 'Admin' || (req.user.role === 'Doctor' && patient.doctorId === req.user.doctorId))) {
 *     return res.status(403).json({ error: 'Forbidden' })
 *   }
 *
 * Audit & logging:
 * - Consider logging denied attempts for security monitoring.
 * - Use short-lived JWTs and support token revocation or refresh flows for long sessions.
 */
function permit(...allowedRoles) {
  return (req, res, next) => {
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Missing authenticated user' });
    if (allowedRoles.includes(user.role)) return next();
    return res.status(403).json({ error: 'Forbidden: insufficient role' });
  };
}

module.exports = { permit };
