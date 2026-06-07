const express = require('express');
const router = express.Router();

const authRoutes = require('./auth');
const doctors = require('./doctors');
const patients = require('./patients');
const diagnoses = require('./diagnoses');

router.use('/auth', authRoutes);
router.use('/doctors', doctors);
router.use('/patients', patients);
router.use('/diagnoses', diagnoses);

// ICD-10 sample codes (typeahead)
const ICD10_CODES = [
  { code: 'I10', description: 'Essential (primary) hypertension' },
  { code: 'E11', description: 'Type 2 diabetes mellitus' },
  { code: 'J06.9', description: 'Acute upper respiratory infection, unspecified' },
  { code: 'M54.5', description: 'Low back pain' },
  { code: 'R51', description: 'Headache' },
];

router.get('/icd10', (req, res) => {
  const q = (req.query.q || '').toLowerCase().trim();
  if (!q) return res.json(ICD10_CODES.slice(0, 10));
  const results = ICD10_CODES.filter(
    c => c.code.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
  );
  res.json(results.slice(0, 15));
});

router.get('/stats', (req, res) => {
  const db = require('../db').readDB();
  const patients = db.patients || [];
  const doctors = db.doctors || [];
  const diagnoses = db.diagnoses || [];
  const today = new Date().toISOString().slice(0, 10);
  const diagnosesToday = diagnoses.filter(d => d.date === today).length;
  const unassigned = patients.filter(p => !p.doctorId).length;
  res.json({ patients: patients.length, doctors: doctors.length, diagnosesToday, pending: unassigned });
});

module.exports = router;
