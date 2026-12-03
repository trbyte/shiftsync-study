const express = require('express');
const controller = require('../controllers/departments.controller');
const { requireFields } = require('../middleware/validate');

const router = express.Router();

router.get('/', controller.list);
router.post('/', requireFields('name'), controller.create);
router.put('/:id', requireFields('name'), controller.update);
router.delete('/:id', controller.remove);

module.exports = router;
