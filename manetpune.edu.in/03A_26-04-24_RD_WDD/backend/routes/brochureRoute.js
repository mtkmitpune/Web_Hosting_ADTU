const express = require('express');
const router = express.Router();
const controller = require('../controllers/brochureController');
const { requireAdminAuth, requireRole } = require('../middleware/adminAuth');

// Public
router.post('/brochure/submit-form', controller.submitBrochureForm);

// Admin
router.get('/brochure/downloads', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), controller.getBrochureDownloads);
router.get('/brochure/downloads/export/csv', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), controller.exportBrochureCSV);
router.delete('/brochure/downloads/:id', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), controller.deleteBrochureDownload);

module.exports = router;
