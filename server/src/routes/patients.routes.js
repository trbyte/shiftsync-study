const express = require('express');
const controller = require('../controllers/patients.controller');
const { requireFields } = require('../middleware/validate');

const router = express.Router();

router.get('/', controller.list);
router.get('/:id', controller.getById);
router.post('/', requireFields('full_name', 'email'), controller.create);
router.put('/:id', requireFields('full_name', 'email'), controller.update);

module.exports = router;
