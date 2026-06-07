Playwright E2E tests

Requirements:
- Node.js
- Backend API running at http://localhost:4000

Install dev dependencies from the `frontend` folder and run tests:

```bash
cd frontend
npm install
npm run test:e2e
```

Notes:
- Tests will start the Vite dev server if not already running.
- Ensure the backend is running and contains demo users (admin, dr_sarah) as in `backend/db.json`.
