const express = require('express');
const router = express.Router();
const statsController = require('../controllers/statsController');
const { requireAdminAuth } = require('../middleware/adminAuth');

// All routes require authentication
router.use(requireAdminAuth);

router.get('/dashboard', statsController.getDashboardStats);

module.exports = router;

















