# CareTrack — Version 3 UX Overview

This document summarizes the Version 3 UX changes and acceptance criteria.

Key goals:
- Role-first UX (Admin / Clinician / Receptionist)
- Fast clinician microflow: record a diagnosis in under 10 seconds
- Role-aware UI gating: restricted actions are hidden from unauthorized roles
- Accessibility (focus-visible, keyboard interactions, ARIA labels)
- Autosave + input masking for ICD-10
- ErrorBoundary + Toast notifications

Main components added:
- `Breadcrumbs.jsx` — compact breadcrumb navigation
- `QuickActions.jsx` — role-aware quick-action header
- `QuickDiagnosis.jsx` — fast diagnosis composer with ICD-10 typeahead
- `ErrorBoundary.jsx` — render-time fallback UI
- `ui/MaskedInput.jsx` + `hooks/useAutoSave.js` — input masking and autosave

Acceptance tests (manual or automated):
- Admin can see and use 'Manage doctors' quick action
- Clinician can access QuickDiagnosis composer
- Receptionist can register patients but cannot modify doctors
- Unauthorized UI elements are not present in DOM
