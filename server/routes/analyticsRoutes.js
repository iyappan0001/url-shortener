// routes/analyticsRoutes.js - Analytics routes
const express = require('express');
const { getAnalytics, getTrends, getOverview } = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All analytics routes require authentication
router.use(protect);

router.get('/overview', getOverview);
router.get('/:id', getAnalytics);
router.get('/trends/:id', getTrends);

module.exports = router;
