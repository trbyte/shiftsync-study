const express = require('express');
const controller = require('../controllers/appointments.controller');
const { requireFields } = require('../middleware/validate');

const router = express.Router();

router.get('/', controller.list);
router.post('/', requireFields('doctor_id', 'patient_id', 'scheduled_for'), controller.create);
router.patch('/:id/complete', controller.complete);
router.put('/:id/reschedule', requireFields('scheduled_for'), controller.reschedule);

module.exports = router;
