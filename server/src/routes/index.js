const express = require('express');

const departmentsRoutes = require('./departments.routes');
const specialtiesRoutes = require('./specialties.routes');
const doctorsRoutes = require('./doctors.routes');
const patientsRoutes = require('./patients.routes');
const appointmentsRoutes = require('./appointments.routes');
const statsRoutes = require('./stats.routes');

const router = express.Router();

router.use('/departments', departmentsRoutes);
router.use('/specialties', specialtiesRoutes);
router.use('/doctors', doctorsRoutes);
router.use('/patients', patientsRoutes);
router.use('/appointments', appointmentsRoutes);
router.use('/stats', statsRoutes);

module.exports = router;
