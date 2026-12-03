const express = require('express');
const router = express.Router();
const { getPublicStats } = require('../controllers/admin.controller');

// GET /api/stats/platform — public homepage stats (no auth required)
router.get('/platform', getPublicStats);

module.exports = router;
