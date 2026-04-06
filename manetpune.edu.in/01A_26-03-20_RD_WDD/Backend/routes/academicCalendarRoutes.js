const express = require('express');
const router = express.Router();
const controller = require('../controllers/academicCalendarController');
const { requireAdminAuth, requireRole } = require('../middleware/adminAuth');

// both roles can list and CRUD (except special actions)
router.get('/', requireAdminAuth, controller.getCalendars);
router.post(
  '/',
  requireAdminAuth,
  requireRole('superadmin', 'web_coordinator'),
  controller.createCalendar
);
router.put(
  '/:id',
  requireAdminAuth,
  requireRole('superadmin', 'web_coordinator'),
  controller.updateCalendar
);
router.post(
  '/:id/submit',
  requireAdminAuth,
  requireRole('superadmin', 'web_coordinator'),
  controller.submitForApproval
);

// superadmin-only actions
router.post(
  '/:id/approve',
  requireAdminAuth,
  requireRole('superadmin'),
  controller.approveCalendar
);
router.post(
  '/:id/reject',
  requireAdminAuth,
  requireRole('superadmin'),
  controller.rejectCalendar
);
router.post(
  '/:id/publish',
  requireAdminAuth,
  requireRole('superadmin'),
  controller.publishCalendar
);

router.delete(
  '/:id',
  requireAdminAuth,
  requireRole('superadmin', 'web_coordinator'),
  controller.deleteCalendar
);

module.exports = router;
