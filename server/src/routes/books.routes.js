const express = require('express');
const controller = require('../controllers/books.controller');
const { requireFields } = require('../middleware/validate');

const router = express.Router();

router.get('/', controller.list);
router.get('/:id', controller.getById);
router.post('/', requireFields('title', 'author_id'), controller.create);
router.put('/:id', requireFields('title', 'author_id'), controller.update);
router.delete('/:id', controller.remove);

module.exports = router;
