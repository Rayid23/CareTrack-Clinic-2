Authorization & RBAC — CareTrack Backend

Overview

This document describes the Role-Based Access Control (RBAC) approach used by the CareTrack backend.

Principles

- Authenticate requests with JWTs (see `src/middleware/auth.js`). The JWT payload should include `user.id` and `user.role`.
- Use the `permit(...roles)` middleware for route-level allow-lists.
- Always perform additional, service-level checks for resource ownership or scoped permissions — UI hiding is not an authorization mechanism.
- Keep `JWT_SECRET` and other secrets out of source control (use environment variables).

Examples

1) Route-level protection

```js
// Only Admins and Receptionists may list patients
router.get('/patients', jwtMiddleware, permit('Admin','Receptionist'), patientController.list)
```

2) Resource-level check inside a controller/service

```js
const patient = repo.getById('patients', id)
if (!patient) return res.status(404).json({ error: 'Not found' })
// Admins can edit any patient; Doctors can only edit patients assigned to them
if (!(req.user.role === 'Admin' || (req.user.role === 'Doctor' && patient.doctorId === req.user.doctorId))) {
  return res.status(403).json({ error: 'Forbidden' })
}
// proceed with update
```

Testing tips

- Use `curl` or PowerShell `Invoke-RestMethod` to request `POST /api/auth/login` and retrieve a token. Use the token in an `Authorization: Bearer <token>` header to test protected endpoints.
- Confirm 401 responses for requests without tokens and 403 for valid tokens with insufficient role.

Operational notes

- Consider adding audit logs for denied access attempts.
- For production, implement refresh tokens, short JWT lifetimes, and token revocation as needed.

Contact

If you need me to implement any of the advanced flows (refresh tokens, audit logs, more granular permission checks), tell me which features you want next.
