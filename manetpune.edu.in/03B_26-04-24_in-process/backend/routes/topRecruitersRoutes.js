const express = require('express');
const router = express.Router();
const multer = require('multer');
const Controller = require('../controllers/topRecruitersController');
const { requireAdminAuth, requireRole } = require('../middleware/adminAuth');

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  // Controller enforces 50KB; keep a higher guard here to allow processing/resize
  limits: { fileSize: 1 * 1024 * 1024 }, // 1MB max at multer layer
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
});

// Public route (no auth)
router.get('/public', Controller.getPublic);

// Protected routes
router.use(requireAdminAuth);

router.get('/', Controller.listTopRecruiters);
router.get('/:id', Controller.getTopRecruiter);
router.post(
  '/',
  upload.single('logo'),
  requireRole('superadmin', 'web_coordinator'),
 Controller.createTopRecruiter
);
router.put(
  '/:id',
  upload.single('logo'),
  requireRole('superadmin', 'web_coordinator'),
 Controller.updateTopRecruiter
);
router.post(
  '/:id/approve',
  requireRole('superadmin'),
  Controller.approveRecruiter
);
router.post(
  '/:id/reject',
  requireRole('superadmin'),
  Controller.rejectRecruiter
);
router.delete(
  '/:id',
  requireRole('superadmin', 'web_coordinator'),
 Controller.deleteTopRecruiter
);

module.exports = router;

