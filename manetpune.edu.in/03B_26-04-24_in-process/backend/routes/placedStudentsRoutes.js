const express = require('express');
const multer = require('multer');
const router = express.Router();
const controller = require('../controllers/placedStudentsController');
const { requireAdminAuth, requireRole } = require('../middleware/adminAuth');

// Multer setup
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 1 * 1024 * 1024 }, // 1MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) return cb(null, true);
    cb(new Error('Only image files are allowed'), false);
  },
});

// ===========================
// PUBLIC ROUTES
// ===========================
router.get('/public', controller.getPublic); // e.g., GET /api/public/placed-students/public

// ===========================
// ADMIN ROUTES
// ===========================
router.use(requireAdminAuth); // all routes below require auth

const csvUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.get('/export/csv', requireRole('superadmin', 'web_coordinator'), controller.exportCSV);
router.post('/import/csv', csvUpload.single('csv_file'), requireRole('superadmin', 'web_coordinator'), controller.importCSV);

router.get('/', requireRole('superadmin', 'web_coordinator'), controller.list);
router.get('/:id', requireRole('superadmin', 'web_coordinator'), controller.getOne);

router.post(
  '/',
  upload.single('student_photo'),
  requireRole('superadmin', 'web_coordinator'),
  controller.create
);

router.put(
  '/:id',
  upload.single('student_photo'),
  requireRole('superadmin', 'web_coordinator'),
  controller.update
);

router.delete('/:id', requireRole('superadmin', 'web_coordinator'), controller.delete);

router.post('/:id/approve', requireRole('superadmin'), controller.approve);
router.post('/:id/reject', requireRole('superadmin'), controller.reject);

module.exports = router;
