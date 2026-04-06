const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const controller = require('../controllers/GalleryController');
const { requireAdminAuth, requireRole } = require('../middleware/adminAuth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '..', 'uploads', 'manet_gallery');
    if (!require('fs').existsSync(uploadPath)) {
      require('fs').mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '_' + Math.random().toString(36).substr(2, 6);
    const filename = `gallery_${uniqueSuffix}${path.extname(file.originalname)}`;
    console.log('Generated filename:', filename);
    cb(null, filename);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) return cb(null, true);
    return cb(new Error('Only image files are allowed'), false);
  },
});


// ===== Public =====
router.get('/public', controller.getPublic);
router.get('/public/years', controller.getAvailableYears);

// ===== Admin =====
router.get('/', requireAdminAuth, controller.list);
router.post('/', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), upload.array('gallery_images', 10), controller.create);
router.put('/:id', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), upload.array('gallery_images', 10), controller.update);
router.delete('/:id', requireAdminAuth, requireRole('superadmin', 'web_coordinator'), controller.delete);
router.post('/:id/approve', requireAdminAuth, async (req, res) => {
  console.log('=== APPROVE ROUTE HIT ===');
  console.log('ID:', req.params.id);
  try {
    const id = parseInt(req.params.id);
    const [result] = await require('../config/db').query(
      "UPDATE manet_gallery SET status = 'approved' WHERE id = ?", 
      [id]
    );
    console.log('Database update result:', result.affectedRows);
    res.json({ success: true, message: "Gallery approved successfully" });
  } catch (err) {
    console.error('Approve error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});
router.post('/:id/reject', requireAdminAuth, controller.reject);

module.exports = router;
