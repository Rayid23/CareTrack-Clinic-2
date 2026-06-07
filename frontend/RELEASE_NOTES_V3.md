# Release Notes — v3 (Draft)

Summary:
- Introduces Role-Based UX for Admin, Clinician, and Receptionist.
- Adds Quick Actions, Breadcrumbs, and a Quick Diagnosis composer for clinicians.
- Implements input autosave and ICD-10 typeahead suggestions.
- Improves accessibility and keyboard navigation.

Breaking changes:
- Components now use `useAccess()` and `Button.hiddenUnless` to hide restricted actions.

How to test:
- Start backend and frontend, then run the E2E tests from `frontend/e2e`.
