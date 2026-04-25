const express = require('express');
const router = express.Router();
const controller = require('../controllers/enquiryController');
const { requireAdminAuth, requireRole } = require('../middleware/adminAuth');

// Public routes
router.post('/public/submit', controller.submitEnquiry);
router.get('/public/courses', controller.getPublicCourses);
router.get('/public/settings', controller.getPublicSettings);

// Admin routes - Enquiries
router.get('/', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), controller.getEnquiries);
router.get('/export/csv', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), controller.exportCSV);
router.post('/:id/send-email', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), controller.sendEmail);
router.post('/:id/contact', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), controller.contactEnquiry);
router.post('/:id/enroll', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), controller.enrollEnquiry);
router.post('/:id/reject', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), controller.rejectEnquiry);

// Admin routes - Courses
router.get('/courses', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), controller.getCourses);
router.post('/courses', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), controller.createCourse);
router.put('/courses/:id', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), controller.updateCourse);
router.post('/courses/:id/approve', requireAdminAuth, requireRole('superadmin'), controller.approveCourse);
router.post('/courses/:id/reject', requireAdminAuth, requireRole('superadmin'), controller.rejectCourse);

// Admin routes - Settings
router.get('/settings', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), controller.getSettings);
router.post('/settings/toggle-form', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), controller.toggleFormStatus);



module.exports = router;