const express = require('express');
const controller = require('../controllers/loans.controller');
const { requireFields } = require('../middleware/validate');

const router = express.Router();

router.get('/', controller.list);
router.post('/', requireFields('book_id', 'member_id', 'due_on'), controller.create);
router.patch('/:id/return', controller.return);
router.put('/:id/extend', requireFields('due_on'), controller.extend);

module.exports = router;
