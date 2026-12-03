const express = require('express');
const controller = require('../controllers/doctors.controller');
const { requireFields } = require('../middleware/validate');

const router = express.Router();

router.get('/', controller.list);
router.get('/:id', controller.getById);
router.post('/', requireFields('full_name', 'department_id'), controller.create);
router.put('/:id', requireFields('full_name', 'department_id'), controller.update);
router.delete('/:id', controller.remove);

module.exports = router;
