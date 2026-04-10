const express = require('express');
const router = express.Router();

const loginLogsController = require('../controllers/loginLogsController');
const { requireAdminAuth, requireRole } = require('../middleware/adminAuth');

// Only Superadmin can view login logs
router.use(requireAdminAuth, requireRole('superadmin'));

router.get('/', loginLogsController.listLoginLogs);

module.exports = router;



