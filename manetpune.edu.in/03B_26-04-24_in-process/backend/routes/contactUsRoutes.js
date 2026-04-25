const express = require('express');
const router = express.Router();
const controller = require('../controllers/contactUsController');
const { requireAdminAuth, requireRole } = require('../middleware/adminAuth');

// Public routes
router.post('/public/submit', controller.submitContact);
router.get('/public/settings', controller.getPublicSettings);

// Admin routes
router.get('/', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), controller.getContacts);
router.get('/export/csv', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), controller.exportCSV);
router.put('/:id/status', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), controller.updateStatus);
router.delete('/:id', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), controller.deleteContact);
router.get('/settings', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), controller.getSettings);
router.post('/settings/toggle-form', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), controller.toggleFormStatus);

module.exports = router;
