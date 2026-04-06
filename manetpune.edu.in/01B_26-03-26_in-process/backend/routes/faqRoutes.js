const express = require('express');
const router = express.Router();
const controller = require('../controllers/faqController');
const { requireAdminAuth, requireRole } = require('../middleware/adminAuth');

// Public: get live FAQs grouped by type (for website)
router.get('/public', controller.getPublicFaqs);

// FAQ types (admin)
router.get(
  '/types',
  requireAdminAuth,
  requireRole('superadmin', 'web_coordinator'),
  controller.getFaqTypes
);
router.post(
  '/types',
  requireAdminAuth,
  requireRole('superadmin', 'web_coordinator'),
  controller.createFaqType
);

// FAQs (admin)
router.get(
  '/',
  requireAdminAuth,
  requireRole('superadmin', 'web_coordinator'),
  controller.getFaqs
);
router.post(
  '/',
  requireAdminAuth,
  requireRole('superadmin', 'web_coordinator'),
  controller.createFaq
);
router.put(
  '/:id',
  requireAdminAuth,
  requireRole('superadmin', 'web_coordinator'),
  controller.updateFaq
);
router.get(
  '/:id',
  requireAdminAuth,
  requireRole('superadmin', 'web_coordinator'),
  controller.getFaq
);
router.post(
  '/:id/submit',
  requireAdminAuth,
  requireRole('superadmin', 'web_coordinator'),
  controller.submitFaq
);

// Superadmin-only actions
router.post(
  '/:id/approve',
  requireAdminAuth,
  requireRole('superadmin'),
  controller.approveFaq
);
router.post(
  '/:id/reject',
  requireAdminAuth,
  requireRole('superadmin'),
  controller.rejectFaq
);
router.post(
  '/:id/publish',
  requireAdminAuth,
  requireRole('superadmin'),
  controller.publishFaq
);

// FAQ logs (admin)
router.get(
  '/:id/logs',
  requireAdminAuth,
  requireRole('superadmin', 'web_coordinator'),
  controller.getFaqLogs
);

// Export FAQs (admin)
router.get(
  '/export',
  requireAdminAuth,
  requireRole('superadmin', 'web_coordinator'),
  controller.exportFaqs
);

router.delete(
  '/:id',
  requireAdminAuth,
  requireRole('superadmin', 'web_coordinator'),
  controller.deleteFaq
);

module.exports = router;


