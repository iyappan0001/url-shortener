// routes/urlRoutes.js - URL management routes
const express = require('express');
const { body } = require('express-validator');
const { createUrl, getAllUrls, updateUrl, deleteUrl, bulkCreateUrls } = require('../controllers/urlController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const createUrlValidation = [
  body('originalUrl').trim().notEmpty().withMessage('URL is required'),
  body('customAlias')
    .optional()
    .trim()
    .isAlphanumeric()
    .withMessage('Custom alias must be alphanumeric')
    .isLength({ min: 3, max: 20 })
    .withMessage('Alias must be 3-20 characters'),
];

// All routes require authentication
router.use(protect);

router.post('/create', createUrlValidation, createUrl);
router.get('/all', getAllUrls);
router.put('/:id', updateUrl);
router.delete('/:id', deleteUrl);
router.post('/bulk', bulkCreateUrls);

module.exports = router;
