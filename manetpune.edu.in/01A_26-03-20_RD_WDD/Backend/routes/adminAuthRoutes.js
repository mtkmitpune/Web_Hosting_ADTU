const express = require('express');
const router = express.Router();

const adminAuthController = require('../controllers/adminAuthController');
const { requireAdminAuth } = require('../middleware/adminAuth');

router.post('/login', adminAuthController.login);
router.get('/me', requireAdminAuth, adminAuthController.me);
router.post('/logout', requireAdminAuth, adminAuthController.logout);

module.exports = router;













