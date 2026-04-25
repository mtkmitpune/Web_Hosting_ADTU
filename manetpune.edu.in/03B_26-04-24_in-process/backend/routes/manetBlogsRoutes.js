const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const controller = require('../controllers/manetBlogsController');
const { requireAdminAuth, requireRole } = require('../middleware/adminAuth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads', 'manet_blogs'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '_' + Math.random().toString(36).substr(2, 6);
    cb(null, `blog_${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 }, // 500KB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) return cb(null, true);
    return cb(new Error('Only image files are allowed'), false);
  },
});

const uploadSingle = (req, res, next) => {
  upload.single('blog_image')(req, res, (err) => {
    if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ success: false, message: 'Image must be less than 500KB. Please compress the image and try again.' });
    } else if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
};

// Public routes
router.get('/public', controller.getPublic);
router.get('/public/years', controller.getAvailableYears);

router.get('/public/:id', controller.getOnePublic);
// Protected routes
router.use(requireAdminAuth);
router.get('/', controller.list);
router.get('/:id', controller.getOne);
router.post('/', uploadSingle, requireRole('superadmin', 'web_coordinator'), controller.create);
router.put('/:id', uploadSingle, requireRole('superadmin', 'web_coordinator'), controller.update);
router.delete('/:id', requireRole('superadmin', 'web_coordinator'), controller.delete);
router.post('/:id/approve', requireRole('superadmin'), controller.approve);
router.post('/:id/reject', requireRole('superadmin'), controller.reject);

module.exports = router;

