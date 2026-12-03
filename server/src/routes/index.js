const express = require('express');

const authorsRoutes = require('./authors.routes');
const categoriesRoutes = require('./categories.routes');
const booksRoutes = require('./books.routes');
const membersRoutes = require('./members.routes');
const loansRoutes = require('./loans.routes');
const statsRoutes = require('./stats.routes');

const router = express.Router();

router.use('/authors', authorsRoutes);
router.use('/categories', categoriesRoutes);
router.use('/books', booksRoutes);
router.use('/members', membersRoutes);
router.use('/loans', loansRoutes);
router.use('/stats', statsRoutes);

module.exports = router;
