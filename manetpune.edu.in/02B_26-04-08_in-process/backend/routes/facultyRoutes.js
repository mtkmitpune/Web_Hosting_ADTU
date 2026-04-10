const express = require('express');
const router = express.Router();
const multer = require('multer');
const facultyController = require('../controllers/facultyController');
const { requireAdminAuth, requireRole } = require('../middleware/adminAuth');

// Test route without auth to verify routes are loaded
router.get('/test-route', (req, res) => {
  res.json({ message: 'Faculty routes are working!', timestamp: new Date().toISOString() });
});

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max (will check 250KB in controller)
  },
  fileFilter: (req, file, cb) => {
    // Allow images and CSV files
    if (
      file.mimetype.startsWith('image/') ||
      file.mimetype === 'text/csv' ||
      file.mimetype === 'application/vnd.ms-excel' ||
      file.originalname.endsWith('.csv')
    ) {
      cb(null, true);
    } else {
      cb(new Error('Only image and CSV files are allowed'), false);
    }
  },
});

// Public route for frontend (no authentication required)
router.get('/public', facultyController.getPublicFaculty);

// All routes require authentication
router.use(requireAdminAuth);

// Export faculty to CSV (must come before /:id route)
router.get('/export/csv', facultyController.exportFaculty);

// List faculty (with role-based filtering)
router.get('/', facultyController.listFaculty);

// Get single faculty
router.get('/:id', facultyController.getFaculty);

// Get faculty change logs
router.get('/:id/logs', facultyController.getFacultyLogs);

// Create faculty (with image upload)
router.post(
  '/',
  upload.single('profile_picture'),
  requireRole('superadmin', 'web_coordinator'),
  facultyController.createFaculty
);

// Update faculty (with optional image upload)
router.put(
  '/:id',
  upload.single('profile_picture'),
  requireRole('superadmin', 'web_coordinator'),
  facultyController.updateFaculty
);

// Delete faculty
router.delete(
  '/:id',
  requireRole('superadmin', 'web_coordinator'),
  facultyController.deleteFaculty
);

// Approve faculty (superadmin only)
router.post(
  '/:id/approve',
  requireRole('superadmin'),
  facultyController.approveFaculty
);

// Reject faculty (superadmin only)
router.post(
  '/:id/reject',
  requireRole('superadmin'),
  facultyController.rejectFaculty
);

// Import faculty from CSV
router.post(
  '/import/csv',
  upload.single('csv_file'),
  requireRole('superadmin', 'web_coordinator'),
  facultyController.importFaculty
);

module.exports = router;

